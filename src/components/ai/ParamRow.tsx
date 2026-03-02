'use client'

import { Checkbox, CheckboxField } from '@/components/ui/catalyst/checkbox'
import { Field, Label, Text } from '@/ui-kit'
import React from 'react'
import ParamField from './ParamField'
import type { ProviderParamDefinition } from './types'

export interface ParamRowProps<T = any> {
  name: string
  definition: ProviderParamDefinition
  active: boolean
  value: T | undefined
  defaultValue: T | undefined
  onToggleActive: (active: boolean, seedWithDefault: T | undefined) => void
  onChangeValue: (value: T) => void
  disabled?: boolean
}

export default function ParamRow({
  name,
  definition,
  active,
  value,
  defaultValue,
  onToggleActive,
  onChangeValue,
  disabled = false,
}: ParamRowProps) {
  const isReadonly = Boolean(definition.readonly) || disabled
  const isActive = isReadonly ? true : active

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <CheckboxField>
            <Checkbox
              checked={isActive}
              disabled={isReadonly}
              onChange={(checked: boolean) => onToggleActive(checked, definition.default as any)}
            />
            <Label className={isActive ? 'font-medium' : ''}>{name}</Label>
          </CheckboxField>
          <div className="py-1 text-xs text-slate-500 dark:text-slate-400">{definition.description}</div>
        </div>
      </div>

      {isActive && (
        <div className="mt-3">
          <ParamField
            name={name}
            definition={definition}
            value={value}
            onChange={onChangeValue}
            disabled={!isActive || isReadonly}
          />
        </div>
      )}

      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {defaultValue !== undefined && (
          <span>
            Default: <span className="font-medium">{String(defaultValue)}</span>
          </span>
        )}
        {definition.min !== undefined && definition.max !== undefined && (
          <span className="ml-3">
            Range: {definition.min} – {definition.max}
          </span>
        )}
      </div>
    </div>
  )
}
