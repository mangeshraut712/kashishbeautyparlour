import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { contactPhonePattern, isContactPhone } = await import(new URL('../lib/phone.ts', import.meta.url))

const browserPattern = /^(?:(?:\+91|0)(?: |-)?)?[0-9]{5}(?: |-)?[0-9]{5}$/v

test('the contact form accepts a 10-digit mobile with the usual grouping or +91', async () => {
  assert.equal(browserPattern.flags, 'v')
  assert.equal(contactPhonePattern, browserPattern.source.slice(1, -1))
  assert.equal(browserPattern.test('98765 43210'), true)
  assert.equal(browserPattern.test('abcdefghij'), false)
  assert.equal(browserPattern.test('12345'), false)

  const page = await readFile(new URL('../app/[locale]/contact/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /pattern=\{contactPhonePattern\}/)
  assert.match(page, /isContactPhone\(/)
  assert.doesNotMatch(page, /pattern="\[0-9\]\{10\}"/)

  for (const phone of ['9876543210', '98765 43210', '98765-43210', '+91 98765 43210', '+91 7276784825', '09876543210']) {
    assert.equal(isContactPhone(phone), true, phone)
  }
  assert.equal(isContactPhone('98765'), false)
  assert.equal(isContactPhone('call me please'), false)
})
