'use client'

import { MacroTextarea } from '@/components/admin/emails/macro-textarea'
import type { TextBlock } from '@/lib/api/email-types'
import { EMAIL_MACROS } from '@/lib/email/email-macros'
import { Description, Field, Label } from '@/ui-kit'

interface TextBlockEditorProps {
  block: TextBlock
  onChange: (block: TextBlock) => void
}

export function TextBlockEditor({ block, onChange }: TextBlockEditorProps) {
  const describedById = `text-block-macros-${block.id}`

  return (
    <Field>
      <Label>Content</Label>
      <MacroTextarea
        value={block.content}
        onChange={(next) => onChange({ ...block, content: next })}
        rows={3}
        placeholder="Enter text content…"
        describedById={describedById}
      />
      <Description id={describedById}>
        Type <code>@</code> to insert a macro.
      </Description>
    </Field>
  )
}
