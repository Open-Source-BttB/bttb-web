export const USER_PREFERENCE_KEYS = {
  emailUnsubscribedCategories: 'email_unsubscribed_categories',
  themePreference: 'theme_preference',
  agentRightPanelOpen: 'agent_right_panel_open',
  /** When true, backend persists reasoning with messages; history API may return `reasoning` per message. */
  reasoningPersistence: 'chat.persist_reasoning',
} as const
