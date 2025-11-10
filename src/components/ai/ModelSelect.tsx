'use client'

import { Dropdown, DropdownButton, DropdownDivider, DropdownItem, DropdownMenu, Heading, Text } from '@/ui-kit'
import { ChevronDownIcon, SparklesIcon } from '@heroicons/react/16/solid'
import React from 'react'
import type { AIModel } from './types'

interface ModelSelectProps {
  models: AIModel[]
  value?: number
  onChange: (modelId: number) => void
  onUsePlatformDefault?: () => void
  className?: string
  disabled?: boolean
  usePlatformDefault?: boolean
}

export default function ModelSelect({
  models,
  value,
  onChange,
  onUsePlatformDefault,
  className,
  disabled,
  usePlatformDefault,
}: ModelSelectProps) {
  return (
    <div className={className}>
      <Dropdown>
        <DropdownButton
          outline
          className={`flex w-full items-center justify-start rounded-lg border border-gray-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${disabled ? 'pointer-events-none opacity-50' : ''}`}
        >
          {usePlatformDefault
            ? 'Use Platform Default Model'
            : value == null
              ? 'Select a model'
              : (() => {
                  const selected = models.find((m) => m.id === value)
                  return selected
                    ? selected.provider_name
                      ? `[${selected.provider_name}] · ${selected.model_name}`
                      : selected.model_name
                    : 'Select a model'
                })()}
          <ChevronDownIcon />
        </DropdownButton>
        <DropdownMenu
          anchor="bottom start"
          className="ml-1 w-full justify-start rounded-lg border border-gray-200 bg-white p-0 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {onUsePlatformDefault && (
            <>
              <DropdownItem
                className="cursor-pointer px-4 py-3 text-indigo-800 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-900/20"
                onClick={() => onUsePlatformDefault()}
              >
                <div className="flex items-start gap-2">
                  <SparklesIcon className="mt-0.5 h-4 w-4 flex-none" />
                  <div className="min-w-0">
                    <div className="font-medium">Use Platform Default Model</div>
                    <div className="text-xs text-indigo-700/80 dark:text-indigo-300/80">
                      Inherit the platform's default model and settings for this agent.
                    </div>
                  </div>
                </div>
              </DropdownItem>
              <DropdownDivider />
            </>
          )}

          {models.map((m) => (
            <DropdownItem
              key={m.id}
              className={`cursor-pointer px-4 py-2 text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-700`}
              onClick={() => onChange(m.id)}
            >
              {m.provider_name ? `[${m.provider_name}] · ${m.model_name}` : m.model_name}
            </DropdownItem>
          ))}
        </DropdownMenu>
      </Dropdown>
    </div>
  )
}
