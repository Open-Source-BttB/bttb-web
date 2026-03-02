import { redirect } from 'next/navigation'

interface Props {
  params: {
    agentId: string
  }
}

export default function AdminAgentPersonalityPage({ params }: Props) {
  redirect(`/agents/${params.agentId}`)
}
