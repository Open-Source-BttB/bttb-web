'use client'
import { useAuth } from '@/hooks'
import { AuthAPI } from '@/lib/api/auth.api'
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  Avatar,
  Button,
  Dropdown,
  DropdownButton,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
  DropdownLabel,
  DropdownMenu,
  NavbarItem,
} from '@/ui-kit'

import logoIcon from '@/app/logo_icon.png'
import {
  ArrowRightEndOnRectangleIcon,
  Bars3Icon,
  ChatBubbleBottomCenterTextIcon,
  CodeBracketIcon,
  Cog6ToothIcon,
  CogIcon,
  LightBulbIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  UsersIcon,
} from '@heroicons/react/16/solid'
import clsx from 'clsx'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

function SunDimIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 12.25A4.25 4.25 0 0 1 12.25 8v0a4.25 4.25 0 0 1 4.25 4.25v0a4.25 4.25 0 0 1-4.25 4.25v0A4.25 4.25 0 0 1 8 12.25v0Z" />
      <path
        d="M12.25 3v1.5M21.5 12.25H20M18.791 18.791l-1.06-1.06M18.791 5.709l-1.06 1.06M12.25 20v1.5M4.5 12.25H3M6.77 6.77 5.709 5.709M6.77 17.73l-1.061 1.061"
        fill="none"
      />
    </svg>
  )
}

function MoonIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M17.25 16.22a6.937 6.937 0 0 1-9.47-9.47 7.451 7.451 0 1 0 9.47 9.47ZM12.75 7C17 7 17 2.75 17 2.75S17 7 21.25 7C17 7 17 11.25 17 11.25S17 7 12.75 7Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ThemeToggle() {
  let { resolvedTheme, setTheme } = useTheme()
  let otherTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
  let [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${otherTheme} theme` : 'Toggle theme'}
      className="group rounded-full p-2"
      onClick={() => setTheme(otherTheme)}
    >
      <SunDimIcon className="h-6 w-6 fill-zinc-100 stroke-zinc-500 transition group-hover:fill-zinc-200 group-hover:stroke-zinc-700 dark:hidden [@media(prefers-color-scheme:dark)]:fill-teal-50 [@media(prefers-color-scheme:dark)]:stroke-teal-500 [@media(prefers-color-scheme:dark)]:group-hover:fill-teal-50 [@media(prefers-color-scheme:dark)]:group-hover:stroke-teal-600" />
      <MoonIcon className="hidden h-6 w-6 fill-zinc-700 stroke-zinc-500 transition not-[@media_(prefers-color-scheme:dark)]:fill-teal-400/10 not-[@media_(prefers-color-scheme:dark)]:stroke-teal-500 dark:block [@media(prefers-color-scheme:dark)]:group-hover:stroke-zinc-400" />
    </button>
  )
}

function RoleBadge({ role }: { role: 'admin' | 'super-admin' | 'developer' }) {
  const getRoleConfig = () => {
    switch (role) {
      case 'developer':
        return {
          icon: CodeBracketIcon,
          bgColor: 'bg-purple-500',
          textColor: 'text-white',
          label: 'Developer',
        }
      case 'super-admin':
        return {
          icon: ShieldCheckIcon,
          bgColor: 'bg-teal-500',
          textColor: 'text-white',
          label: 'Super Admin',
        }
      case 'admin':
        return {
          icon: ShieldExclamationIcon,
          bgColor: 'bg-indigo-500',
          textColor: 'text-white',
          label: 'Admin',
        }
      default:
        return null
    }
  }

  const config = getRoleConfig()
  if (!config) return null

  const Icon = config.icon

  return (
    <div
      className={clsx(
        'absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white dark:border-slate-900',
        config.bgColor
      )}
      title={config.label}
    >
      <Icon className={clsx('h-2 w-2', config.textColor)} />
    </div>
  )
}

export function Header() {
  const { user, hasMinRole, setUser } = useAuth()

  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const menuItems = [
    {
      label: 'My profile',
      href: '/my-profile',
      icon: UsersIcon,
    },
    {
      label: 'Survey',
      href: '/survey/review?alias=spiritual-checkup',
      icon: ShieldCheckIcon,
    },
    {
      label: 'Workout',
      href: '/workout',
      icon: LightBulbIcon,
    },
    {
      label: 'Your History',
      href: '/conversations?agent_alias=librarian',
      icon: ChatBubbleBottomCenterTextIcon,
    },
    ...(hasMinRole('admin')
      ? [
          {} as const,
          {
            label: 'Admin Settings',
            href: '/admin',
            icon: Cog6ToothIcon,
          },
        ]
      : []),
    ...(hasMinRole('super-admin')
      ? [
          {
            label: 'Platform Model Settings',
            href: '/platform-agent-model',
            icon: CogIcon,
          },
        ]
      : []),
    {},
    {
      label: 'Sign out',
      href: '#',
      onClick: async () => {
        await AuthAPI.logout()
        setUser(null)
      },
      icon: ArrowRightEndOnRectangleIcon,
    },
  ]

  const initials = useMemo(() => {
    const name = (user?.first_name?.[0] || '') + (user?.last_name?.[0] || '')
    return `${name || user?.email?.[0] + '@'}`
  }, [user])

  useEffect(() => {
    function onWindowScroll() {
      setIsScrolled(window.scrollY > 0)
    }
    function onContentScroll(e: CustomEvent<{ scrolled?: boolean }>) {
      const scrolled = e?.detail?.scrolled
      if (typeof scrolled === 'boolean') {
        setIsScrolled(scrolled)
      }
    }

    onWindowScroll()
    window.addEventListener('scroll', onWindowScroll, { passive: true })
    window.addEventListener('content-scroll', onContentScroll as unknown as EventListener)
    return () => {
      window.removeEventListener('scroll', onWindowScroll)
      window.removeEventListener('content-scroll', onContentScroll as unknown as EventListener)
    }
  }, [])

  return (
    <header
      className={clsx(
        'sticky top-0 z-50 flex flex-none flex-wrap items-center justify-between bg-white px-4 shadow-md shadow-zinc-900/5 transition duration-500 sm:px-6 lg:px-8 dark:shadow-none',
        'h-[60px] max-h-[60px] min-h-[60px]',
        isScrolled
          ? 'dark:bg-slate-900/95 dark:backdrop-blur-sm dark:[@supports(backdrop-filter:blur(0))]:bg-zinc-900/75'
          : 'dark:bg-transparent'
      )}
    >
      <div className="relative flex grow basis-0 items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Image
            src={logoIcon}
            alt="bttb.ai logo"
            width={(logoIcon as any).width}
            height={(logoIcon as any).height}
            className="h-8 w-auto"
            priority
          />
          {/* <Text className="text-xl font-bold text-gray-900">bttb.ai</Text> */}
        </Link>
      </div>

      <div className="relative flex basis-0 items-center justify-end gap-2 sm:gap-3 md:grow">
        <ThemeToggle />

        {!user && (
          <>
            <Button plain className="whitespace-nowrap" onClick={() => setIsOpen(true)}>
              Get Started
            </Button>

            {isOpen && (
              <Alert open={isOpen} onClose={setIsOpen}>
                <AlertTitle>Welcome!</AlertTitle>
                <AlertDescription>
                  To get started, simply close this window and enter your email on the main page. That's it, you'll be
                  all set to begin your experience!
                </AlertDescription>
                <AlertActions>
                  <Button onClick={() => setIsOpen(false)}>OK</Button>
                </AlertActions>
              </Alert>
            )}
          </>
        )}

        {user && (
          <>
            <div className="relative">
              <Avatar
                initials={initials}
                // src={avatarImage.src}
                alt={user?.first_name || 'User'}
                className="size-8"
              />
              {(user.role === 'admin' || user.role === 'super-admin' || user.role === 'developer') && (
                <RoleBadge role={user.role} />
              )}
            </div>

            <Dropdown>
              <DropdownButton as={NavbarItem}>
                <Bars3Icon />
              </DropdownButton>
              <DropdownMenu className="min-w-64" anchor="bottom end">
                <DropdownHeader>
                  <div className="pr-6">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">Signed in as {user.first_name}</div>
                    <div className="text-sm/7 font-semibold text-zinc-800 dark:text-white">{user.email}</div>
                  </div>
                </DropdownHeader>
                <DropdownDivider />

                {menuItems.map((item, index) => {
                  if (!item.label) {
                    return <DropdownDivider key={index} />
                  }
                  return (
                    <DropdownItem href={item.href} onClick={item.onClick} key={item.label}>
                      <item.icon />
                      <DropdownLabel>{item.label}</DropdownLabel>
                    </DropdownItem>
                  )
                })}
              </DropdownMenu>
            </Dropdown>
          </>
        )}
      </div>
    </header>
  )
}
