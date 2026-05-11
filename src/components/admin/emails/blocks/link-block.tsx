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
	const isAuthLink = block.auth === true

	const urlError = (() => {
		if (!hasUrl) return undefined
		if (isAuthLink) {
			return isRelative
				? undefined
				: 'Use a relative path like /settings. Authenticated links do not allow absolute URLs.'
		}
		return isRelative
			? 'This field expects an absolute URL (e.g. https://example.com). For in-app links like /settings, enable “Authenticated link”.'
			: undefined
	})()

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
					placeholder={isAuthLink ? '/settings' : 'https://example.com'}
					type={isAuthLink ? 'text' : 'url'}
				/>
				{urlError && <ErrorMessage>{urlError}</ErrorMessage>}
			</Field>

			<div className="space-y-3">
				<CheckboxField>
					<Checkbox
						checked={isAuthLink}
						onChange={(checked: boolean) => {
							onChange({
								...block,
								auth: checked || undefined,
							})
						}}
						color="indigo"
					/>
					<Label>Authenticated link (in-app)</Label>
					<Description>
						When enabled, use a relative path (e.g. <code>/settings</code>) and the recipient will be
						authenticated at send time.
					</Description>
				</CheckboxField>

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
