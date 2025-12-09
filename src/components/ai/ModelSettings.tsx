'use client'

import { Card } from '@/components/ui'
import { Switch } from '@/components/ui/catalyst/switch'
import { AIModelsAPI } from '@/lib/api/ai-models.api'
import { Button, Heading, Text } from '@/ui-kit'
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import ModelSelect from './ModelSelect'
import ParamRow from './ParamRow'
import type { AIModel, AIModelConfig, AIProvider } from './types'

interface ModelSettingsProps {
  agentId?: string
  aiModelConfig: AIModelConfig
  className?: string
  showActions?: boolean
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
  { agentId, aiModelConfig: aiModelConfigInitial, className, showActions = true }: ModelSettingsProps,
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
  const [showParams, setShowParams] = useState(false)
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

        const [aiModelCfg, modelList, providerList, platformDefaultModelConfig] = await Promise.all([
          agentId ? AIModelsAPI.getModelConfig(agentId) : Promise.resolve(aiModelConfigInitial),
          AIModelsAPI.getModels(),
          AIModelsAPI.getProviders(),
          AIModelsAPI.getPlatformDefaultModelConfig(),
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
  }, [])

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

  const visibleParams = useMemo(() => {
    if (!selectedModel || !provider) return [] as string[]
    return (selectedModel.config_params || []).filter((p) => !!provider.parameters[p])
  }, [selectedModel, provider])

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
      // Only include active overrides
      const parameters: Record<string, any> = {}
      for (const [key, state] of Object.entries(paramsState)) {
        if (state?.active) parameters[key] = state.value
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
        <Text className="text-slate-500 dark:text-slate-400">Loading model settings…</Text>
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
                const def = provider.parameters[param]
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
