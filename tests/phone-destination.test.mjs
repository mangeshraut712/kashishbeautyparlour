import assert from 'node:assert/strict'
import test from 'node:test'

const { formatDestination, normalizePhone } = await import(new URL('../lib/phone-destination.ts', import.meta.url))

test('a bare national number gets the +91 country code', () => {
  assert.equal(formatDestination('98765 43210'), '+919876543210')
  assert.equal(formatDestination('98765-43210'), '+919876543210')
})

test('numbers that already carry a trunk 0 or the country code are not double-prefixed', () => {
  assert.equal(formatDestination('09876543210'), '+919876543210')
  assert.equal(formatDestination('91 98765 43210'), '+919876543210')
  assert.equal(formatDestination('0091 98765 43210'), '+919876543210')
  assert.equal(formatDestination('091 98765 43210'), '+919876543210')
  assert.equal(formatDestination('whatsapp:+91 98765 43210'), '+919876543210')
})

test('an explicit + number is kept and junk yields null', () => {
  assert.equal(formatDestination('+1 415 555 0123'), '+14155550123')
  assert.equal(formatDestination('call me'), null)
})

test('an extra leading 0 after the 00 international prefix is dropped', () => {
  assert.equal(formatDestination('000 91 98765 43210'), '+919876543210')
})

test('normalizePhone strips the whatsapp prefix and formatting and maps empty input to null', () => {
  assert.equal(normalizePhone('whatsapp:+919876543210'), '+919876543210')
  assert.equal(normalizePhone('  98765 43210  '), '9876543210')
  assert.equal(normalizePhone(''), null)
  assert.equal(normalizePhone(null), null)
})
