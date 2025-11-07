'use client'

import { Dropdown, DropdownButton, DropdownItem, DropdownMenu, Heading, Text } from '@/ui-kit'
import { ChevronDownIcon } from '@heroicons/react/16/solid'
import React from 'react'
import type { AIModel } from './types'

interface ModelSelectProps {
  models: AIModel[]
  value?: number
  onChange: (modelId: number) => void
  className?: string
}

export default function ModelSelect({ models, value, onChange, className }: ModelSelectProps) {
  return (
    <div className={className}>
      <div className="mb-2">
        {/* <Heading level={3} className="text-slate-900 dark:text-slate-100">
          Model
        </Heading> */}
        {/* <Text className="text-slate-500 dark:text-slate-400">Choose an active model</Text> */}
      </div>
      {/* Custom dropdown for model selection */}
      <Dropdown>
        <DropdownButton
          outline
          className="flex w-full items-center rounded-lg border border-gray-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {value == null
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
        <DropdownMenu className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-0 shadow-lg dark:border-slate-700 dark:bg-slate-800">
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
