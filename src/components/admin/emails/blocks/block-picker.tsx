'use client'

import type { EmailBlock } from '@/lib/api/email-types'
import { PREDEFINED_BLOCK_TEMPLATES } from '@/lib/api/email-types'
import { Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '@/ui-kit'
import { PlusIcon, SparklesIcon } from '@heroicons/react/16/solid'

interface BlockPickerProps {
  onAdd: (block: EmailBlock) => void
}

let blockIdCounter = Date.now()
function nextBlockId(): string {
  return `blk_${++blockIdCounter}`
}

const STATIC_BLOCKS = [
  { type: 'text' as const, label: 'Text', description: 'Plain text paragraph' },
  { type: 'link' as const, label: 'Link', description: 'Absolute URL (e.g. https://example.com)' },
  { type: 'auth-link' as const, label: 'Auth Link', description: 'Relative in-app link (authenticated)' },
  { type: 'image' as const, label: 'Image', description: 'Image with optional link-through' },
]

const UNIMPLEMENTED_PREDEFINED_TEMPLATE_KEYS = new Set(['recommended-content', 'daily-inspiration', 'workout-reminder'])

export function BlockPicker({ onAdd }: BlockPickerProps) {
  function addStaticBlock(type: 'text' | 'link' | 'auth-link' | 'image') {
    const id = nextBlockId()
    let block: EmailBlock
    switch (type) {
      case 'text':
        block = { type: 'text', id, content: '' }
        break
      case 'link':
        block = {
          type: 'link',
          id,
          url: '',
          label: '',
          renderAsButton: false,
        }
        break
      case 'auth-link':
        block = {
          type: 'auth-link',
          id,
          url: '',
          label: '',
          renderAsButton: false,
        }
        break
      case 'image':
        block = { type: 'image', id, src: '' }
        break
    }
    onAdd(block)
  }

  function addPredefinedBlock(templateKey: string) {
    onAdd({ type: 'predefined', id: nextBlockId(), templateKey })
  }

  return (
    <Dropdown>
      <DropdownButton
        as="button"
        type="button"
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus:outline-hidden dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-400"
      >
        <PlusIcon className="h-4 w-4" />
        Add Block
      </DropdownButton>

      <DropdownMenu
        anchor="bottom"
        className="z-[100000] mt-2 max-h-[72vh] w-[min(calc(100vw-2rem),22rem)] overflow-y-auto rounded-xl border-2 border-indigo-200/90 bg-white !p-0 shadow-2xl ring-1 shadow-indigo-950/20 ring-black/5 dark:border-indigo-500/40 dark:bg-slate-800 dark:shadow-black/50 dark:ring-white/10"
      >
        <div className="col-span-full border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-white px-3 py-2.5 dark:border-indigo-900/50 dark:from-indigo-950/60 dark:to-slate-800">
          <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">Add a block</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Pick a content type below</p>
        </div>

        {STATIC_BLOCKS.map((sb) => (
          <DropdownItem
            key={sb.type}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              addStaticBlock(sb.type)
            }}
            className="!col-span-full !grid cursor-pointer !grid-cols-[1fr] !gap-x-0 !rounded-none !border-b !border-gray-100 !px-3 !py-2.5 last:!border-b-0 hover:!bg-indigo-50/80 dark:!border-slate-700/80 dark:hover:!bg-indigo-950/40"
          >
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{sb.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{sb.description}</p>
            </div>
          </DropdownItem>
        ))}

        <div className="col-span-full border-t border-b border-gray-200 bg-violet-50/95 px-3 py-1.5 dark:border-slate-600 dark:bg-violet-950/40">
          <span className="text-[10px] font-semibold tracking-wider text-violet-700 uppercase dark:text-violet-300">
            Dynamic / personalized
          </span>
        </div>
        {PREDEFINED_BLOCK_TEMPLATES.map((pt) =>
          (() => {
            const isUnimplemented = UNIMPLEMENTED_PREDEFINED_TEMPLATE_KEYS.has(pt.templateKey)
            const description = isUnimplemented ? `${pt.description} — Not implemented yet` : pt.description

            return (
              <DropdownItem
                key={pt.templateKey}
                onClick={
                  isUnimplemented
                    ? undefined
                    : (e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        addPredefinedBlock(pt.templateKey)
                      }
                }
                aria-disabled={isUnimplemented}
                className={
                  isUnimplemented
                    ? '!col-span-full !grid !grid-cols-[auto_1fr] !items-start !gap-x-3 !rounded-none !border-b !border-gray-100 !px-3 !py-2.5 opacity-55 last:!border-b-0 dark:!border-slate-700/80'
                    : '!col-span-full !grid cursor-pointer !grid-cols-[auto_1fr] !items-start !gap-x-3 !rounded-none !border-b !border-gray-100 !px-3 !py-2.5 last:!border-b-0 hover:!bg-violet-50/90 dark:!border-slate-700/80 dark:hover:!bg-violet-950/35 [&_[data-slot=icon]]:!text-indigo-600 data-focus:[&_[data-slot=icon]]:!text-indigo-600 dark:[&_[data-slot=icon]]:!text-indigo-400 dark:data-focus:[&_[data-slot=icon]]:!text-indigo-400'
                }
              >
                <SparklesIcon data-slot="icon" className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{pt.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
                </div>
              </DropdownItem>
            )
          })()
        )}
      </DropdownMenu>
    </Dropdown>
  )
}
