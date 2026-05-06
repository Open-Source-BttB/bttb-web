'use client'

import type { AuthLinkBlock } from '@/lib/api/email-types'
import { Checkbox, CheckboxField, Description, ErrorMessage, Field, Input, Label } from '@/ui-kit'

interface AuthLinkBlockEditorProps {
  block: AuthLinkBlock
  onChange: (block: AuthLinkBlock) => void
}

function isRelativeAppPath(url: string): boolean {
  const trimmed = url.trim()
  if (trimmed.length === 0) return false
  if (trimmed.startsWith('//')) return false
  if (!trimmed.startsWith('/')) return false
  return true
}

export function AuthLinkBlockEditor({ block, onChange }: AuthLinkBlockEditorProps) {
  const url = block.url ?? ''
  const hasUrl = url.trim().length > 0
  const isRelative = isRelativeAppPath(url)
  const urlError =
    hasUrl && !isRelative ? 'Use a relative path like /settings. This block does not allow absolute URLs.' : undefined

  return (
    <div className="space-y-6">
      <Field>
        <Label>Display label</Label>
        <Input
          value={block.label}
          onChange={(e) => onChange({ ...block, label: e.target.value })}
          placeholder="e.g. Open in App"
        />
      </Field>

      <Field>
        <Label>URL</Label>
        <Input
          value={url}
          onChange={(e) => onChange({ ...block, url: e.target.value })}
          placeholder="/settings"
          type="text"
        />
        {urlError ? (
          <ErrorMessage>{urlError}</ErrorMessage>
        ) : (
          <Description>
            This link is <strong>authenticated</strong> for the recipient at send time. Users clicking this link will be
            authenticated automatically and redirected to link destination.
          </Description>
        )}
      </Field>

      <CheckboxField>
        <Checkbox
          checked={block.renderAsButton === true}
          onChange={(checked) => onChange({ ...block, renderAsButton: checked })}
          color="indigo"
        />
        <Label>Render as button</Label>
        <Description>Renders as a prominent call-to-action button in the email.</Description>
      </CheckboxField>
    </div>
  )
}
