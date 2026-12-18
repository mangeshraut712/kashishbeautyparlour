import assert from 'node:assert/strict'
import test from 'node:test'
import { toPaise } from '../lib/payment-amount.ts'

test('converts rupees to exact paise without floating-point truncation', () => {
  for (const [input, expected] of [[1, 100], ['0.01', 1], ['15.5', 1550], [0.29, 29], ['123.45', 12345]]) {
    assert.equal(toPaise(input), expected)
  }
})

test('rejects sub-paise prices, coercion and amounts outside safe integer range', () => {
  for (const input of [true, null, [5], {}, '', '1e2', 0, -1, 0.001, 19.995, '90071992547409.92', Infinity]) {
    assert.equal(toPaise(input), null)
  }
})
