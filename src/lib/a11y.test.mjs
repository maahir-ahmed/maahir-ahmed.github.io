// Static guards for two accessibility rules axe-core caught in the built site:
// WCAG 2.5.3 (an accessible name contains the visible label) on the navbar
// logo, and WCAG 1.4.3 (4.5:1 text contrast) where admin.css fades text with
// opacity, which lowers contrast without changing any colour token.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

function luminance(hex) {
  const channels = hex.match(/[0-9a-f]{2}/gi).map((c) => parseInt(c, 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// fg drawn at `alpha` over bg, as opacity composites it
function blend(fg, bg, alpha) {
  const f = fg.match(/[0-9a-f]{2}/gi).map((c) => parseInt(c, 16))
  const b = bg.match(/[0-9a-f]{2}/gi).map((c) => parseInt(c, 16))
  return `#${f.map((c, i) => Math.round(alpha * c + (1 - alpha) * b[i]).toString(16).padStart(2, '0')).join('')}`
}

test('the navbar logo button name starts with its visible text', () => {
  const source = read('src/components/shared/Navbar.jsx')
  const button = source.match(/<button[^>]*className="logo-text"[^>]*>([\s\S]*?)<\/button>/)
  assert.ok(button, 'logo button not found')
  const label = button[0].match(/aria-label="([^"]+)"/)?.[1]
  const visible = button[1].replace(/&lt;|&gt;|[{}'"<>/\s]/g, '')
  assert.equal(visible, 'MA')
  assert.ok(label, 'logo button has no aria-label')
  assert.match(label, new RegExp(`^${visible}\\b`), `"${label}" does not start with "${visible}"`)
})

test('every opacity rule in admin.css leaves text at 4.5:1 or is a disabled control', () => {
  const css = read('src/app/admin/admin.css')
  const token = (name) => css.match(new RegExp(`--admin-${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1]
  const [bg, panel, text, muted] = ['bg', 'panel', 'text', 'muted'].map(token)

  // Each rule that sets opacity, with the text colour it fades. Disabled
  // controls are exempt from 1.4.3. A new opacity rule fails until it is
  // listed here with its colour, so its contrast gets checked.
  const reviewed = {
    ':where(.admin-shell) button:disabled': null,
    '.admin-tile-row.is-pinned .admin-list-title': text,
  }

  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /(^|;|\s)opacity\s*:/.test(body))
    .map(([, selector, body]) => ({
      selector: selector.replace(/\/\*[\s\S]*?\*\//g, '').trim(),
      opacity: Number(body.match(/opacity\s*:\s*([\d.]+)/)[1]),
    }))
  assert.ok(rules.length > 0)

  for (const { selector, opacity } of rules) {
    assert.ok(selector in reviewed, `unreviewed opacity rule: ${selector} { opacity: ${opacity} }`)
    const colour = reviewed[selector]
    if (!colour) continue
    for (const surface of [bg, panel]) {
      const ratio = contrast(blend(colour, surface, opacity), surface)
      assert.ok(ratio >= 4.5, `${selector} at ${opacity} is ${ratio.toFixed(2)}:1 on ${surface}`)
    }
  }

  // Muted text itself is used unfaded everywhere else
  for (const surface of [bg, panel]) assert.ok(contrast(muted, surface) >= 4.5)
})
