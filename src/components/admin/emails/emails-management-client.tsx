'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import type { EmailBlock, EmailItem, EmailItemPayload, EmailSchedule } from '@/lib/api/email-types'
import { EmailAPI, getEmailApiErrorMessage } from '@/lib/api/email.api'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EmailEditor } from './email-editor'
import { EmailList } from './email-list'

function createEmptyPayload(): EmailItemPayload {
  return {
    name: '',
    description: '',
    subject: '',
    recipients: { mode: 'manual', emails: [] },
    blocks: [],
    schedule: { type: 'none' },
    isDailyEmail: false,
  }
}

export function EmailsManagementClient() {
  const router = useRouter()
  const params = useParams<{ emailId?: string | string[] }>()
  const rawEmailId = params?.emailId
  const routeEmailId = Array.isArray(rawEmailId) ? rawEmailId[0] : rawEmailId
  const isRouteCreating = routeEmailId === 'new'
  const hasDetailRoute = routeEmailId != null

  const [items, setItems] = useState<EmailItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [draft, setDraft] = useState<EmailItemPayload>(createEmptyPayload)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [pendingSelectionId, setPendingSelectionId] = useState<string | null>(null)

  const [previewHtml, setPreviewHtml] = useState<string | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  const selectedItem = items.find((i) => i.id === selectedId) ?? null
  const hydratedIdRef = useRef<string | null>(null)
  const [hydratedId, setHydratedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await EmailAPI.list()
      setItems(list)
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Failed to load emails.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    setPreviewHtml(null)
    hydratedIdRef.current = null
    setHydratedId(null)
    setPendingSelectionId(null)

    if (!routeEmailId) {
      setIsCreating(false)
      setSelectedId(null)
      setDraft(createEmptyPayload())
      return
    }

    if (isRouteCreating) {
      setIsCreating(true)
      setSelectedId(null)
      setDraft(createEmptyPayload())
      return
    }

    setIsCreating(false)
    setSelectedId(routeEmailId)
  }, [routeEmailId, isRouteCreating])

  useEffect(() => {
    if (isCreating) return
    if (!selectedId) return
    if (hydratedIdRef.current === selectedId) return
    const item = items.find((i) => i.id === selectedId)
    if (!item) return

    const normalizedRecipientEmails = Array.isArray(item.recipients?.emails) ? item.recipients.emails : []
    const normalizedRecipientListIds = Array.isArray(item.recipients?.listIds) ? item.recipients.listIds : undefined

    setDraft({
      name: item.name,
      description: item.description ?? '',
      subject: item.subject ?? '',
      recipients: {
        ...item.recipients,
        emails: [...normalizedRecipientEmails],
        listIds: normalizedRecipientListIds?.length ? [...normalizedRecipientListIds] : undefined,
      },
      blocks: item.blocks.map((b) => ({ ...b })),
      schedule: {
        ...item.schedule,
        scheduledTime: item.schedule.scheduledTime,
        scheduledTimezone: item.schedule.scheduledTimezone,
        recurringDays: item.schedule.recurringDays ? [...item.schedule.recurringDays] : undefined,
        recurringTime: item.schedule.recurringTime,
        recurringTimezone: item.schedule.recurringTimezone,
      },
      isDailyEmail: item.isDailyEmail,
    })
    hydratedIdRef.current = selectedId
    setHydratedId(selectedId)
  }, [isCreating, items, selectedId])

  useEffect(() => {
    if (isCreating || !selectedId || loading) return
    if (items.some((i) => i.id === selectedId)) return

    let cancelled = false
    void (async () => {
      try {
        const fetched = await EmailAPI.get(selectedId)
        if (cancelled) return
        if (!fetched) {
          setError('Email not found.')
          router.push('/admin/emails')
          return
        }
        setItems((prev) =>
          prev.some((i) => i.id === fetched.id) ? prev : [...prev, fetched]
        )
      } catch (e) {
        if (!cancelled) {
          console.error(e)
          setError(getEmailApiErrorMessage(e, 'Failed to load email.'))
          router.push('/admin/emails')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [isCreating, selectedId, loading, items, router])

  const isHydratingSelection = Boolean(
    (pendingSelectionId && hydratedId !== pendingSelectionId) ||
      (hasDetailRoute && !isRouteCreating && selectedId && hydratedId !== selectedId)
  )

  function handleSelect(id: string) {
    // Clicking the already-active email shouldn't trigger "hydration" UI.
    // When the route doesn't change, effects won't re-run, so pendingSelectionId
    // would stay set and the loading feedback would get stuck.
    if (!isRouteCreating && routeEmailId === id) {
      setPendingSelectionId(null)
      return
    }

    setPendingSelectionId(id)
    hydratedIdRef.current = null
    setHydratedId(null)
    setPreviewHtml(null)
    router.push(`/admin/emails/${id}`)
  }

  function handleCreate() {
    setPendingSelectionId(null)
    hydratedIdRef.current = null
    setHydratedId(null)
    setPreviewHtml(null)
    router.push('/admin/emails/new')
  }

  function handleDraftChange(partial: Partial<EmailItemPayload>) {
    setDraft((prev) => ({ ...prev, ...partial }))
  }

  function handleBlocksChange(blocks: EmailBlock[]) {
    setDraft((prev) => ({ ...prev, blocks }))
  }

  function handleScheduleChange(schedule: EmailSchedule) {
    setDraft((prev) => ({ ...prev, schedule }))
  }

  async function handleSave() {
    if (!draft.name.trim() || !draft.subject.trim()) return
    setSaving(true)
    setError(null)
    try {
      if (isCreating) {
        const created = await EmailAPI.create(draft)
        setItems((prev) => [created, ...prev])
        router.push(`/admin/emails/${created.id}`)
      } else if (selectedId) {
        const updated = await EmailAPI.update(selectedId, draft)
        if (updated) {
          if (draft.isDailyEmail) {
            const refreshed = await EmailAPI.list()
            setItems(refreshed)
          } else {
            setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
          }
        }
      }
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Save failed.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await EmailAPI.delete(deleteTarget)
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget))
      if (selectedId === deleteTarget) {
        router.push('/admin/emails')
      }
      setDeleteTarget(null)
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Delete failed.'))
    }
  }

  async function handleSendTest() {
    if (!selectedId) return
    setSaving(true)
    try {
      await EmailAPI.sendTest(selectedId)
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Send test failed.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleSendNow() {
    if (!selectedId) return
    setSaving(true)
    try {
      const updated = await EmailAPI.sendNow(selectedId)
      if (updated) {
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
      }
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Send failed.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleRequestPreview() {
    setPreviewLoading(true)
    setPreviewHtml(null)
    try {
      const html = await EmailAPI.preview(draft)
      setPreviewHtml(html)
    } catch (e) {
      console.error(e)
      setError(getEmailApiErrorMessage(e, 'Failed to generate preview.'))
    } finally {
      setPreviewLoading(false)
    }
  }

  const isEditing = isCreating || selectedId !== null

  return (
    <div className="mx-auto box-border flex h-[calc(100dvh-60px)] min-h-0 max-w-7xl flex-col px-4 py-6">
      {error && (
        <div className="mb-4 shrink-0 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
          {error}
          <button type="button" onClick={() => setError(null)} className="ml-2 font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Split view — flex-1 fills all space below optional error banner */}
      <div className="flex min-h-0 flex-1 gap-4">
        {/* Left panel */}
        <div
          className={
            hasDetailRoute
              ? 'hidden min-h-0 w-80 shrink-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-slate-50 md:flex dark:border-slate-700 dark:bg-slate-800'
              : 'flex min-h-0 w-full shrink-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-slate-50 md:w-80 dark:border-slate-700 dark:bg-slate-800'
          }
        >
          <div className="border-b border-gray-200 bg-indigo-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-900/60">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <Link
                    href="/admin"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                    aria-label="Back to admin dashboard"
                    title="Back"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                  </Link>
                  <h1 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                    Emails Management
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={handleCreate}
                  className="shrink-0 rounded-md bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  New
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Create, edit and schedule email campaigns</p>
            </div>
          </div>
          <div className="min-h-0 flex-1">
            <EmailList
              items={items}
              selectedId={isCreating ? '__new__' : selectedId}
              loading={loading}
              onSelect={handleSelect}
              onCreate={handleCreate}
              showHeader={false}
            />
          </div>
        </div>

        {/* Right panel */}
        <div
          className={
            hasDetailRoute
              ? 'min-h-0 flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900'
              : 'hidden min-h-0 flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-white md:block dark:border-slate-700 dark:bg-slate-900'
          }
        >
          {loading ? (
            <div className="flex h-full items-center justify-center p-8">
              <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent dark:border-indigo-400 dark:border-t-transparent" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
              </div>
            </div>
          ) : isHydratingSelection ? (
            <div className="flex h-full items-center justify-center p-8">
              <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent dark:border-indigo-400 dark:border-t-transparent" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Loading email…</p>
              </div>
            </div>
          ) : isEditing ? (
            <EmailEditor
              draft={draft}
              isNew={isCreating}
              saving={saving}
              existingItem={selectedItem}
              previewHtml={previewHtml}
              previewLoading={previewLoading}
              onChange={handleDraftChange}
              onBlocksChange={handleBlocksChange}
              onScheduleChange={handleScheduleChange}
              onSave={() => void handleSave()}
              onDelete={selectedId ? () => setDeleteTarget(selectedId) : undefined}
              onSendTest={selectedId ? () => void handleSendTest() : undefined}
              onSendNow={selectedId ? () => void handleSendNow() : undefined}
              onRequestPreview={() => void handleRequestPreview()}
              onBack={hasDetailRoute ? () => router.push('/admin/emails') : undefined}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6">
              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">Select an email or create a new one</p>
                <button
                  type="button"
                  onClick={handleCreate}
                  className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  New email
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Delete email"
        description="This email item will be permanently deleted. This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  )
}
