'use client'

import { PanelSectionLoading } from '@/components/admin/agents/settings/panel-section-loading'
import { Card } from '@/components/ui'
import { Switch } from '@/components/ui/catalyst/switch'
import { AIModelsAPI } from '@/lib/api/ai-models.api'
import { PublicAgentSettingsAPI } from '@/lib/api/public-agent-settings.api'
import { Button, Heading, Text } from '@/ui-kit'
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import ModelSelect from './ModelSelect'
import ParamRow from './ParamRow'
import type { AIModel, AIModelConfig, AIProvider, ProviderParamDefinition } from './types'

interface ModelSettingsProps {
  agentId?: string
  aiModelConfig: AIModelConfig
  className?: string
  showActions?: boolean
  showParams?: boolean
  readOnly?: boolean
  /** Use guest `/public/*` read endpoints (no login). */
  usePublicApi?: boolean
}

interface ParamState {
  active: boolean
  value: any
}

export type ModelSettingsHandle = {
  save: () => Promise<boolean>
  reset: () => void
}

const ModelSettings = forwardRef<ModelSettingsHandle, ModelSettingsProps>(function ModelSettings(
  {
    agentId,
    aiModelConfig: aiModelConfigInitial,
    className,
    showActions = true,
    showParams: showParamsInitial = true,
    readOnly = false,
    usePublicApi = false,
  }: ModelSettingsProps,
  ref
) {
  const isAgentContext = Boolean(agentId)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [models, setModels] = useState<AIModel[]>([])
  const [providers, setProviders] = useState<AIProvider[]>([])

  const [aiModelConfig, setAiModelConfig] = useState<AIModelConfig>(aiModelConfigInitial)
  const [selectedModelId, setSelectedModelId] = useState<number>()
  const [paramsState, setParamsState] = useState<Record<string, ParamState>>({})
  const [saving, setSaving] = useState(false)
  const [showParams, setShowParams] = useState(showParamsInitial)
  const [usePlatformDefault, setUsePlatformDefault] = useState<boolean>(false)
  const platformDefaultModelConfigRef = useRef<AIModelConfig>(aiModelConfigInitial)

  const selectPlatformDefaultModelConfig = useCallback(() => {
    setUsePlatformDefault(true)
    setAiModelConfig({
      ...platformDefaultModelConfigRef.current,
      agent_id: null,
      id: undefined,
    })
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        setError(null)

        const modelsApi = usePublicApi ? PublicAgentSettingsAPI : AIModelsAPI
        const [aiModelCfg, modelList, providerList, platformDefaultModelConfig] =
          await Promise.all([
            agentId
              ? modelsApi.getModelConfig(agentId)
              : Promise.resolve(aiModelConfigInitial),
            modelsApi.getModels(),
            modelsApi.getProviders(),
            modelsApi.getPlatformDefaultModelConfig(),
          ])
        platformDefaultModelConfigRef.current = platformDefaultModelConfig
        setModels((modelList || []).filter((m) => m.is_active && m.is_enabled))
        setProviders(providerList)

        const usePlatformDefault = isAgentContext && !aiModelCfg.agent_id
        if (usePlatformDefault) {
          selectPlatformDefaultModelConfig()
        } else {
          setAiModelConfig(aiModelCfg)
        }
      } catch (e: any) {
        setError(e?.message || 'Failed to load model settings')
      } finally {
        setLoading(false)
      }
    })()
  }, [agentId, usePublicApi])

  useEffect(() => {
    if (!aiModelConfig) return
    setSelectedModelId(aiModelConfig.ai_model_id)
    const initialParams: Record<string, ParamState> = {}
    const entries = Object.entries(aiModelConfig.parameters || {})
    for (const [key, val] of entries) {
      initialParams[key] = { active: true, value: val }
    }
    setParamsState(initialParams)
  }, [aiModelConfig])

  const selectedModel = useMemo(() => models.find((m) => m.id === selectedModelId), [models, selectedModelId])
  const provider = useMemo(
    () => providers.find((p) => p.id === (selectedModel?.ai_provider_id || -1)),
    [providers, selectedModel?.ai_provider_id]
  )

  const effectiveProviderParams = useMemo(() => {
    if (!provider) return {} as Record<string, ProviderParamDefinition>
    const overrides = selectedModel?.override_parameters || {}
    const next: Record<string, ProviderParamDefinition> = { ...provider.parameters }
    for (const [key, override] of Object.entries(overrides)) {
      if (next[key]) {
        next[key] = { ...next[key], ...override }
      } else if (override?.type) {
        next[key] = override as ProviderParamDefinition
      }
    }
    return next
  }, [provider, selectedModel?.override_parameters])

  const isParamDependencyMet = useCallback(
    (param: string) => {
      const def = effectiveProviderParams[param]
      if (!def?.depends_on?.length) return true
      return def.depends_on.every((dep) => {
        const depState = paramsState[dep]
        if (!depState?.active) return false
        const depDef = effectiveProviderParams[dep]
        const value = depState?.value ?? depDef?.default
        return Boolean(value)
      })
    },
    [effectiveProviderParams, paramsState]
  )

  const visibleParams = useMemo(() => {
    if (!selectedModel) return [] as string[]
    return (selectedModel.config_params || []).filter((p) => !!effectiveProviderParams[p] && isParamDependencyMet(p))
  }, [selectedModel, effectiveProviderParams, isParamDependencyMet])

  const readonlyParams = useMemo(() => {
    if (!selectedModel) return [] as string[]
    return (selectedModel.config_params || []).filter((param) => Boolean(effectiveProviderParams[param]?.readonly))
  }, [selectedModel, effectiveProviderParams])

  useEffect(() => {
    if (readonlyParams.length === 0) return
    setParamsState((prev) => {
      let hasChanges = false
      const next = { ...prev }
      for (const param of readonlyParams) {
        const def = effectiveProviderParams[param]
        if (!def) continue
        const current = next[param]
        const nextValue = current?.value ?? def.default
        const nextActive = true
        if (!current || current.active !== nextActive || current.value !== nextValue) {
          next[param] = { active: nextActive, value: nextValue }
          hasChanges = true
        }
      }
      return hasChanges ? next : prev
    })
  }, [readonlyParams, effectiveProviderParams])

  function setParamActive(param: string, active: boolean, seedDefault: any) {
    setParamsState((prev) => {
      const next = { ...prev }
      if (!next[param]) next[param] = { active: false, value: undefined }
      next[param] = {
        active,
        value: active ? (next[param].value ?? seedDefault) : next[param].value,
      }
      return next
    })
  }

  function setParamValue(param: string, value: any) {
    setParamsState((prev) => ({ ...prev, [param]: { ...(prev[param] || { active: true }), value } }))
  }

  function resetParamsForModel(modelId: number) {
    // Preserve overrides that are also present in the new model; drop others
    const nextModel = models.find((m) => m.id === modelId)
    if (!nextModel) return
    const allowed = new Set(nextModel.config_params || [])
    setParamsState((prev) => {
      const next: Record<string, ParamState> = {}
      for (const key of Object.keys(prev)) {
        if (allowed.has(key)) next[key] = prev[key]
      }
      return next
    })
  }

  async function handleSave(): Promise<boolean> {
    if (isAgentContext && usePlatformDefault) {
      try {
        setSaving(true)
        if (agentId) {
          await AIModelsAPI.deleteAgentModelConfigs(agentId)
        }
        selectPlatformDefaultModelConfig()
        setParamsState({})
        return true
      } catch (e: any) {
        setError(e?.message || 'Failed to set platform default')
        return false
      } finally {
        setSaving(false)
      }
    }

    if (!selectedModel) return false
    setSaving(true)
    setError(null)
    try {
      // Include active overrides and readonly parameters (when dependencies are met)
      const parameters: Record<string, any> = {}
      for (const [key, state] of Object.entries(paramsState)) {
        const def = effectiveProviderParams[key]
        if (!isParamDependencyMet(key)) continue
        if (state?.active || def?.readonly) {
          parameters[key] = state?.value ?? def?.default
        }
      }
      for (const key of Object.keys(effectiveProviderParams)) {
        const def = effectiveProviderParams[key]
        if (def?.readonly && !(key in parameters) && isParamDependencyMet(key)) {
          parameters[key] = def.default
        }
      }

      if (aiModelConfig?.id && !usePlatformDefault) {
        const updated = await AIModelsAPI.updateModelConfig(aiModelConfig.id, {
          name: selectedModel.model_name,
          ai_model_id: selectedModel.id,
          parameters,
          is_active: true,
        })
        setAiModelConfig(updated)
      } else {
        // Create; for platform default page we omit agent_id, for agent page we require it
        const payload: any = {
          name: selectedModel.model_name,
          ai_model_id: selectedModel.id,
          parameters,
          is_active: true,
        }
        if (isAgentContext) {
          if (!agentId) throw new Error('Missing agent id for agent model configuration')
          payload.agent_id = agentId
        }
        const created = await AIModelsAPI.createModelConfig(payload)
        setAiModelConfig(created)
      }
      return true
    } catch (e: any) {
      setError(e?.message || 'Failed to save')
      return false
    } finally {
      setSaving(false)
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      save: handleSave,
      reset: () => setParamsState({}),
    }),
    [handleSave]
  )

  if (loading) {
    return (
      <Card className="p-6">
        <PanelSectionLoading message="Loading model settings…" />
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-6">
        <Text className="text-red-600 dark:text-red-400">{error}</Text>
      </Card>
    )
  }

  return (
    <Card className={clsx('p-6', className)}>
      {!isAgentContext ? (
        <Heading level={2} className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
          Platform Agent Model Settings
        </Heading>
      ) : (
        <Heading level={2} className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
          Agent Model Settings
        </Heading>
      )}
      <Text className="text-slate-500 dark:text-slate-400">Configure model and parameter overrides.</Text>

      <ModelSelect
        models={models}
        value={selectedModelId}
        onChange={(id) => {
          setUsePlatformDefault(false)
          setSelectedModelId(id)
          resetParamsForModel(id)
        }}
        onUsePlatformDefault={isAgentContext ? selectPlatformDefaultModelConfig : undefined}
        usePlatformDefault={usePlatformDefault}
        disabled={readOnly}
      />
      {usePlatformDefault && selectedModel && (
        <div className="mt-3 text-sm text-indigo-700 dark:text-indigo-300">
          Using platform default :{' '}
          <b>
            {platformDefaultModelConfigRef.current.provider_name
              ? `[${platformDefaultModelConfigRef.current.provider_name}] · `
              : ''}
          </b>
          <b>{platformDefaultModelConfigRef.current.name}</b>
        </div>
      )}
      {selectedModel && !usePlatformDefault && (
        <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">{selectedModel.description}</div>
      )}
      {!usePlatformDefault && provider && visibleParams.length > 0 && (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setShowParams((prev: boolean) => !prev)}
            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none dark:text-indigo-400 dark:hover:text-indigo-300"
            aria-expanded={showParams}
            aria-controls="model-params-section"
          >
            {showParams ? (
              <>
                <span>Hide parameters</span>
                <ChevronUpIcon className="h-4 w-4" />
              </>
            ) : (
              <>
                <span>Show parameters</span>
                <ChevronDownIcon className="h-4 w-4" />
              </>
            )}
          </button>

          {showParams && (
            <div id="model-params-section" className="mt-4 space-y-4 transition-all duration-200">
              {visibleParams.map((param) => {
                const def = effectiveProviderParams[param]
                const state = paramsState[param]
                return (
                  <ParamRow
                    key={param}
                    name={param}
                    definition={def}
                    active={Boolean(state?.active)}
                    value={state?.value}
                    defaultValue={def.default as any}
                    onToggleActive={(active, seed) => setParamActive(param, active, seed)}
                    onChangeValue={(val) => setParamValue(param, val)}
                    disabled={readOnly}
                  />
                )
              })}
            </div>
          )}
        </div>
      )}
      {showActions && (
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button outline onClick={() => setParamsState({})} disabled={saving}>
            Reset
          </Button>
          <Button onClick={handleSave} disabled={saving || !selectedModel}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      )}
    </Card>
  )
})

export default ModelSettings
