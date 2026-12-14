import assert from 'node:assert/strict'
import test from 'node:test'

const { parseArticleBlocks } = await import(new URL('../lib/blog-content.ts', import.meta.url))
const { blogPostsData } = await import(new URL('../lib/data/blog.ts', import.meta.url))

function article(id) {
  const post = blogPostsData.find((entry) => entry.id === id)
  assert.ok(post, `missing blog post ${id}`)
  return post
}

test('bullet lists turn **labels** into bold text instead of showing asterisks', () => {
  const blocks = parseArticleBlocks(article(1).content)
  const list = blocks.find((block) => block.type === 'list' && block.ordered === false)
  assert.ok(list, 'foundation article should contain a bullet list')

  const oily = list.items[0]
  assert.equal(oily.some((span) => span.type === 'strong' && span.text === 'Oily Skin'), true)
  assert.equal(JSON.stringify(oily).includes('**'), false)
})

test('numbered steps stay an ordered list and still bold their labels', () => {
  const blocks = parseArticleBlocks(article(2).content)
  const list = blocks.find((block) => block.type === 'list' && block.ordered === true)
  assert.ok(list, 'skincare article should contain a numbered list')

  const firstStep = list.items[0]
  assert.equal(firstStep.some((span) => span.type === 'strong' && span.text === 'Make-up Remover'), true)
  assert.equal(JSON.stringify(firstStep).includes('**'), false)
  assert.equal(firstStep.some((span) => span.type === 'text' && span.text.startsWith('1.')), false)
})

test('keeps continuation lines and unmatched bold markers', () => {
  const [list] = parseArticleBlocks('- first\n  more **detail**\n- next **open')
  assert.deepEqual(list.items, [
    [{ type: 'text', text: 'first more ' }, { type: 'strong', text: 'detail' }],
    [{ type: 'text', text: 'next **open' }],
  ])
  assert.deepEqual(parseArticleBlocks(''), [])
  assert.equal(parseArticleBlocks('#### extra')[0].type, 'paragraph')
})

test('ignores blank continuation lines while retaining list content', () => {
  const [list] = parseArticleBlocks('- first\n  \n  more **detail**\n- second')
  assert.deepEqual(list.items[0], [
    { type: 'text', text: 'first more ' },
    { type: 'strong', text: 'detail' },
  ])
})

test('keeps mixed blocks separate and adjacent bold spans intact', () => {
  const blocks = parseArticleBlocks('Intro\n\n- **first****second**\n\nClosing')
  assert.deepEqual(blocks.map((block) => block.type), ['paragraph', 'list', 'paragraph'])
  assert.deepEqual(blocks[1].items[0], [
    { type: 'strong', text: 'first' },
    { type: 'strong', text: 'second' },
  ])
})
