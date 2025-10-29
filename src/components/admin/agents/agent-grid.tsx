import { Agent } from '@/components/chat/types'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

interface Props {
  agents: Agent[]
}

export default function AgentGrid({ agents }: Props) {
  if (!agents?.length) {
    return <div className="py-8 text-center text-slate-500">No agents found</div>
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {agents.map((agent) => (
        <Link
          key={agent.id}
          href={`/agents/${agent.id}/convos`}
          className="group relative block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="absolute top-4 right-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <h3 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">{agent.name}</h3>
          <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
            {agent.description || 'No description provided.'}
          </p>
        </Link>
      ))}
    </div>
  )
}
