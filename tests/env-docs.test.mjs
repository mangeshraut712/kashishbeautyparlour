import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

function sourceMentions(name) {
  try {
    execFileSync(
      'git',
      ['grep', '-q', '-F', name, '--', 'app', 'lib', 'hooks', 'components', 'contexts', 'server', 'scripts', 'next.config.ts'],
      { cwd: new URL('..', import.meta.url) },
    )
    return true
  } catch {
    return false
  }
}

test('every NEXT_PUBLIC_* variable the README tells people to set is read by the code', () => {
  const documented = new Set([...read('README.md').matchAll(/NEXT_PUBLIC_[A-Z0-9_]+/g)].map((match) => match[0]))

  const unread = [...documented].filter((name) => !sourceMentions(name))
  assert.deepEqual(unread, [], `documented but never read: ${unread.join(', ')}`)
})

test('.env.example names the site URL variable lib/site.ts reads', () => {
  const example = read('.env.example')
  assert.match(example, /^NEXT_PUBLIC_SITE_URL=/m)
  assert.doesNotMatch(example, /NEXT_PUBLIC_APP_URL/)
})

test('the Vercel setup list does not ask for the unused Gemini key', () => {
  const readme = read('README.md')
  const vercelList = readme.slice(readme.indexOf('### Environment Setup on Vercel'))
  assert.doesNotMatch(vercelList.split('\n---')[0], /GOOGLE_GEMINI_API_KEY/)
})
