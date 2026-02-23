import { SessionRestore } from '@/components/auth'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { formatDateTimeInCentralTime } from '@/lib/utils'
import { AxiosError } from 'axios'
import { redirect } from 'next/navigation'

interface Props {
  searchParams?: Promise<{
    agent_id?: string
    agent_alias?: string
  }>
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

function LoadingMessage() {
  return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Starting your conversation...</div>
}

export default async function SurveyRecommendationsPage({ searchParams }: Props) {
  const params = (await searchParams) ?? {}
  const alias = params.agent_alias || null
  const id = params.agent_id || null
  let conversationId: string

  try {
    const resolvedAgentId = id || (alias && (await AgentAPI.getAgentByAlias(alias)).id)
    if (!resolvedAgentId) {
      throw new Error('Agent not found')
    }
    const ctDateTime = formatDateTimeInCentralTime()
    const name = `Survey Recommendation Chat · ${ctDateTime}`

    const conversation = await ConversationAPI.createConversation({
      name,
      agent_id: resolvedAgentId,
    })
    conversationId = conversation.id
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      return (
        <>
          <LoadingMessage />
          <SessionRestore />
        </>
      )
    }

    return <RetryButton message={error instanceof Error ? error.message : 'Failed to start conversation'} />
  }

  redirect(`/c/${conversationId}`)
}
