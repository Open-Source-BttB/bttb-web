import { expect, jest, test } from '@jest/globals'
import { splitCompleteSentences } from '../sentence-splitter'

jest.useFakeTimers()

// async function streamWords(words: string[], onChunk: (delta: string) => void) {
//   for (let i = 0; i < words.length; i++) {
//     const w = words[i]
//     const delay = 10 + ((i * 137) % 390) // pseudo-dynamic 10..400ms
//     setTimeout(() => onChunk((i === 0 ? '' : ' ') + w), delay)
//   }
//   // advance all timers
//   jest.runAllTimers()
// }

async function streamWords(words: string[], onChunk: (delta: string) => void) {
  let t = 0
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    const step = 10 + ((i * 137) % 390) // 10..400ms step
    t += step // cumulative → strictly increasing
    setTimeout(() => onChunk((i === 0 ? '' : ' ') + w), t)
  }
  jest.runAllTimers()
}

function accumulateWithSplitter(deltas: string[]) {
  let buffer = ''
  const out: string[] = []
  for (const d of deltas) {
    buffer += d
    const { sentences, remainder } = splitCompleteSentences(buffer)
    out.push(...sentences)
    buffer = remainder
  }
  // flush tail if any
  if (buffer.trim()) {
    const { sentences, remainder } = splitCompleteSentences(buffer)
    out.push(...sentences)
    if (remainder.trim()) out.push(remainder.trim())
  }
  return out
}

test('splits simple sentences correctly', async () => {
  const text = 'Hello there. How are you? I am fine!'
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  expect(out).toEqual(['Hello there.', 'How are you?', 'I am fine!'])
})

test('does not split on short trailing fragments (e.g., Would)', async () => {
  const text = 'Thank you—good choice. Would you mind if I asked a quick question?'
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  expect(out).toEqual(['Thank you—good choice.', 'Would you mind if I asked a quick question?'])
})

test('handles colon joiners without premature split', async () => {
  const text = 'Practical: Reminds you to prioritize listening over reacting.'
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  expect(out).toEqual(['Practical: Reminds you to prioritize listening over reacting.'])
})

test('handles scripture with quotes and multiple sentences', async () => {
  const text =
    'Say something like, “Can we sit together for five minutes?” Keep it brief, gentle. James 1:19 — “Everyone should be quick to listen.”'
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  expect(out).toEqual([
    'Say something like, “Can we sit together for five minutes?”',
    'Keep it brief, gentle.',
    'James 1:19 — “Everyone should be quick to listen.”',
  ])
})

// Hi, Marius.

// Verse (one more): Philippians 2:3 — "Do nothing from rivalry or conceit, but in humility count others more significant than yourselves."

// Joke (family-safe, light): Why did the grape stop in the middle of the road? It ran out of juice — so everyone said, "Let's give it a squeeze and make grape peace!"

// Would you like that drier or sillier? Before we wrap up, would you be open to a quick Pivot—one short sentence you could say aloud right now to help calm things? (I can give a 10–20s script tied to scripture.)
test('handles scripture with quotes and multiple sentences 2', async () => {
  const text = `Hi, Marius.
Verse (one more): Philippians 2:3 — "Do nothing from rivalry or conceit, but in humility count others more significant than yourselves."
Joke (family-safe, light): Why did the grape stop in the middle of the road? It ran out of juice — so everyone said, "Let's give it a squeeze and make grape peace!"
Would you like that drier or sillier? Before we wrap up, would you be open to a quick Pivot—one short sentence you could say aloud right now to help calm things? (I can give a 10-20s script tied to scripture.)`
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  expect(out).toEqual([
    'Hi, Marius.',
    'Verse (one more): Philippians 2:3 — "Do nothing from rivalry or conceit, but in humility count others more significant than yourselves."',
    `Joke (family-safe, light): Why did the grape stop in the middle of the road?`,
    `It ran out of juice — so everyone said, "Let's give it a squeeze and make grape peace!"`,
    'Would you like that drier or sillier?',
    `Before we wrap up, would you be open to a quick Pivot—one short sentence you could say aloud right now to help calm things?`,
    `(I can give a 10-20s script tied to scripture.)`,
  ])
})

// Got it, Marius — one quick joke:

// “Why did the scarecrow become a successful pastor? Because he was outstanding in his field.” 🌾
// Want it drier or sillier? Would you like a one‑line verse to pair with it for a quick de‑escalation?
test('handles scripture with quotes and multiple sentences 3', async () => {
  const text = `Got it, Marius — one quick joke:
“Why did the scarecrow become a successful pastor? Because he was outstanding in his field.” 🌾
Want it drier or sillier? Would you like a one-line verse to pair with it for a quick de-escalation?`
  const words = text.split(/\s+/)
  const deltas: string[] = []
  await streamWords(words, (d) => deltas.push(d))
  const out = accumulateWithSplitter(deltas)
  console.log('out:::::::', out)
  expect(out).toEqual([
    'Got it, Marius — one quick joke: “Why did the scarecrow become a successful pastor?',
    `Because he was outstanding in his field.”`,
    `🌾 Want it drier or sillier?`,
    'Would you like a one-line verse to pair with it for a quick de-escalation?',
  ])
})
