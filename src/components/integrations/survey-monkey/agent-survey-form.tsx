'use client'

import { IntegrationAPI, type SurveyMonkeyAgentSurvey, type SurveyMonkeySurvey } from '@/lib/api/integration.api'
import { Combobox, ComboboxOption, Field, Input, Label, Text, Textarea } from '@/ui-kit'
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'

const SURVEY_MONKEY_SETTINGS_HREF = '/admin/integrations/survey-monkey'

export interface UseAgentSurveyFormResult {
  /** Form content to render (Combobox + inputs). */
  content: React.ReactNode
  hasChanges: boolean
  saving: boolean
  justSaved: boolean
  loading: boolean
  error: string | null
  /** True when there is a saved agent-survey association (can be removed). */
  hasAssociation: boolean
  handleSave: () => Promise<void>
  handleRemove: () => Promise<void>
}

const PLACEHOLDER = 'Select a survey'

export function useAgentSurveyForm(agentId: string): UseAgentSurveyFormResult {
  const [surveys, setSurveys] = useState<SurveyMonkeySurvey[]>([])
  const [selectedSurvey, setSelectedSurvey] = useState<SurveyMonkeySurvey | null>(null)
  const [buttonLabel, setButtonLabel] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [initialSurveyId, setInitialSurveyId] = useState<string | null>(null)
  const [initialButtonLabel, setInitialButtonLabel] = useState('')
  const [initialNote, setInitialNote] = useState('')

  const hasChanges = useMemo(() => {
    if (loading) return false
    const currentId = selectedSurvey?.survey_id ?? null
    return (
      currentId !== initialSurveyId ||
      (buttonLabel || '').trim() !== (initialButtonLabel || '').trim() ||
      (note || '').trim() !== (initialNote || '').trim()
    )
  }, [loading, selectedSurvey?.survey_id, initialSurveyId, buttonLabel, initialButtonLabel, note, initialNote])

  const load = useCallback(async () => {
    if (!agentId) return
    setLoading(true)
    setError(null)
    try {
      const [surveysRes, agentSurveyRes] = await Promise.all([
        IntegrationAPI.getSurveyMonkeySurveys(false),
        IntegrationAPI.getSurveyMonkeyAgentSurvey(agentId).catch(() => null),
      ])
      setSurveys(surveysRes)
      let agentSurvey: SurveyMonkeyAgentSurvey | null = null
      if (agentSurveyRes && typeof agentSurveyRes === 'object') {
        agentSurvey = agentSurveyRes
      }
      setInitialSurveyId(agentSurvey?.survey_id ?? null)
      setInitialButtonLabel(agentSurvey?.meta?.button_label ?? '')
      setInitialNote(agentSurvey?.meta?.note ?? '')
      setButtonLabel(agentSurvey?.meta?.button_label ?? '')
      setNote(agentSurvey?.meta?.note ?? '')
      const match = surveysRes.find((s) => s.survey_id === (agentSurvey?.survey_id ?? ''))
      setSelectedSurvey(match ?? null)
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [agentId])

  useEffect(() => {
    load()
  }, [load])

  const hasAssociation = initialSurveyId != null && initialSurveyId !== ''

  const handleSave = useCallback(async () => {
    if (!agentId || saving || !hasChanges) return
    const surveyId = selectedSurvey?.survey_id ?? ''
    if (!surveyId) {
      setError('Please select a survey')
      return
    }
    setSaving(true)
    setError(null)
    setJustSaved(false)
    try {
      await IntegrationAPI.saveSurveyMonkeyAgentSurvey(agentId, {
        survey_id: surveyId,
        meta: {
          button_label: (buttonLabel || '').trim() || undefined,
          note: (note || '').trim() || undefined,
        },
      })
      setInitialSurveyId(surveyId)
      setInitialButtonLabel((buttonLabel || '').trim())
      setInitialNote((note || '').trim())
      setJustSaved(true)
    } catch (err: any) {
      setError(err?.message ?? 'Failed to save')
    } finally {
      setSaving(false)
    }
  }, [agentId, saving, hasChanges, selectedSurvey?.survey_id, buttonLabel, note])

  const handleRemove = useCallback(async () => {
    if (!agentId || saving || !hasAssociation) return
    setSaving(true)
    setError(null)
    setJustSaved(false)
    try {
      await IntegrationAPI.deleteSurveyMonkeyAgentSurvey(agentId)
      setInitialSurveyId(null)
      setInitialButtonLabel('')
      setInitialNote('')
      setSelectedSurvey(null)
      setButtonLabel('')
      setNote('')
      setJustSaved(true)
      await load()
    } catch (err: any) {
      setError(err?.message ?? 'Failed to remove association')
    } finally {
      setSaving(false)
    }
  }, [agentId, saving, hasAssociation, load])

  const content = (
    <div className="space-y-6" onFocusCapture={() => setJustSaved(false)}>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <Text className="text-sm text-slate-500 dark:text-slate-400">Loading…</Text>
      ) : (
        <>
          <Field>
            <Label>Survey</Label>
            <Combobox<SurveyMonkeySurvey>
              aria-label="Choose a survey"
              placeholder={PLACEHOLDER}
              options={surveys}
              value={selectedSurvey as SurveyMonkeySurvey | undefined}
              onChange={(v) => setSelectedSurvey(v ?? null)}
              displayValue={(s: SurveyMonkeySurvey | null) => (s ? s.survey_name : '')}
              filter={(s: SurveyMonkeySurvey, q: string) => {
                const ql = q.toLowerCase()
                return s.survey_name.toLowerCase().includes(ql) || s.survey_id.toLowerCase().includes(ql)
              }}
              emptyMessage={surveys.length === 0 ? 'No surveys to select from.' : 'No matching survey.'}
              className="mt-1"
            >
              {(option: SurveyMonkeySurvey) => (
                <ComboboxOption key={option.id} value={option}>
                  <span className="truncate">{option.survey_name || option.survey_id}</span>
                </ComboboxOption>
              )}
            </Combobox>
            {surveys.length === 0 ? (
              <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                No surveys to select from.{' '}
                <Link
                  href={SURVEY_MONKEY_SETTINGS_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Open Survey Monkey settings
                  <ArrowTopRightOnSquareIcon className="h-4 w-4 shrink-0" aria-hidden />
                </Link>{' '}
                to refresh the survey list.
              </Text>
            ) : (
              <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">Shown in the list by survey name.</Text>
            )}
          </Field>

          {selectedSurvey != null && (
            <>
              <Field>
                <Label>Link/Button Label</Label>
                <Input
                  type="text"
                  value={buttonLabel}
                  onChange={(e) => setButtonLabel(e.target.value)}
                  placeholder="e.g. View Results"
                  className="mt-1"
                />
                <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Label for the button or link in the daily email sent to users.
                </Text>
              </Field>

              <Field>
                <Label>Notes</Label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional admin notes"
                  rows={3}
                  className="mt-1"
                />
              </Field>
            </>
          )}
        </>
      )}
    </div>
  )

  return {
    content,
    hasChanges,
    saving,
    justSaved,
    loading,
    error,
    hasAssociation,
    handleSave,
    handleRemove,
  }
}
