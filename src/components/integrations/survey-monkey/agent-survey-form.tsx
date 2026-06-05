'use client'

import {
  IntegrationAPI,
  type SurveyMonkeyAgentSurvey,
  type SurveyMonkeyCredential,
  type SurveyMonkeySurveyListItem,
  type SurveyMonkeyVerifySurvey,
} from '@/lib/api/integration.api'
import { PublicAgentSettingsAPI } from '@/lib/api/public-agent-settings.api'
import { PanelSectionLoading } from '@/components/admin/agents/settings/panel-section-loading'
import { Combobox, ComboboxOption, Field, Input, Label, Text, Textarea } from '@/ui-kit'
import { ArrowPathIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface UseAgentSurveyFormResult {
  content: React.ReactNode
  hasChanges: boolean
  saving: boolean
  justSaved: boolean
  loading: boolean
  error: string | null
  hasAssociation: boolean
  handleSave: () => Promise<void>
  handleRemove: () => Promise<void>
}

const PLACEHOLDER = 'Select a survey'

type VerifyStatus = 'idle' | 'verifying' | 'success' | 'error'

/** Unified option for dropdown (from GET surveys or verify response). */
interface SurveyOption {
  id: string
  title: string
}

/** Stable empty value so Combobox is always controlled (avoids uncontrolled → controlled warning). */
const EMPTY_SURVEY_OPTION: SurveyOption = { id: '', title: '' }

function normalizeSurveyId(id: string | number): string {
  return typeof id === 'number' ? String(id) : id
}

function toSurveyOptions(
  fromGet: SurveyMonkeySurveyListItem[],
  fromVerify: SurveyMonkeyVerifySurvey[]
): SurveyOption[] {
  if (fromVerify.length > 0) {
    return fromVerify.map((s) => ({ id: normalizeSurveyId(s.id), title: s.title || normalizeSurveyId(s.id) }))
  }
  return fromGet.map((s) => ({ id: s.survey_id, title: s.survey_name || s.survey_id }))
}

export function useAgentSurveyForm(
  agentId: string,
  {
    readOnly = false,
    usePublicApi = false,
  }: { readOnly?: boolean; usePublicApi?: boolean } = {},
): UseAgentSurveyFormResult {
  const [accessToken, setAccessToken] = useState('')
  const [verifyStatus, setVerifyStatus] = useState<VerifyStatus>('idle')
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [credential, setCredential] = useState<SurveyMonkeyCredential | null>(null)
  const [credentialVerified, setCredentialVerified] = useState(false)
  const [surveys, setSurveys] = useState<SurveyOption[]>([])

  const [selectedSurvey, setSelectedSurvey] = useState<SurveyOption | null>(null)
  const [buttonLabel, setButtonLabel] = useState('')
  const [note, setNote] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [initialCredentialId, setInitialCredentialId] = useState<string | null>(null)
  const [initialSurveyId, setInitialSurveyId] = useState<string | null>(null)
  const [initialButtonLabel, setInitialButtonLabel] = useState('')
  const [initialNote, setInitialNote] = useState('')

  const [refreshingSurveys, setRefreshingSurveys] = useState(false)
  const verifiedTokenRef = useRef<string | null>(null)

  const hasVerifiedCredential = credential != null

  const tokenUnchangedFromVerified =
    hasVerifiedCredential &&
    verifiedTokenRef.current != null &&
    accessToken === verifiedTokenRef.current
  const showVerifiedLabel = tokenUnchangedFromVerified && (credentialVerified || verifyStatus === 'success')
  const showVerifyButton = verifiedTokenRef.current == null || accessToken !== verifiedTokenRef.current

  const hasChanges = useMemo(() => {
    if (loading) return false
    const currentSurveyId = selectedSurvey?.id ?? initialSurveyId
    return (
      currentSurveyId !== initialSurveyId ||
      (buttonLabel || '').trim() !== (initialButtonLabel || '').trim() ||
      (note || '').trim() !== (initialNote || '').trim()
    )
  }, [loading, selectedSurvey?.id, initialSurveyId, buttonLabel, initialButtonLabel, note, initialNote])

  const load = useCallback(async () => {
    if (!agentId) return
    setLoading(true)
    setError(null)
    try {
      const agentSurveyRes = usePublicApi
        ? await PublicAgentSettingsAPI.getSurveyMonkeyAgentSurvey(agentId)
        : await IntegrationAPI.getSurveyMonkeyAgentSurvey(agentId).catch(() => null)
      let agentSurvey: SurveyMonkeyAgentSurvey | null = null
      if (agentSurveyRes && typeof agentSurveyRes === 'object') {
        agentSurvey = agentSurveyRes
      }
      const credId = agentSurvey?.credential_id ?? null
      const surveyId = agentSurvey?.survey_id ?? null
      const meta = agentSurvey?.meta ?? {}
      setInitialCredentialId(credId)
      setInitialSurveyId(surveyId)
      setInitialButtonLabel(meta?.button_label ?? '')
      setInitialNote(meta?.note ?? '')
      setButtonLabel(meta?.button_label ?? '')
      setNote(meta?.note ?? '')
      setCredentialVerified(agentSurvey?.credential_verified ?? false)
      if (agentSurvey?.credential) {
        setCredential(agentSurvey.credential)
        const maskedToken =
          typeof agentSurvey.credential.access_token === 'string'
            ? agentSurvey.credential.access_token
            : ''
        setAccessToken(maskedToken)
        verifiedTokenRef.current = maskedToken
      } else {
        setCredential(null)
        setAccessToken('')
        verifiedTokenRef.current = null
      }
      const surveyList = Array.isArray(agentSurvey?.surveys) ? agentSurvey.surveys : []
      setSurveys(toSurveyOptions(surveyList, []))
      const match = surveyId
        ? surveyList.find((s) => s.survey_id === surveyId)
        : null
      setSelectedSurvey(
        match ? { id: match.survey_id, title: match.survey_name || match.survey_id } : null
      )
      if (agentSurvey?.credential_verified) {
        setVerifyStatus('success')
      } else if (credId) {
        setVerifyStatus('idle')
      } else {
        setVerifyStatus('idle')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [agentId, usePublicApi])

  const loadEffectRunRef = useRef(0)
  const prevAgentIdRef = useRef(agentId)
  useEffect(() => {
    if (prevAgentIdRef.current !== agentId) {
      prevAgentIdRef.current = agentId
      loadEffectRunRef.current = 0
    }
    loadEffectRunRef.current += 1
    if (loadEffectRunRef.current > 1) return
    load()
  }, [agentId, load])

  /** True only when a survey is actually linked (Remove association is meaningful). */
  const hasAssociation = initialSurveyId != null && initialSurveyId !== ''

  const handleVerify = useCallback(async () => {
    if (readOnly) return
    const token = (accessToken || '').trim()
    if (!token) {
      setVerifyError('Enter your Survey Monkey App key')
      setVerifyStatus('error')
      return
    }
    setVerifyStatus('verifying')
    setVerifyError(null)
    try {
      const res = await IntegrationAPI.verifySurveyMonkeyCredentials({
        agent_id: agentId,
        access_token: token,
        credential_id: initialCredentialId ?? undefined,
      })
      setCredential(res.credential)
      setCredentialVerified(true)
      const maskedFromRes =
        typeof res.credential?.access_token === 'string' ? res.credential.access_token : token
      setAccessToken(maskedFromRes)
      verifiedTokenRef.current = maskedFromRes
      const opts = toSurveyOptions([], Array.isArray(res.surveys) ? res.surveys : [])
      setSurveys(opts)
      setVerifyStatus('success')
      if (opts.length && initialSurveyId) {
        const match = opts.find((s) => s.id === initialSurveyId)
        setSelectedSurvey(match ?? null)
      } else {
        setSelectedSurvey(null)
      }
    } catch (err: unknown) {
      setVerifyError(err instanceof Error ? err.message : 'Verification failed')
      setVerifyStatus('error')
    }
  }, [agentId, accessToken, initialCredentialId, initialSurveyId, readOnly])

  const handleRefreshSurveys = useCallback(async () => {
    if (readOnly) return
    if (!agentId) return
    setRefreshingSurveys(true)
    try {
      const res = await IntegrationAPI.getSurveyMonkeyAgentSurvey(agentId, { refresh: true }).catch(
        () => null
      )
      if (res && Array.isArray(res.surveys)) {
        const opts = toSurveyOptions(res.surveys, [])
        setSurveys(opts)
        const currentId = selectedSurvey?.id
        if (currentId) {
          const match = opts.find((s) => s.id === currentId)
          setSelectedSurvey(match ?? null)
        }
      }
    } finally {
      setRefreshingSurveys(false)
    }
  }, [agentId, selectedSurvey?.id, readOnly])

  const handleSave = useCallback(async () => {
    if (readOnly) return
    const surveyId = selectedSurvey?.id ?? initialSurveyId
    if (!agentId || saving || !hasChanges || !credential?.id || !surveyId) return
    setSaving(true)
    setError(null)
    setJustSaved(false)
    try {
      await IntegrationAPI.saveSurveyMonkeyAgentSurvey(agentId, {
        credential_id: credential.id,
        survey_id: surveyId,
        meta: {
          button_label: (buttonLabel || '').trim() || undefined,
          note: (note || '').trim() || undefined,
        },
      })
      setInitialCredentialId(credential.id)
      setInitialSurveyId(surveyId)
      setInitialButtonLabel((buttonLabel || '').trim())
      setInitialNote((note || '').trim())
      setJustSaved(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }, [
    agentId,
    saving,
    hasChanges,
    credential?.id,
    selectedSurvey?.id,
    initialSurveyId,
    buttonLabel,
    note,
    readOnly,
  ])

  const handleRemove = useCallback(async () => {
    if (readOnly) return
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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove association')
    } finally {
      setSaving(false)
    }
  }, [agentId, saving, hasAssociation, load, readOnly])

  const content = (
    <div className="space-y-6" onFocusCapture={() => setJustSaved(false)}>
      {loading ? (
        <PanelSectionLoading message="Loading Survey Monkey settings…" />
      ) : (
        <>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}

          <Field>
            <Label>Survey Monkey App key</Label>
            <div className="mt-1 flex gap-2">
              <Input
                type="text"
                value={accessToken}
                disabled={readOnly}
                onChange={(e) => {
                  if (readOnly) return
                  setAccessToken(e.target.value)
                  if (verifyStatus === 'error') {
                    setVerifyStatus('idle')
                    setVerifyError(null)
                  }
                }}
                onFocus={(e) => e.target.select()}
                placeholder="Access token (App key)"
                className="flex-1"
                aria-describedby="verify-status"
              />
              {showVerifyButton && (
                <button
                  type="button"
                  onClick={() => void handleVerify()}
                  disabled={readOnly || verifyStatus === 'verifying'}
                  className="shrink-0 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {verifyStatus === 'verifying' ? 'Verifying…' : 'Verify'}
                </button>
              )}
            </div>
            <div id="verify-status" className="mt-2 flex items-center gap-2">
              {showVerifiedLabel && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 dark:text-green-400">
                  <CheckCircleIcon className="h-5 w-5" aria-hidden />
                  Verified
                </span>
              )}
              {hasVerifiedCredential && !credentialVerified && verifyStatus !== 'success' && !showVerifiedLabel && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-400">
                  <ExclamationTriangleIcon className="h-5 w-5" aria-hidden />
                  Credential not verified — re-verify with App key
                </span>
              )}
              {(verifyStatus === 'error' || verifyError) && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-400">
                  <ExclamationTriangleIcon className="h-5 w-5" aria-hidden />
                  {verifyError ?? 'Verification failed'}
                </span>
              )}
            </div>
          </Field>

            {hasVerifiedCredential && (
              <Field>
              <div className="flex items-center justify-between gap-2">
                <Label>Survey</Label>
                <button
                  type="button"
                  onClick={() => void handleRefreshSurveys()}
                  disabled={readOnly || refreshingSurveys}
                  className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  aria-label="Refresh survey list"
                >
                  <ArrowPathIcon
                    className={`h-4 w-4 ${refreshingSurveys ? 'animate-spin' : ''}`}
                    aria-hidden
                  />
                  {refreshingSurveys ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
              {surveys.length > 0 ? (
                <>
                  <Combobox<SurveyOption>
                    aria-label="Choose a survey"
                    placeholder={PLACEHOLDER}
                    options={surveys}
                    value={selectedSurvey ?? EMPTY_SURVEY_OPTION}
                    onChange={(v) => {
                      if (readOnly) return
                      setSelectedSurvey(v && v.id !== '' ? v : null)
                    }}
                    displayValue={(s: SurveyOption | null) => (s && s.id ? s.title : '')}
                    filter={(s: SurveyOption, q: string) => {
                      const ql = q.toLowerCase()
                      return s.title.toLowerCase().includes(ql) || s.id.toLowerCase().includes(ql)
                    }}
                    emptyMessage="No matching survey."
                    className="mt-1"
                  >
                    {(option: SurveyOption) => (
                      <ComboboxOption key={option.id} value={option}>
                        <span className="truncate">{option.title || option.id}</span>
                      </ComboboxOption>
                    )}
                  </Combobox>
                  <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Select a survey to associate with this agent.
                  </Text>
                </>
              ) : (
                <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  No surveys loaded. Click Refresh to fetch from Survey Monkey.
                </Text>
              )}
              </Field>
            )}

          {hasVerifiedCredential && surveys.length === 0 && (
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              {initialSurveyId
                ? `Current survey ID: ${initialSurveyId}. No surveys returned from verify — check your App key or try again.`
                : 'No surveys returned. Check your App key or try again.'}
            </Text>
          )}

          {!hasVerifiedCredential && !loading && (
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Enter your Survey Monkey App key and click Verify to load surveys and associate one with this agent.
            </Text>
          )}

          {(selectedSurvey != null || hasAssociation) && (
            <>
              <Field>
                <Label>Button label</Label>
                <Input
                  type="text"
                  value={buttonLabel}
                  disabled={readOnly}
                  onChange={(e) => {
                    if (readOnly) return
                    setButtonLabel(e.target.value)
                  }}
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
                  disabled={readOnly}
                  onChange={(e) => {
                    if (readOnly) return
                    setNote(e.target.value)
                  }}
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
