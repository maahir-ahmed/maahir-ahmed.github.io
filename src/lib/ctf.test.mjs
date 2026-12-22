import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function* jsxFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir)
    if (entry.isDirectory()) yield* jsxFiles(child)
    else if (entry.name.endsWith('.jsx')) yield child
  }
}

process.env.SESSION_SECRET = 'y'.repeat(48)

const {
  CHALLENGES,
  TOTAL,
  checkFlag,
  decodeProgress,
  encodeProgress,
  hintFor,
  publicState,
  readFile,
  listFiles,
} = await import('./ctf.js')

test('every challenge has a distinct id and flag', () => {
  assert.equal(new Set(CHALLENGES.map(c => c.id)).size, TOTAL)
  assert.equal(new Set(CHALLENGES.map(c => c.flag)).size, TOTAL)
})

test('correct flags map to their challenge', () => {
  for (const challenge of CHALLENGES) {
    assert.equal(checkFlag(challenge.flag), challenge.id)
    assert.equal(checkFlag(`  ${challenge.flag}  `), challenge.id, 'should tolerate whitespace')
  }
})

test('wrong flags are rejected without throwing', () => {
  for (const junk of ['', '   ', 'CTF{nope}', 'ctf{h1dd3n_1n_c0d3_b10ck}', undefined, null, 42, {}]) {
    assert.equal(checkFlag(junk), null)
  }
})

test('cat cannot escape the file allowlist', () => {
  for (const name of ['../package.json', '/etc/passwd', '__proto__', 'constructor', 'toString']) {
    assert.equal(readFile(name), null, `${name} must not resolve`)
  }
  assert.ok(Array.isArray(readFile('secret.txt')))
  assert.deepEqual(listFiles().includes('secret.txt'), true)
})

test('progress round-trips', () => {
  const cookie = encodeProgress(['source', 'binary'])
  assert.deepEqual(decodeProgress(cookie), ['source', 'binary'])
})

test('tampered or forged progress is discarded', () => {
  const cookie = encodeProgress(['source'])
  const [payload, signature] = cookie.split('.')
  const forged = Buffer.from(JSON.stringify(CHALLENGES.map(c => c.id))).toString('base64url')
  assert.deepEqual(decodeProgress(`${forged}.${signature}`), [], 'unsigned payload must not count')
  assert.deepEqual(decodeProgress(`${payload}.deadbeef`), [])
  for (const junk of ['', 'a', 'a.b', undefined, null, 42]) {
    assert.deepEqual(decodeProgress(junk), [])
  }
})

test('unknown ids are stripped from progress', () => {
  assert.deepEqual(decodeProgress(encodeProgress(['source', 'not-a-real-id'])), ['source'])
})

test('public state never leaks a flag value', () => {
  const serialised = JSON.stringify(publicState(['source']))
  for (const challenge of CHALLENGES) {
    assert.equal(serialised.includes(challenge.flag), false, `${challenge.id} leaked`)
  }
})

test('hints advance and run out', () => {
  assert.equal(hintFor([]), CHALLENGES[0].hint)
  assert.equal(hintFor([CHALLENGES[0].id]), CHALLENGES[1].hint)
  assert.equal(hintFor(CHALLENGES.map(c => c.id)), null)
})

// The two client-side stages live in components, not in this module, so guard
// against them drifting out of sync, or being written in a way that never
// reaches the browser at all.
const readSrc = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8')

test('client-side flags are shipped by the components that own them', () => {
  const flagOf = (id) => CHALLENGES.find(c => c.id === id).flag
  assert.match(readSrc('../App.jsx'), new RegExp(`flag="${escapeRe(flagOf('source'))}"`))
  assert.match(readSrc('../App.jsx'), new RegExp(`console\\.log\\([^)]*${escapeRe(flagOf('console'))}`))
})

test('no flag is hidden in a JSX comment', () => {
  // {/* ... */} is a JS expression comment: it compiles to nothing and never
  // appears in the served HTML, so a flag placed there is unsolvable.
  for (const file of jsxFiles(new URL('../', import.meta.url))) {
    for (const [comment] of readFileSync(file, 'utf8').matchAll(/\{\/\*[\s\S]*?\*\/\}/g)) {
      assert.equal(comment.includes('CTF{'), false, `unreachable flag in ${file.pathname}`)
    }
  }
})

// The terminal puzzles, solved with the terminal's own commands. If a file's
// content or a decoder changes, the chain must still produce the real flag.
const commands = await import('./ctf-commands.js')
const { FILES, resolveFile } = await import('./ctf.js')
const flagOf = (id) => CHALLENGES.find(c => c.id === id).flag
const decodedFrom = (lines) => lines[0].replace(/^(Decoded|Decrypted): /, '')

test('cat accepts ./ and ~/ but nothing that leaves the directory', () => {
  assert.equal(resolveFile('./secret.txt'), 'secret.txt')
  assert.equal(resolveFile('~/notes.md'), 'notes.md')
  assert.ok(readFile('./secret.txt'))
  assert.ok(readFile('  notes.md '))
  for (const name of ['.././secret.txt', './../secret.txt', '/secret.txt', 'secret.txt/', 'SECRET.TXT', null]) {
    assert.equal(readFile(name), null, String(name))
  }
})

test('the base64 stage decodes to its flag', () => {
  const lines = commands.decodeData(`base64 ${FILES['secret.txt'][0]}`)
  assert.equal(decodedFrom(lines), flagOf('base64'))
  assert.match(lines.at(-1), /Flag found/)
  assert.equal(decodedFrom(commands.decodeData(`BASE64   ${FILES['secret.txt'][0]}`)), flagOf('base64'), 'type is case-insensitive')
})

test('the caesar stage decrypts with or without an explicit shift', () => {
  const ciphertext = FILES['encrypted.txt'][1].replace(/^Message 2: /, '')
  assert.equal(decodedFrom(commands.cipherData(`caesar 13 ${ciphertext}`)), flagOf('caesar'))
  assert.equal(decodedFrom(commands.cipherData(`caesar ${ciphertext}`)), flagOf('caesar'), 'shift defaults to 13')
  assert.equal(decodedFrom(commands.cipherData(`caesar -13 ${ciphertext}`)), flagOf('caesar'))
  assert.equal(decodedFrom(commands.cipherData(`caesar 39 ${ciphertext}`)), flagOf('caesar'))
})

test('the binary stage decodes to its flag', () => {
  const bits = FILES['decoder.py'].find(line => /^# [01]{16,}$/.test(line)).slice(2)
  assert.equal(decodedFrom(commands.decodeData(`binary ${bits}`)), flagOf('binary'))
  const spaced = bits.match(/.{8}/g).join(' ')
  assert.equal(decodedFrom(commands.decodeData(`binary ${spaced}`)), flagOf('binary'), 'byte-spaced input works too')
})

test('every terminal hint names a command the terminal understands', () => {
  for (const id of ['base64', 'caesar', 'binary', 'headers']) {
    const hint = CHALLENGES.find(c => c.id === id).hint
    for (const [, command] of hint.matchAll(/"(\w+)[^"]*"/g)) {
      assert.ok(['ls', 'cat', 'decode', 'cipher', 'curl', 'flag', 'hint'].includes(command), `${id} hint uses "${command}"`)
    }
  }
})

test('command parsing tolerates extra spaces and keeps inner spacing for text', () => {
  assert.deepEqual(commands.parseCommand('  CAT   secret.txt  '), { cmd: 'cat', rest: 'secret.txt', args: ['secret.txt'] })
  assert.deepEqual(commands.parseCommand('help'), { cmd: 'help', rest: '', args: [] })
  assert.deepEqual(commands.splitFirst('caesar 3 a  b'), ['caesar', '3 a  b'])
  assert.equal(decodedFrom(commands.cipherData('caesar 0 Hello,  World')), 'Hello,  World')
  assert.equal(decodedFrom(commands.cipherData('caesar 1 Zz')), 'Aa')
})

test('decoders reject junk with a message instead of garbage', () => {
  assert.deepEqual(commands.decodeData('binary 0102'), ['Invalid binary string'])
  assert.deepEqual(commands.decodeData('binary'), ['Invalid binary string'])
  assert.deepEqual(commands.decodeData('base64 @@@@'), ['Invalid Base64 string'])
  assert.match(commands.decodeData('base64')[0], /usage/)
  assert.match(commands.decodeData('hex 41')[0], /Supported types/)
  assert.match(commands.cipherData('vigenere k text')[0], /Supported ciphers/)
  assert.match(commands.cipherData('caesar 5')[0], /Usage/)
  assert.match(commands.decodeData('binary 0100000')[1], /not a whole number of bytes/)
  assert.equal(decodedFrom(commands.decodeData('base64 SGk')), 'Hi', 'missing padding is fine')
})

test('curl only reaches the allowlisted endpoints on this origin', () => {
  const origin = 'https://maahirahmed.com'
  const ok = (args) => commands.curlTarget(args, origin)
  assert.deepEqual(ok(['/api/ctf']), { path: '/api/ctf', head: false })
  assert.deepEqual(ok(['-I', '/api/ctf']), { path: '/api/ctf', head: true })
  assert.deepEqual(ok(['-s', '/api/ctf/vault']), { path: '/api/ctf/vault', head: false })
  assert.deepEqual(ok(['/.well-known/security.txt']), { path: '/.well-known/security.txt', head: false })
  assert.deepEqual(ok(['https://maahirahmed.com/api/ctf?x=1']), { path: '/api/ctf?x=1', head: false })
  for (const bad of [
    '/api/ctf/../../admin', '/api/ctf/%2e%2e/%2e%2e/admin', '/admin', '/api/ctfx',
    'https://evil.example/api/ctf', '//evil.example/api/ctf', '/robots.txt/../admin',
  ]) {
    assert.ok(ok([bad]).error, `${bad} must be refused`)
  }
  assert.ok(ok([]).error)
  assert.ok(ok(['-I']).error)
})

test('the security.txt breadcrumb points at a path curl is allowed to fetch', async () => {
  const { VAULT_PATH } = await import('./ctf.js')
  assert.ok(!commands.curlTarget([VAULT_PATH], 'https://maahirahmed.com').error)
  assert.match(readSrc('../app/api/ctf/security-txt/route.js'), /Disallow: \$\{VAULT_PATH\}/)
})

test('client CTF code never contains a server-checked flag', () => {
  for (const file of ['./ctf-commands.js', '../hooks/useCTF.js', '../components/ctf/CTFTerminal.jsx', '../components/ctf/CTFProgress.jsx']) {
    const source = readSrc(file)
    for (const challenge of CHALLENGES) assert.equal(source.includes(challenge.flag), false, `${challenge.id} in ${file}`)
    assert.doesNotMatch(source, /from '\.\.?\/(lib\/)?ctf'/, `${file} must not import the server-only module`)
  }
})
