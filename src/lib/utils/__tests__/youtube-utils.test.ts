import { describe, expect, test } from '@jest/globals'
import { extractYouTubeIds, splitTextByYouTubeIds, stripYouTubeIdsForSpeech } from '../youtube-utils'

describe('youtube-utils', () => {
  test('extracts IDs from multiple label formats', () => {
    const text = [
      'YouTube ID: lTXDDTNLBoo',
      '**YouTube ID:** lTXDDTNLBoo',
      '*YouTube ID:* lTXDDTNLBoo',
      '- **YouTube ID:** lTXDDTNLBoo',
      '* **YouTube ID:** YouTube ID: Kt5Yl8FK2B4',
    ].join('\n')
    expect(extractYouTubeIds(text)).toEqual(['lTXDDTNLBoo', 'lTXDDTNLBoo', 'lTXDDTNLBoo', 'lTXDDTNLBoo', 'Kt5Yl8FK2B4'])
  })

  test('splitTextByYouTubeIds separates youtube segments', () => {
    const input = `Here is a link:
- **YouTube ID:** lTXDDTNLBoo
Thanks!`
    const segments = splitTextByYouTubeIds(input)
    const youtube = segments.filter((segment) => segment.type === 'youtube')
    expect(youtube).toHaveLength(1)
    expect(youtube[0]?.videoId).toBe('lTXDDTNLBoo')
    expect(stripYouTubeIdsForSpeech(input)).toBe('Here is a link: Thanks!')
  })

  test('sanitize removes duplicate label lines', () => {
    const input = 'Intro. * **YouTube ID:** YouTube ID: Kt5Yl8FK2B4 Outro.'
    expect(stripYouTubeIdsForSpeech(input)).toBe('Intro. Outro.')
  })

  test('sanitize removes inline ids in headings', () => {
    const input =
      '## Target Rich Environment YouTube ID: Kt5Yl8FK2B4 I selected this video because it helps shift our perspective.'
    expect(stripYouTubeIdsForSpeech(input)).toBe(
      '## Target Rich Environment I selected this video because it helps shift our perspective.'
    )
  })
})
