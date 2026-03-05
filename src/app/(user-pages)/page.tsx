'use client'

import type { ComponentType } from 'react'
import type { SiteId } from '@/config/sites/types'
import { siteId } from '@/config/sites'
import { LandingBttb, LandingRallysite } from '@/components/landing'

const LANDING_PAGE: Record<SiteId, ComponentType> = {
	bttb: LandingBttb,
	rallysite: LandingRallysite,
	local: LandingRallysite,
}

export default function Home() {
	const Landing = LANDING_PAGE[siteId]
	return <Landing />
}
