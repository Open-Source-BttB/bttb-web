import ModelSettings from '@/components/ai/ModelSettings'

export default function AgentSettingsPage({ params }: { params: { agentId: string } }) {
  const { agentId } = params
  return (
    <div className="mx-auto max-w-4xl p-2 md:p-4 lg:p-6">
      <ModelSettings agentId={agentId} />
    </div>
  )
}
