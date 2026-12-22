// The CTF terminal's pure command logic, shared by src/hooks/useCTF.js and the
// tests. Safe for the browser: it holds no flags (those stay in ctf.js, which
// is server only) and does no I/O.

const FOUND = 'Flag found! Use "flag <flag>" to submit it.'

// "decode   base64 abc" -> ['decode', 'base64 abc']. Keeps the rest's inner
// spacing, which matters for cipher text.
export function splitFirst(text) {
  const [, head = '', rest = ''] = String(text ?? '').trim().match(/^(\S*)\s*([\s\S]*)$/) ?? []
  return [head, rest]
}

export function parseCommand(input) {
  const [cmd, rest] = splitFirst(input)
  return { cmd: cmd.toLowerCase(), rest, args: rest ? rest.split(/\s+/) : [] }
}

const withFound = (lines, text) => (text.includes('CTF{') ? [...lines, FOUND] : lines)

export function decodeData(text) {
  const [type, data] = splitFirst(text)
  switch (type.toLowerCase()) {
    case 'base64': {
      // URL-safe Base64 and missing padding are common in the wild
      const clean = data.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')
      if (!clean) return ['usage: decode base64 <text>']
      const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4)
      try {
        const decoded = atob(padded)
        return withFound([`Decoded: ${decoded}`], decoded)
      } catch {
        return ['Invalid Base64 string']
      }
    }
    case 'binary': {
      // parseInt never throws: junk gives NaN, which fromCharCode turns into
      // NUL characters, so validate instead of relying on a catch.
      const binary = data.replace(/\s/g, '')
      if (!binary || /[^01]/.test(binary)) return ['Invalid binary string']
      let result = ''
      for (let i = 0; i < binary.length; i += 8) {
        result += String.fromCharCode(parseInt(binary.slice(i, i + 8), 2))
      }
      const lines = [`Decoded: ${result}`]
      if (binary.length % 8 !== 0) {
        lines.push(`Note: ${binary.length} bits is not a whole number of bytes, so the last character is a guess.`)
      }
      return withFound(lines, result)
    }
    default:
      return ['Supported types: base64, binary', 'Usage: decode <type> <data>']
  }
}

export function rotate(text, shift) {
  const n = ((shift % 26) + 26) % 26
  let result = ''
  for (const char of text) {
    const code = char.charCodeAt(0)
    if (code >= 65 && code <= 90) result += String.fromCharCode(((code - 65 + n) % 26) + 65)
    else if (code >= 97 && code <= 122) result += String.fromCharCode(((code - 97 + n) % 26) + 97)
    else result += char
  }
  return result
}

export function cipherData(text) {
  const [type, rest] = splitFirst(text)
  if (type.toLowerCase() !== 'caesar') {
    return ['Supported ciphers: caesar', 'Usage: cipher caesar <shift> <text>']
  }
  // The shift is optional (13 by default). Only a whole number counts as one:
  // "cipher caesar PGS{...}" must decrypt PGS{...}, not swallow it as a shift.
  // "caesar 0" really means 0, and a negative shift wraps.
  const [first, after] = splitFirst(rest)
  const hasShift = /^[+-]?\d+$/.test(first)
  const shift = hasShift ? Number.parseInt(first, 10) : 13
  const input = hasShift ? after : rest
  if (!input) return ['Usage: cipher caesar <shift> <text>']
  const result = rotate(input, shift)
  return withFound([`Decrypted: ${result}`], result)
}

// curl is deliberately limited to this site's own challenge endpoints.
export const CURL_ALLOWED = [
  /^\/api\/ctf(\/|$|\?)/,
  /^\/robots\.txt$/,
  /^\/\.well-known\/security\.txt$/,
]

const CURL_REFUSED = [
  "curl: this terminal may only request this site's own endpoints.",
  'Try: curl /api/ctf   or   curl /.well-known/security.txt',
]

// What "curl <args>" should fetch, judged on the resolved URL so that
// "/api/ctf/../../admin" (which fetch() would normalise to /admin) or another
// origin cannot slip past the allowlist. Flags such as -i or -s are accepted
// and ignored; -I / --head prints the headers only.
export function curlTarget(args, origin) {
  const target = args.find((arg) => !arg.startsWith('-'))
  if (!target) return { error: ['usage: curl <path>', ...CURL_REFUSED.slice(1)] }
  let url
  try {
    url = new URL(target, origin)
  } catch {
    return { error: [`curl: bad URL: ${target}`] }
  }
  const path = url.pathname + url.search
  if (url.origin !== new URL(origin).origin || !CURL_ALLOWED.some((pattern) => pattern.test(path))) {
    return { error: CURL_REFUSED }
  }
  return { path, head: args.includes('-I') || args.includes('--head') }
}
