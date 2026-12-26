import assert from 'node:assert/strict'
import test from 'node:test'

const { PATTERNS, hairSpaPriceLanguage } = await import(new URL('../lib/chatbot-patterns.ts', import.meta.url))

test('spa questions are not captured by the hair intent', () => {
  for (const message of ['body spa', 'spa massage price', 'do you have a spa']) {
    assert.equal(PATTERNS.hair.test(message), false, message)
    assert.equal(PATTERNS.spa.test(message), true, message)
  }
})

test('hair spa still routes to hair', () => {
  assert.equal(PATTERNS.hair.test('hair spa'), true)
})

test('greeting only matches whole words, not words that start with "hi"', () => {
  for (const message of ['highlights price', 'hindi speaking staff', 'heyday offers']) {
    assert.equal(PATTERNS.greeting.test(message), false, message)
  }
  for (const message of ['hi', 'Hi there', 'hello!', 'good morning']) {
    assert.equal(PATTERNS.greeting.test(message), true, message)
  }
})

test('facebook questions go to contact, not the facial or booking intents', () => {
  for (const message of ['are you on facebook?', 'facebook page link', 'instagram or facebook']) {
    assert.equal(PATTERNS.facial.test(message), false, message)
    assert.equal(PATTERNS.booking.test(message), false, message)
    assert.equal(PATTERNS.contact.test(message), true, message)
  }
  assert.equal(PATTERNS.facial.test('face cleanup price'), true)
  assert.equal(PATTERNS.booking.test('book a facial'), true)
  assert.equal(PATTERNS.booking.test('can i rebook my slot'), true)
})

test('the "Pricing" suggestion chip routes to the price intent', () => {
  for (const message of ['Pricing', 'pricing info', 'what is the price']) {
    assert.equal(PATTERNS.price.test(message), true, message)
  }
})

test('service names are not captured by unrelated substring intents', () => {
  assert.equal(PATTERNS.spa.test('is there parking space'), false)
  assert.equal(PATTERNS.training.test('classic saree draping price'), false)
  assert.equal(PATTERNS.facial.test('full face threading'), false)
  assert.equal(PATTERNS.waxing.test('full face threading'), true)

  assert.equal(PATTERNS.spa.test('do you have a spa'), true)
  assert.equal(PATTERNS.training.test('do you run classes'), true)
  assert.equal(PATTERNS.facial.test('face cleanup'), true)
  assert.equal(PATTERNS.facial.test('do you post on facebook'), false)
})

test('hair spa pricing recognizes Marathi and Hindi without diverting other inquiries', () => {
  assert.equal(hairSpaPriceLanguage('हेअर स्पाची किंमत किती आहे?'), 'mr')
  assert.equal(hairSpaPriceLanguage('हेयर स्पा की कीमत कितनी है?'), 'hi')
  for (const message of ['How much is Loreal hair spa?', 'बॉडी स्पाची किंमत किती आहे?', 'हेअर स्पा बुक करा']) {
    assert.equal(hairSpaPriceLanguage(message), null)
  }
})
