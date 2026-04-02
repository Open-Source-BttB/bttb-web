import {
  ChartBarIcon,
  ChatBubbleBottomCenterTextIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  SpeakerWaveIcon,
} from '@heroicons/react/16/solid'
import { ComponentType } from 'react'

export type SettingsTabId =
  | 'general'
  | 'intro'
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
  { id: 'general', label: 'General', icon: Cog6ToothIcon },
  { id: 'intro', label: 'Intro', icon: ChatBubbleBottomCenterTextIcon },
  { id: 'ai-model', label: 'AI Model', icon: CpuChipIcon },
  { id: 'voice-vibe', label: 'Voice & vibe', icon: SpeakerWaveIcon },
  { id: 'survey-monkey', label: 'Survey Monkey', icon: ChartBarIcon },
]
