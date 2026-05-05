'use client'

import type { EmailBlock } from '@/lib/api/email-types'
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from '@heroicons/react/16/solid'
import { BlockPicker } from './blocks/block-picker'
import { AuthLinkBlockEditor } from './blocks/auth-link-block'
import { ImageBlockEditor } from './blocks/image-block'
import { LinkBlockEditor } from './blocks/link-block'
import { PredefinedBlockDisplay } from './blocks/predefined-block'
import { TextBlockEditor } from './blocks/text-block'

interface EmailBodyBuilderProps {
  blocks: EmailBlock[]
  onChange: (blocks: EmailBlock[]) => void
}

const BLOCK_TYPE_LABELS: Record<EmailBlock['type'], string> = {
  text: 'Text',
  link: 'Link',
  'auth-link': 'Auth Link',
  image: 'Image',
  predefined: 'Dynamic',
}

export function EmailBodyBuilder({ blocks, onChange }: EmailBodyBuilderProps) {
  function updateBlock(index: number, updated: EmailBlock) {
    const next = [...blocks]
    next[index] = updated
    onChange(next)
  }

  function removeBlock(index: number) {
    onChange(blocks.filter((_, i) => i !== index))
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= blocks.length) return
    const next = [...blocks]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  function addBlock(block: EmailBlock) {
    onChange([...blocks, block])
  }

  return (
    <div className="space-y-3">
      {blocks.length === 0 && (
        <div className="rounded-md border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-slate-400 dark:border-slate-600 dark:text-slate-500">
          No blocks yet. Add content blocks below.
        </div>
      )}

      {blocks.map((block, index) => (
        <div
          key={block.id}
          className="group rounded-lg border border-gray-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
        >
          {/* Block header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-gray-200 bg-white px-2 text-[11px] font-semibold text-slate-600 tabular-nums shadow-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
                title={`Block #${index + 1}`}
              >
                {index + 1}
              </span>
              <div className="inline-flex items-center gap-0.5 rounded-md border border-gray-200 bg-white px-1 py-0.5 shadow-sm dark:border-slate-600 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => moveBlock(index, -1)}
                  disabled={index === 0}
                  className="flex h-6 w-6 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  title="Move up"
                >
                  <ArrowUpIcon className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBlock(index, 1)}
                  disabled={index === blocks.length - 1}
                  className="flex h-6 w-6 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  title="Move down"
                >
                  <ArrowDownIcon className="h-3 w-3" />
                </button>
              </div>
              <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {BLOCK_TYPE_LABELS[block.type]}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => removeBlock(index)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                title="Remove"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Block content */}
          <div className="p-3">
            {block.type === 'text' && (
              <TextBlockEditor block={block} onChange={(updated) => updateBlock(index, updated)} />
            )}
            {block.type === 'link' && (
              <LinkBlockEditor block={block} onChange={(updated) => updateBlock(index, updated)} />
            )}
            {block.type === 'auth-link' && (
              <AuthLinkBlockEditor block={block} onChange={(updated) => updateBlock(index, updated)} />
            )}
            {block.type === 'image' && (
              <ImageBlockEditor block={block} onChange={(updated) => updateBlock(index, updated)} />
            )}
            {block.type === 'predefined' && <PredefinedBlockDisplay block={block} />}
          </div>
        </div>
      ))}

      <BlockPicker onAdd={addBlock} />
    </div>
  )
}
