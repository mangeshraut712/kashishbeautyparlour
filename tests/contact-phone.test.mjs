import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { isContactPhone } = await import(new URL('../lib/phone.ts', import.meta.url))

test('the contact form accepts a 10-digit mobile with the usual grouping or +91', async () => {
  const page = await readFile(new URL('../app/[locale]/contact/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /pattern=\{contactPhonePattern\}/)
  assert.doesNotMatch(page, /pattern="\[0-9\]\{10\}"/)

  for (const phone of ['9876543210', '98765 43210', '98765-43210', '+91 98765 43210', '+91 7276784825', '09876543210']) {
    assert.equal(isContactPhone(phone), true, phone)
  }
  assert.equal(isContactPhone('98765'), false)
  assert.equal(isContactPhone('call me please'), false)
})
