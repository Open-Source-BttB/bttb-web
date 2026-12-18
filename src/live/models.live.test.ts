import { describe, expect, test } from '@jest/globals'
import {
  modelTurnCases,
  turnRejection,
  type LiveModel,
  type LiveProvider,
  type ModelTurnCase,
} from '../lib/live-models'

const apiUrl = (process.env.LIVE_API_URL || 'http://localhost:8001').replace(/\/$/, '')
const testEmail = process.env.LIVE_TEST_EMAIL?.trim() || ''
const fullRun = process.env.LIVE_FULL === '1'
const turnTimeoutMs = fullRun ? 3 * 60 * 1000 : 45 * 1000
const prompt = 'Reply with exactly the word ok. Do not call any tools.'

const suite = testEmail ? describe : describe.skip

suite('web live model turns', () => {
  const jar = new Map<string, string>()
  let agentId = ''

  beforeAll(async () => {
    await login(jar)
    await deleteStaleTestAgents(jar)
    agentId = await createAgent(jar)
  })

  afterAll(async () => {
    if (!agentId) return
    await api(jar, `/agents/${agentId}`, { method: 'DELETE' })
  })

  test('each stored model accepts the settings the web saves', async () => {
    const [models, providers] = await Promise.all([
      api<LiveModel[]>(jar, '/ai/models'),
      api<LiveProvider[]>(jar, '/ai/providers'),
    ])
    const active = models.filter((model) => model.is_active && model.is_enabled)
    expect(active.length).toBeGreaterThan(0)

    const failures: string[] = []
    const skipped: string[] = []
    let attempts = 0
    let configId = 0
    for (const model of active) {
      const provider = providers.find((item) => item.id === model.ai_provider_id)
      for (const turnCase of modelTurnCases(model, provider, { full: fullRun })) {
        if (!fullRun && turnCase.parameters.max_output_tokens != null) {
          turnCase.parameters.max_output_tokens = 128
        }
        const name = `${model.model_id} ${turnCase.label}`
        attempts += 1
        try {
          configId = await runTurn(jar, agentId, model, turnCase, configId)
          console.log(`ok ${name}`)
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          if (isDailyQuota(message)) {
            skipped.push(`${name}: ${message}`)
            console.warn(`skip ${name}: ${message}`)
            continue
          }
          failures.push(`${name}: ${message}`)
          console.error(`fail ${name}: ${message}`)
        }
      }
    }

    if (skipped.length > 0) {
      console.warn(`skipped ${skipped.length} case(s) because the provider quota is exhausted`)
    }
    if (failures.length === 0 && attempts > 0 && skipped.length === attempts) {
      throw new Error(`every model was skipped:\n${skipped.join('\n')}`)
    }
    expect(failures).toEqual([])
  })
})

function isDailyQuota(message: string): boolean {
  const lower = message.toLowerCase()
  return lower.includes('daily quota') || lower.includes('per day')
}

async function runTurn(
  jar: Map<string, string>,
  agentId: string,
  model: LiveModel,
  turnCase: ModelTurnCase,
  configId: number
): Promise<number> {
  const payload = {
    ai_model_id: model.id,
    name: model.model_name,
    parameters: turnCase.parameters,
    is_active: true,
  }
  if (!configId) {
    const created = await api<{ id: number }>(jar, '/ai/model-configs', {
      method: 'POST',
      body: JSON.stringify({ ...payload, agent_id: agentId }),
    })
    configId = created.id
  } else {
    await api(jar, `/ai/model-configs/${configId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  }

  let lastRejection = ''
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const conversation = await api<{ id: string }>(jar, '/conversations', {
        method: 'POST',
        body: JSON.stringify({
          name: `${model.model_id} ${turnCase.label}`,
          agent_id: agentId,
        }),
      })
      const outcome = await streamTurn(jar, conversation.id)
      const rejection = turnRejection(outcome.text, outcome.error)
      if (!rejection) return configId
      lastRejection = rejection
    } catch (error) {
      lastRejection = error instanceof Error ? error.message : String(error)
    }
    if (!isRetryable(lastRejection) || attempt === 2) {
      throw new Error(lastRejection)
    }
    await new Promise((resolve) => setTimeout(resolve, 5_000))
  }
  throw new Error(lastRejection)
}

function isRetryable(message: string): boolean {
  const lower = message.toLowerCase()
  if (isDailyQuota(message)) return false
  return (
    lower.includes('rate-limited') ||
    lower.includes('temporarily unavailable') ||
    lower.includes('unexpected end of json input') ||
    lower.includes('timeout') ||
    lower.includes('aborted')
  )
}

async function streamTurn(
  jar: Map<string, string>,
  conversationId: string
): Promise<{ text: string; error: string | null }> {
  const response = await fetch(`${apiUrl}/conversations/${conversationId}/turn-response`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie: cookieHeader(jar),
    },
    body: JSON.stringify({ text: prompt }),
    signal: AbortSignal.timeout(turnTimeoutMs),
  })
  storeCookies(response, jar)
  if (!response.ok) {
    throw new Error(await errorText(response))
  }
  if (!response.body) {
    throw new Error('turn response had no body')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let text = ''
  let error: string | null = null

  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    buffer += decoder.decode(chunk.value, { stream: true })
    const parsed = takeSseEvents(buffer)
    buffer = parsed.rest
    for (const event of parsed.events) {
      if (event.event === 'response.output_text.delta' && typeof event.data?.delta === 'string') {
        text += event.data.delta
      }
      if (event.event === 'error') {
        error = eventMessage(event.data)
      }
    }
  }

  return { text, error }
}

function takeSseEvents(buffer: string): {
  events: { event?: string; data?: { delta?: string; message?: string; error?: string } }[]
  rest: string
} {
  const events = []
  const parts = buffer.split('\n\n')
  const rest = parts.pop() || ''
  for (const part of parts) {
    for (const line of part.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data: ')) continue
      const raw = trimmed.slice(6).trim()
      if (!raw || raw === '[DONE]') continue
      try {
        events.push(JSON.parse(raw))
      } catch {
        // Ignore a non-JSON keepalive.
      }
    }
  }
  return { events, rest }
}

function eventMessage(data: { message?: string; error?: string } | undefined): string {
  if (!data) return 'unknown stream error'
  if (typeof data.message === 'string' && data.message) return data.message
  if (typeof data.error === 'string' && data.error) return data.error
  return 'unknown stream error'
}

async function login(jar: Map<string, string>): Promise<void> {
  const requested = await api<{ hash?: string }>(jar, '/auth/request-magic-link', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail, return_hash: true }),
  })
  if (!requested.hash) {
    throw new Error('magic link did not return a hash')
  }
  const response = await fetch(`${apiUrl}/auth/magic-link?hash=${encodeURIComponent(requested.hash)}`, {
    redirect: 'manual',
    signal: AbortSignal.timeout(30_000),
  })
  storeCookies(response, jar)
  if (jar.size === 0) {
    throw new Error(`magic link did not set a session (${response.status})`)
  }
}

async function deleteStaleTestAgents(jar: Map<string, string>): Promise<void> {
  const agents = await api<Array<{ id: string; name: string }>>(jar, '/agents')
  for (const agent of agents) {
    if (!agent.name?.startsWith('live-model-test-')) continue
    await api(jar, `/agents/${agent.id}`, { method: 'DELETE' })
  }
}

async function createAgent(jar: Map<string, string>): Promise<string> {
  const agent = await api<{ id: string }>(jar, '/agents', {
    method: 'POST',
    body: JSON.stringify({
      name: `live-model-test-${Date.now()}`,
      personality: 'Answer in one short sentence. Do not call tools.',
    }),
  })
  if (!agent.id) throw new Error('agent create did not return an id')
  return agent.id
}

async function api<T>(jar: Map<string, string>, path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }
  const cookie = cookieHeader(jar)
  if (cookie) headers.set('cookie', cookie)

  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers,
    signal: init.signal || AbortSignal.timeout(30_000),
  })
  storeCookies(response, jar)
  if (!response.ok && response.status !== 204) {
    throw new Error(`${init.method || 'GET'} ${path} failed: ${await errorText(response)}`)
  }
  if (response.status === 204) return undefined as T
  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}

async function errorText(response: Response): Promise<string> {
  const text = await response.text()
  try {
    const body = JSON.parse(text) as { message?: string; error?: string }
    return body.message || body.error || `${response.status}`
  } catch {
    return text || `${response.status}`
  }
}

function storeCookies(response: Response, jar: Map<string, string>): void {
  const listed = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : []
  for (const raw of listed) {
    const pair = raw.split(';')[0]
    const eq = pair.indexOf('=')
    if (eq <= 0) continue
    jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim())
  }
}

function cookieHeader(jar: Map<string, string>): string {
  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join('; ')
}
