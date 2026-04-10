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

import { site } from '@/config/sites'
import type { HeaderMenuIconKey } from '@/config/sites/types'
import { logoSources } from '@/config/sites/logos'
import { canAccessStockAgents, normalizeRole } from '@/lib/utils/access-control'
import {
  ArrowRightEndOnRectangleIcon,
  Bars3Icon,
  ChatBubbleBottomCenterTextIcon,
  ChevronRightIcon,
  CodeBracketIcon,
  EnvelopeIcon,
  Cog6ToothIcon,
  CogIcon,
  CursorArrowRaysIcon,
  LightBulbIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  UsersIcon,
} from '@heroicons/react/16/solid'
import type { ComponentType, SVGProps } from 'react'
import clsx from 'clsx'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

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

const HEADER_MENU_ICONS: Record<HeaderMenuIconKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  chevronRight: ChevronRightIcon,
  users: UsersIcon,
  cursorArrowRays: CursorArrowRaysIcon,
  cog: CogIcon,
  cog6Tooth: Cog6ToothIcon,
  arrowRightEndOnRectangle: ArrowRightEndOnRectangleIcon,
  shieldCheck: ShieldCheckIcon,
  lightBulb: LightBulbIcon,
  chatBubbleBottomCenterText: ChatBubbleBottomCenterTextIcon,
  envelope: EnvelopeIcon,
}

export function Header() {
  const { user, hasMinRole, setUser } = useAuth()
  const { resolvedTheme } = useTheme()

  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const logoSource = mounted && resolvedTheme === 'dark' ? logoSources.light : logoSources.dark

  const menuItems = useMemo(() => {
    const role = normalizeRole(user?.role)
    const items: Array<
      | { type: 'divider' }
      | { type: 'link'; label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>>; onClick?: () => void }
    > = []
    for (const entry of site.headerMenu.items) {
      if (entry.type === 'divider') {
        items.push({ type: 'divider' })
        continue
      }
      if (entry.type === 'sign-out') {
        const Icon = HEADER_MENU_ICONS[entry.icon]
        items.push({
          type: 'link',
          label: entry.label,
          href: '#',
          icon: Icon,
          onClick: async () => {
            await AuthAPI.logout()
            setUser(null)
          },
        })
        continue
      }
      if (entry.feature === 'stock-agents' && !canAccessStockAgents(role)) continue
      if (entry.requiredRole && !hasMinRole(entry.requiredRole)) continue
      const Icon = HEADER_MENU_ICONS[entry.icon]
      items.push({ type: 'link', label: entry.label, href: entry.href, icon: Icon })
    }
    return items
  }, [user?.role, setUser, hasMinRole])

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
            src={logoSource}
            alt={site.logoAlt}
            width={logoSource.width}
            height={logoSource.height}
            className="h-8 w-auto"
            priority
          />
        </Link>
      </div>

      <div className="relative flex basis-0 items-center justify-end gap-2 sm:gap-3 md:grow">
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
            <Link href="/my-profile" className="relative">
              <Avatar
                initials={initials}
                // src={avatarImage.src}
                alt={user?.first_name || 'User'}
                className="size-8"
              />
              {(user.role === 'admin' || user.role === 'super-admin' || user.role === 'developer') && (
                <RoleBadge role={user.role} />
              )}
            </Link>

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
                  if (item.type === 'divider') {
                    return <DropdownDivider key={`divider-${index}`} />
                  }
                  const Icon = item.icon
                  return (
                    <DropdownItem href={item.href} onClick={item.onClick} key={item.label}>
                      <Icon />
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
