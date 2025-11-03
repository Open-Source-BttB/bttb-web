export function splitCompleteSentences(s: string): { sentences: string[]; remainder: string } {
  // Treat sentence end punctuation optionally followed by a closing quote as a boundary.
  // Example: …?” should still terminate the sentence.
  const re = /[.!?…]+(?:[”'"”])?(?=\s|\n|$)/g
  const sentences: string[] = []
  let lastEnd = 0
  let match: RegExpExecArray | null
  while ((match = re.exec(s)) !== null) {
    const endIdx = match.index + match[0].length
    const chunk = s.slice(lastEnd, endIdx).trim()
    if (chunk) sentences.push(chunk)
    lastEnd = endIdx
  }
  let remainder = s.slice(lastEnd)

  if (sentences.length > 0) {
    const last = sentences[sentences.length - 1]
    const remTrim = remainder.trimStart()
    const endsWithJoiner = /[:—–]\s*$/.test(last)
    const nextLooksContinuation = /^[a-z(\-"'“‘]/.test(remTrim)
    const lastVeryShort = last.replace(/\s+/g, '').length < 10
    if (endsWithJoiner || (lastVeryShort && remTrim)) {
      sentences.pop()
      remainder = (last + ' ' + remainder).trimStart()
    } else if (nextLooksContinuation && last.endsWith('”')) {
      sentences.pop()
      remainder = (last + ' ' + remainder).trimStart()
    }
  }

  return { sentences, remainder }
}
