export interface LiveParamDef {
  default?: unknown
  options?: string[]
}

export interface LiveModel {
  id: number
  model_id: string
  model_name: string
  ai_provider_id: number
  provider_name?: string
  config_params: string[]
  override_parameters?: Record<string, LiveParamDef>
  is_active: boolean
  is_enabled: boolean
}

export interface LiveProvider {
  id: number
  provider_name: string
  parameters: Record<string, LiveParamDef>
}

export interface ModelTurnCase {
  label: string
  parameters: Record<string, unknown>
}

const VARY_KEYS = ['reasoning_effort', 'thinking_level'] as const

/**
 * Parameters the model settings screen would save: each config param at the
 * model override default, otherwise the provider default.
 */
export function savedParameters(model: LiveModel, provider: LiveProvider | undefined): Record<string, unknown> {
  const parameters: Record<string, unknown> = {}
  for (const key of model.config_params || []) {
    const override = model.override_parameters?.[key]
    const base = provider?.parameters?.[key]
    if (override && override.default !== undefined) {
      parameters[key] = override.default
    } else if (base && base.default !== undefined) {
      parameters[key] = base.default
    }
  }
  return parameters
}

function optionsFor(model: LiveModel, provider: LiveProvider | undefined, key: string, fallback: unknown): string[] {
  const override = model.override_parameters?.[key]?.options
  if (override && override.length > 0) return override
  const providerOptions = provider?.parameters?.[key]?.options
  if (providerOptions && providerOptions.length > 0) return providerOptions
  if (typeof fallback === 'string' && fallback) return [fallback]
  return []
}

export interface ModelTurnOptions {
  /** Every effort or thinking level, plus web search. The default run is one turn. */
  full?: boolean
}

/**
 * The fast run saves the settings-screen defaults and sends one turn.
 * The full run adds one turn per reasoning effort or thinking level, plus
 * web search when the model lists it. Luna temperature stays on every case.
 */
export function modelTurnCases(
  model: LiveModel,
  provider: LiveProvider | undefined,
  options: ModelTurnOptions = {}
): ModelTurnCase[] {
  const base = savedParameters(model, provider)
  if (!options.full) {
    return [{ label: 'defaults', parameters: base }]
  }
  const vary = VARY_KEYS.find((key) => (model.config_params || []).includes(key))
  const cases: ModelTurnCase[] = []

  if (vary) {
    const options = optionsFor(model, provider, vary, base[vary])
    for (const option of options) {
      cases.push({
        label: `${vary}=${option}`,
        parameters: { ...base, [vary]: option },
      })
    }
  }

  if (cases.length === 0) {
    cases.push({ label: 'defaults', parameters: base })
  }

  if ((model.config_params || []).includes('web_search')) {
    cases.push({
      label: 'web_search=true',
      parameters: { ...base, web_search: true },
    })
  }

  return cases
}

/**
 * Same acceptance rule as the Go live tests: a finished answer, or a cutoff
 * that means the API accepted the settings.
 */
export function turnRejection(text: string, errorMessage: string | null): string | null {
  if (errorMessage) {
    const lower = errorMessage.toLowerCase()
    if (lower.includes('cut off') || lower.includes('max output tokens')) {
      return null
    }
    return errorMessage
  }
  if (!text.trim()) return 'empty response'
  return null
}
