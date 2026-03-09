import { Card } from '@/components/ui'
import { Heading, Text } from '@/ui-kit'
import Link from 'next/link'

const INTEGRATIONS: Array<{
  id: string
  name: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  color: string
}> = []

export default function IntegrationsListPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Heading level={1} className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
        Integrations
      </Heading>
      <Text className="mb-8 text-slate-500 dark:text-slate-400">Manage and configure external integrations.</Text>

      <ul className="space-y-4">
        {INTEGRATIONS.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.id}>
              <Link href={item.href} className="block">
                <Card className="flex cursor-pointer items-center gap-4 p-4 transition-shadow hover:shadow-md">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                    <Icon className="h-6 w-6" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Heading level={3} className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </Heading>
                    <Text className="text-sm text-slate-500 dark:text-slate-400">{item.description}</Text>
                  </div>
                  <span className="shrink-0 text-slate-400 dark:text-slate-500" aria-hidden>
                    →
                  </span>
                </Card>
              </Link>
            </li>
          )
        })}
      </ul>
      <Text className="mt-6 text-sm text-slate-500 dark:text-slate-400">More integrations will appear here.</Text>
    </div>
  )
}
