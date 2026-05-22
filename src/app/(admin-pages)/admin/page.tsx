import { Card } from '@/components/ui'
import { AuthAPI } from '@/lib/api/auth.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { Heading, Text } from '@/ui-kit'
import Link from 'next/link'

export default async function AdminDashboard() {
  const authState = await AuthAPI.getAuthState()
  const showSuperAdminSections = hasMinRole(authState.user?.role, 'super-admin')

  return (
    <div className="space-y-8">
      <div className="py-8 text-center">
        <Heading level={1} className="mb-4 text-3xl font-bold text-slate-900 dark:text-slate-100">
          Admin Dashboard
        </Heading>
        <Text className="text-lg text-slate-500 dark:text-slate-400">Manage agents and system settings</Text>
      </div>

      <div className="grid gap-6 px-6 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/agents" className="block">
          <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                  />
                </svg>
              </div>
              <div>
                <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                  Agents Management
                </Heading>
                <Text className="text-sm text-slate-500 dark:text-slate-400">Manage agents and their settings</Text>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/admin/workouts" className="block">
          <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div>
                <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                  Content Management
                </Heading>
                <Text className="text-sm text-slate-500 dark:text-slate-400">
                  Manage spiritual content and resources
                </Text>
              </div>
            </div>
          </Card>
        </Link>

        <Link href="/admin/integrations" className="block">
          <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                <svg
                  className="h-6 w-6 text-indigo-600 dark:text-indigo-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V4a1 1 0 011-1h3a1 1 0 001-1V4z"
                  />
                </svg>
              </div>
              <div>
                <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                  Integrations Management
                </Heading>
                <Text className="text-sm text-slate-500 dark:text-slate-400">
                  Configure Survey Monkey and other integrations
                </Text>
              </div>
            </div>
          </Card>
        </Link>

        {showSuperAdminSections && (
          <>
            <Link href="/admin/emails" className="block">
              <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-900/30">
                    <svg
                      className="h-6 w-6 text-rose-600 dark:text-rose-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12.79V8a2 2 0 00-2-2h-4.79a2 2 0 01-1.41-.59l-1.42-1.42A2 2 0 009.97 3H5a2 2 0 00-2 2v14a2 2 0 002 2h7.5"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 19h6m-3-3v6"
                      />
                    </svg>
                  </div>
                  <div>
                    <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                      Emails Management
                    </Heading>
                    <Text className="text-sm text-slate-500 dark:text-slate-400">
                      Build, preview, and send email campaigns
                    </Text>
                  </div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/agent-vibes" className="block">
              <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/30">
                    <svg
                      className="h-6 w-6 text-violet-600 dark:text-violet-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                      />
                    </svg>
                  </div>
                  <div>
                    <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                      Agent vibes
                    </Heading>
                    <Text className="text-sm text-slate-500 dark:text-slate-400">
                      Reusable style prompts for agents
                    </Text>
                  </div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/site-config" className="block">
              <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                    <svg
                      className="h-6 w-6 text-amber-600 dark:text-amber-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                      Site configuration
                    </Heading>
                    <Text className="text-sm text-slate-500 dark:text-slate-400">View current site configuration</Text>
                  </div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/reports" className="block">
              <Card className="cursor-pointer p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <svg
                      className="h-6 w-6 text-purple-600 dark:text-purple-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <Heading level={3} className="font-semibold text-slate-900 dark:text-slate-100">
                      Reports & Analytics
                    </Heading>
                    <Text className="text-sm text-slate-500 dark:text-slate-400">
                      View usage statistics and insights
                    </Text>
                  </div>
                </div>
              </Card>
            </Link>
          </>
        )}
      </div>

      <div className="text-center">
        <Text className="text-slate-500 dark:text-slate-400">Admin functionality is currently under development.</Text>
      </div>
    </div>
  )
}
