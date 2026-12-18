import { describe, expect, test } from '@jest/globals'
import { modelTurnCases, savedParameters, turnRejection, type LiveModel, type LiveProvider } from '../live-models'

const openai: LiveProvider = {
  id: 1,
  provider_name: 'openai',
  parameters: {
    temperature: { default: 1 },
    max_output_tokens: { default: 1000 },
    reasoning_effort: {
      default: 'medium',
      options: ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
    },
    web_search: { default: false },
  },
}

const sol: LiveModel = {
  id: 10,
  model_id: 'gpt-6.2-sol',
  model_name: 'GPT-6.2 Sol',
  ai_provider_id: 1,
  config_params: ['reasoning_effort', 'max_output_tokens', 'web_search'],
  override_parameters: {
    reasoning_effort: {
      default: 'medium',
      options: ['low', 'medium', 'high', 'xhigh', 'max'],
    },
  },
  is_active: true,
  is_enabled: true,
}

const luna: LiveModel = {
  id: 11,
  model_id: 'gpt-6-luna',
  model_name: 'GPT-6 Luna',
  ai_provider_id: 1,
  config_params: ['temperature', 'reasoning_effort', 'max_output_tokens', 'web_search'],
  override_parameters: {
    reasoning_effort: {
      default: 'none',
      options: ['none', 'low', 'medium', 'high', 'xhigh', 'max'],
    },
  },
  is_active: true,
  is_enabled: true,
}

describe('live model cases', () => {
  test('sol varies effort and omits temperature', () => {
    const cases = modelTurnCases(sol, openai, { full: true })
    const efforts = cases.filter((item) => item.label.startsWith('reasoning_effort='))
    expect(efforts.map((item) => item.parameters.reasoning_effort)).toEqual(['low', 'medium', 'high', 'xhigh', 'max'])
    for (const item of efforts) {
      expect(item.parameters.temperature).toBeUndefined()
      expect(item.parameters.max_output_tokens).toBe(1000)
      expect(item.parameters.web_search).toBe(false)
    }
    const search = cases.find((item) => item.label === 'web_search=true')
    expect(search?.parameters.web_search).toBe(true)
    expect(search?.parameters.reasoning_effort).toBe('medium')
  })

  test('luna keeps temperature on every effort', () => {
    const cases = modelTurnCases(luna, openai, { full: true })
    const high = cases.find((item) => item.label === 'reasoning_effort=high')
    expect(high?.parameters.temperature).toBe(1)
    expect(savedParameters(luna, openai).reasoning_effort).toBe('none')
  })

  test('the default run is one saved-settings turn', () => {
    const cases = modelTurnCases(sol, openai)
    expect(cases).toEqual([
      {
        label: 'defaults',
        parameters: {
          reasoning_effort: 'medium',
          max_output_tokens: 1000,
          web_search: false,
        },
      },
    ])
  })

  test('a cutoff is accepted and an invalid setting is not', () => {
    expect(turnRejection('', 'The response was cut off before it could finish.')).toBeNull()
    expect(turnRejection('ok', null)).toBeNull()
    expect(turnRejection('', null)).toBe('empty response')
    expect(turnRejection('', 'The request settings were invalid. Please adjust your settings and try again.')).toBe(
      'The request settings were invalid. Please adjust your settings and try again.'
    )
  })
})
