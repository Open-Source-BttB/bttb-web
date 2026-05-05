'use client'

import type { LinkBlock } from '@/lib/api/email-types'
import { Checkbox, CheckboxField, Description, ErrorMessage, Field, Input, Label } from '@/ui-kit'

interface LinkBlockEditorProps {
	block: LinkBlock
	onChange: (block: LinkBlock) => void
}

function isRelativeAppPath(url: string): boolean {
	const trimmed = url.trim()
	if (trimmed.length === 0) return false
	if (trimmed.startsWith('//')) return false
	if (!trimmed.startsWith('/')) return false
	return true
}

export function LinkBlockEditor({ block, onChange }: LinkBlockEditorProps) {
	const url = block.url ?? ''
	const hasUrl = url.trim().length > 0
	const isRelative = isRelativeAppPath(url)
	const urlError =
		hasUrl && isRelative
			? 'This block only supports absolute URLs (e.g. https://example.com). For in-app relative paths (e.g. /settings), use the Auth Link block.'
			: undefined

	return (
		<div className="space-y-6">
			<Field>
				<Label>Display label</Label>
				<Input
					value={block.label}
					onChange={(e) => onChange({ ...block, label: e.target.value })}
					placeholder="e.g. Get Started"
				/>
			</Field>

			<Field>
				<Label>URL</Label>
				<Input
					value={url}
					onChange={(e) => onChange({ ...block, url: e.target.value })}
					placeholder="https://example.com"
					type="url"
				/>
				{urlError ? (
					<ErrorMessage>{urlError}</ErrorMessage>
				) : (
					<Description>
						Use an absolute URL (e.g. <code>https://example.com</code>).
					</Description>
				)}
			</Field>

			<div className="space-y-3">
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
		</div>
	)
}
