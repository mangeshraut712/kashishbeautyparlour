import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

async function messages(locale) {
  return JSON.parse(await readFile(new URL(`../i18n/messages/${locale}.json`, import.meta.url), 'utf8'))
}

test('Hindi and Marathi journey paragraphs keep the parlour-opening beat', async () => {
  const en = await messages('en')
  assert.match(en.About.journeyP3, /first parlour opened its doors in Dange Chowk/)
  assert.match(en.About.journeyP3, /eyebrows/)

  const hi = await messages('hi')
  assert.match(hi.About.journeyP3, /2012/)
  assert.match(hi.About.journeyP3, /डांगे चौक/)
  assert.match(hi.About.journeyP3, /भौंह/)
  assert.doesNotMatch(hi.About.journeyP2, /डांगे चौक/)

  const mr = await messages('mr')
  assert.match(mr.About.journeyP3, /2012/)
  assert.match(mr.About.journeyP3, /डांगे चौक/)
  assert.match(mr.About.journeyP3, /भुवया/)
  assert.doesNotMatch(mr.About.journeyP2, /डांगे चौक/)
})
