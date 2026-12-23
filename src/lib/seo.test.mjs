import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DEFAULT_IMAGE, SITE_URL, jsonLdText, metadataFor, personJsonLd, summarise } from './seo.js'

test('the site URL is the public domain the repo already publishes', () => {
  const cname = readFileSync(new URL('../../public/CNAME', import.meta.url), 'utf8').trim()
  assert.equal(SITE_URL, `https://${cname}`)
})

test('summarise keeps short text and cuts long text at a word', () => {
  assert.equal(summarise('  Short\n text  '), 'Short text')
  assert.equal(summarise(undefined), '')
  const long = 'word '.repeat(60)
  const cut = summarise(long, 50)
  assert.ok(cut.length <= 50, cut)
  assert.match(cut, /^(word )*word…$/)
  assert.equal(summarise('one, two, three, four', 12), 'one, two…')
})

test('metadataFor fills title, description, canonical, Open Graph and Twitter', () => {
  const meta = metadataFor({ title: 'T', description: 'D', path: '/production' })
  assert.equal(meta.title, 'T')
  assert.equal(meta.description, 'D')
  assert.deepEqual(meta.alternates, { canonical: '/production' })
  assert.equal(meta.openGraph.url, '/production')
  assert.equal(meta.openGraph.title, 'T')
  assert.deepEqual(meta.openGraph.images, [DEFAULT_IMAGE])
  assert.equal(meta.twitter.card, 'summary')
  assert.deepEqual(meta.twitter.images, ['/profile.jpg'])
})

test('a page image is used only when it is a site path or http(s) link', () => {
  assert.deepEqual(metadataFor({ title: 'T', description: '', path: '/', image: '/productions/a.jpg' }).openGraph.images, [{ url: '/productions/a.jpg' }])
  for (const bad of ['javascript:alert(1)', '//evil.example/a.jpg', 'a b', '', undefined]) {
    assert.deepEqual(metadataFor({ title: 'T', description: '', path: '/', image: bad }).openGraph.images, [DEFAULT_IMAGE], String(bad))
  }
})

test('the Person JSON-LD holds only public page values and https profile links', () => {
  const person = personJsonLd({ name: 'Maahir Ahmed', description: 'Hi', sameAs: ['https://www.linkedin.com/in/x/', 'javascript:x', '', undefined] })
  assert.deepEqual(person, {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Maahir Ahmed',
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/profile.jpg`,
    description: 'Hi',
    sameAs: ['https://www.linkedin.com/in/x/'],
  })
  assert.equal('email' in person, false)
  assert.equal('sameAs' in personJsonLd({ name: 'A', sameAs: [] }), false)
})

test('JSON-LD text cannot close its script tag, and parses back unchanged', () => {
  const data = { name: '</script><script>alert(1)</script> & <!--\u2028\u2029' }
  const text = jsonLdText(data)
  assert.equal(/[<>&\u2028\u2029]/.test(text), false)
  assert.deepEqual(JSON.parse(text), data)
})
