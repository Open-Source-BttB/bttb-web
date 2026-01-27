'use client'

import { Select } from '@/components/ui/catalyst/select'
import { Switch } from '@/components/ui/catalyst/switch'
import { Field, Label, Text } from '@/ui-kit'
import React from 'react'
import type { ProviderParamDefinition } from './types'

interface ParamFieldProps<T = any> {
  name: string
  definition: ProviderParamDefinition
  value: T | undefined
  onChange: (value: T) => void
  disabled?: boolean
}

export default function ParamField({ name, definition, value, onChange, disabled }: ParamFieldProps) {
  const { type, min, max, step, options } = definition

  if (type === 'boolean' || type === 'bool') {
    return (
      <Field>
        <Label className="text-slate-700 dark:text-slate-300">{name}</Label>
        <div className="flex items-center gap-3">
          <Switch checked={Boolean(value)} onChange={(v: boolean) => onChange(v as any)} disabled={disabled} />
          <Text className="text-slate-500 dark:text-slate-400">{String(Boolean(value) ? 'On' : 'Off')}</Text>
        </div>
      </Field>
    )
  }

  if (type === 'enum' && Array.isArray(options)) {
    return (
      <Field className="w-28">
        <Label className="text-slate-700 dark:text-slate-300">{name}</Label>
        <Select
          value={(value as string) ?? ''}
          onChange={(e) => onChange(((e.target as HTMLSelectElement).value || undefined) as any)}
          disabled={disabled}
        >
          <option value="" disabled>
            Select a value
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt} className="bg-white dark:bg-slate-800">
              {opt}
            </option>
          ))}
        </Select>
      </Field>
    )
  }

  // number/range — show slider if we have bounds + step, with numeric input
  const showSlider = (type === 'range' || type === 'number') && min !== undefined && max !== undefined

  return (
    <Field>
      <Label className="text-slate-700 dark:text-slate-300">{name}</Label>
      <div className="flex items-center gap-3">
        {showSlider && (
          <input
            type="range"
            min={min}
            max={max}
            step={step ?? 1}
            value={Number(value ?? min ?? 0)}
            onChange={(e) => onChange(Number(e.target.value) as any)}
            disabled={disabled}
            className="accent-indigo-600 dark:accent-indigo-500"
          />
        )}
        <input
          type="number"
          className="w-28 rounded-md border border-gray-200 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          min={min}
          max={max}
          step={step ?? 1}
          value={Number(value ?? min ?? 0)}
          onChange={(e) => onChange((e.target.value === '' ? undefined : Number(e.target.value)) as any)}
          disabled={disabled}
        />
      </div>
    </Field>
  )
}
