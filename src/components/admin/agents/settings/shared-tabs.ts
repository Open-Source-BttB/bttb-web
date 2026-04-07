import {
  ChartBarIcon,
  ChatBubbleBottomCenterTextIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  SparklesIcon,
  SpeakerWaveIcon,
} from '@heroicons/react/16/solid'
import { ComponentType } from 'react'

/**
 * Canonical list of agent settings sections (ids, labels, icons).
 * UIs (modal, right panel, etc.) filter `SETTINGS_TAB_OPTIONS` and render panels by id.
 */
export type SettingsTabId =
  | 'intro'
  | 'personality'
  | 'general'
  | 'ai-model'
  | 'voice-vibe'
  | 'survey-monkey'

export interface SettingsTabOption {
  id: SettingsTabId
  label: string
  icon: ComponentType<{
    className?: string
    'data-slot'?: string
    'aria-hidden'?: boolean
  }>
}

export const SETTINGS_TAB_OPTIONS: SettingsTabOption[] = [
  { id: 'intro', label: 'Intro', icon: ChatBubbleBottomCenterTextIcon },
  { id: 'personality', label: 'Personality', icon: SparklesIcon },
  { id: 'general', label: 'General', icon: Cog6ToothIcon },
  { id: 'ai-model', label: 'AI Model', icon: CpuChipIcon },
  { id: 'voice-vibe', label: 'Voice & vibe', icon: SpeakerWaveIcon },
  { id: 'survey-monkey', label: 'Survey Monkey', icon: ChartBarIcon },
]
