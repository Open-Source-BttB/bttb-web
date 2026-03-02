import { redirect } from 'next/navigation'

interface Props {
  params: {
    agentId: string
  }
}

export default function AdminAgentConvosPage({ params }: Props) {
  redirect(`/agents/${params.agentId}`)
}
