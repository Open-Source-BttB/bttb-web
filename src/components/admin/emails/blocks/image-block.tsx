'use client'

import { EmailAPI, getEmailApiErrorMessage } from '@/lib/api/email.api'
import type { ImageBlock } from '@/lib/api/email-types'
import {
	Checkbox,
	CheckboxField,
	Description,
	Dialog,
	DialogActions,
	DialogBody,
	DialogTitle,
	ErrorMessage,
	Field,
	Input,
	Label,
} from '@/ui-kit'
import { PhotoIcon } from '@heroicons/react/24/outline'
import { AxiosError } from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'

interface ImageBlockEditorProps {
	block: ImageBlock
	onChange: (block: ImageBlock) => void
}

const ACCEPT = 'image/jpeg,image/png,image/gif,image/webp,image/svg+xml'

function isRelativeAppPath(url: string): boolean {
	const trimmed = url.trim()
	if (trimmed.length === 0) return false
	if (trimmed.startsWith('//')) return false
	if (!trimmed.startsWith('/')) return false
	return true
}

export function ImageBlockEditor({ block, onChange }: ImageBlockEditorProps) {
	const [uploadOpen, setUploadOpen] = useState(false)
	const [file, setFile] = useState<File | null>(null)
	const [previewUrl, setPreviewUrl] = useState<string | null>(null)
	const [uploading, setUploading] = useState(false)
	const [uploadError, setUploadError] = useState<string | null>(null)
	const [useManualUrl, setUseManualUrl] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)

	const revokePreview = useCallback(() => {
		if (previewUrl) {
			URL.revokeObjectURL(previewUrl)
			setPreviewUrl(null)
		}
	}, [previewUrl])

	useEffect(() => {
		return () => {
			if (previewUrl) URL.revokeObjectURL(previewUrl)
		}
	}, [previewUrl])

	function openUploadModal() {
		setUploadError(null)
		setFile(null)
		revokePreview()
		setUploadOpen(true)
	}

	function closeUploadModal() {
		setUploadOpen(false)
		setFile(null)
		setUploadError(null)
		revokePreview()
	}

	function handleFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
		const f = e.target.files?.[0]
		setUploadError(null)
		revokePreview()
		setFile(null)
		e.target.value = ''
		if (!f) return
		if (!f.type.startsWith('image/')) {
			setUploadError('Please choose an image file.')
			return
		}
		setFile(f)
		setPreviewUrl(URL.createObjectURL(f))
	}

	async function handleConfirmUpload() {
		if (!file) return
		setUploading(true)
		setUploadError(null)
		try {
			const result = await EmailAPI.uploadEmailImage(file)
			onChange({ ...block, src: result.url })
			closeUploadModal()
		} catch (err) {
			console.error(err)
			if (err instanceof AxiosError && err.response?.status === 413) {
				setUploadError('Image is too large (max 5 MB).')
			} else {
				setUploadError(getEmailApiErrorMessage(err, 'Upload failed. Try again.'))
			}
		} finally {
			setUploading(false)
		}
	}

	const linkUrl = block.linkUrl ?? ''
	const hasLinkUrl = linkUrl.trim().length > 0
	const isAuthLink = block.auth === true

	const linkUrlError = (() => {
		if (!hasLinkUrl) return undefined
		if (isAuthLink) {
			return isRelativeAppPath(linkUrl)
				? undefined
				: 'Use a relative path like /settings. Authenticated links do not allow absolute URLs.'
		}

		return isRelativeAppPath(linkUrl)
			? 'This field expects an absolute URL (e.g. https://example.com). For in-app links like /settings, enable “Authenticated link”.'
			: undefined
	})()

	return (
		<div className="space-y-2">
			<Field>
				<Label>Image source</Label>
				<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex items-center gap-2">
						<div className="inline-flex rounded-md border border-gray-200 bg-white p-0.5 text-xs dark:border-slate-600 dark:bg-slate-900">
							<button
								type="button"
								onClick={() => setUseManualUrl(false)}
								className={
									useManualUrl
										? 'rounded px-2 py-1 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
										: 'rounded bg-indigo-600 px-2 py-1 text-white dark:bg-indigo-500'
								}
							>
								Upload
							</button>
							<button
								type="button"
								onClick={() => setUseManualUrl(true)}
								className={
									useManualUrl
										? 'rounded bg-indigo-600 px-2 py-1 text-white dark:bg-indigo-500'
										: 'rounded px-2 py-1 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
								}
							>
								Manual URL
							</button>
						</div>
					</div>

					{!useManualUrl && (
						<button
							type="button"
							onClick={openUploadModal}
							className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:w-auto"
						>
							<PhotoIcon className="h-4 w-4" aria-hidden />
							Upload from computer
						</button>
					)}
				</div>
				<div className="mt-1">
					<Input
						value={block.src}
						onChange={(e) => onChange({ ...block, src: e.target.value })}
						placeholder="https://… or /images/…"
						type="url"
						disabled={!useManualUrl}
					/>
				</div>
				<Description className="mt-1 text-xs">
					{useManualUrl
						? 'Paste an image URL to skip uploading.'
						: 'Upload is the default. The URL is filled in automatically after upload.'}
				</Description>
			</Field>
			<div className="space-y-2">
				<Field>
					<Label>Alt text (optional)</Label>
					<Input
						value={block.alt ?? ''}
						onChange={(e) => onChange({ ...block, alt: e.target.value || undefined })}
						placeholder="Describe the image"
					/>
				</Field>
				<Field>
					<Label>Link-through URL (optional)</Label>
					<div className="space-y-2">
						<Input
							value={linkUrl}
							onChange={(e) =>
								onChange({
									...block,
									linkUrl: e.target.value || undefined,
									auth: (e.target.value || '').trim().length === 0 ? undefined : isAuthLink || undefined,
								})
							}
							placeholder={isAuthLink ? '/settings' : 'https://…'}
							type={isAuthLink ? 'text' : 'url'}
						/>

						<CheckboxField>
							<Checkbox
								checked={isAuthLink}
								onChange={(checked: boolean) =>
									onChange({
										...block,
										auth: checked ? true : undefined,
									})
								}
								color="indigo"
							/>
							<Label>Authenticated link (in-app)</Label>
							<Description>
								When enabled, use a relative path (e.g. <code>/settings</code>) and the recipient will be
								authenticated at send time.
							</Description>
						</CheckboxField>

						{linkUrlError && <ErrorMessage>{linkUrlError}</ErrorMessage>}
					</div>
				</Field>
			</div>
			{block.src && (
				<div className="mt-2 flex justify-center overflow-hidden rounded-md border border-gray-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={block.src}
						alt={block.alt ?? ''}
						className="max-h-56 h-auto max-w-full object-contain"
						onError={(e) => {
							(e.target as HTMLImageElement).style.display = 'none'
						}}
					/>
				</div>
			)}

			<Dialog open={uploadOpen} onClose={closeUploadModal} size="lg">
				<DialogTitle>Upload image</DialogTitle>
				<DialogBody className="space-y-4">
					<p className="text-sm text-slate-600 dark:text-slate-400">
						Choose an image from your device. It will be uploaded to storage and the image URL will be set
						on this block.
					</p>
					<input
						ref={inputRef}
						type="file"
						accept={ACCEPT}
						className="hidden"
						onChange={handleFilePicked}
					/>
					<button
						type="button"
						onClick={() => inputRef.current?.click()}
						className="w-full rounded-md border border-dashed border-gray-300 bg-slate-50 px-4 py-8 text-sm text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-600 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:border-indigo-500"
					>
						{file ? file.name : 'Click to select an image'}
					</button>
					{previewUrl && (
						<div className="flex justify-center overflow-hidden rounded-md border border-gray-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={previewUrl}
								alt=""
								className="max-h-72 h-auto max-w-full object-contain"
							/>
						</div>
					)}
					{uploadError && (
						<p className="text-sm text-red-600 dark:text-red-400" role="alert">
							{uploadError}
						</p>
					)}
				</DialogBody>
				<DialogActions>
					<button
						type="button"
						onClick={closeUploadModal}
						className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
					>
						Cancel
					</button>
					<button
						type="button"
						disabled={!file || uploading}
						onClick={() => void handleConfirmUpload()}
						className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
					>
						{uploading ? 'Uploading…' : 'Upload'}
					</button>
				</DialogActions>
			</Dialog>
		</div>
	)
}
