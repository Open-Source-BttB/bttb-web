import { config } from '@/config/environment'
import { site } from '@/config/sites'

/**
 * Analytics utility functions for Google Analytics tracking
 */

declare global {
  interface Window {
    gtag: (...args: any[]) => void
    dataLayer: any[]
  }
}

/**
 * Track a custom event
 * @param eventName - The name of the event to track
 * @param parameters - Additional parameters for the event
 */
export function trackEvent(eventName: string, parameters: Record<string, any> = {}) {
  if (!config.features.analytics || !window.gtag) {
    if (config.features.debug) {
      console.log('[Analytics Debug] Event not sent (analytics disabled):', eventName, parameters)
    }
    return
  }

  window.gtag('event', eventName, {
    ...parameters,
    custom_parameter_1: site.name,
  })

  if (config.features.debug) {
    console.log('[Analytics] Event tracked:', eventName, parameters)
  }
}

/**
 * Track a page view (usually handled automatically by the GoogleAnalytics component)
 * @param pagePath - The path of the page
 * @param pageTitle - The title of the page
 */
export function trackPageView(pagePath: string, pageTitle?: string) {
  if (!config.features.analytics || !window.gtag) {
    if (config.features.debug) {
      console.log('[Analytics Debug] Page view not sent (analytics disabled):', pagePath, pageTitle)
    }
    return
  }

  window.gtag('config', config.analytics?.measurementId, {
    page_path: pagePath,
    page_title: pageTitle,
  })

  if (config.features.debug) {
    console.log('[Analytics] Page view tracked:', pagePath, pageTitle)
  }
}

/**
 * Track user interactions
 */
export const AnalyticsEvents = {
  // User actions
  BUTTON_CLICK: 'button_click',
  LINK_CLICK: 'link_click',
  FORM_SUBMIT: 'form_submit',

  // Content interactions
  VIDEO_START: 'video_start',
  VIDEO_COMPLETE: 'video_complete',
  WORKOUT_START: 'workout_start',
  WORKOUT_COMPLETE: 'workout_complete',

  // Chat interactions
  CHAT_MESSAGE_SENT: 'chat_message_sent',
  CHAT_SESSION_START: 'chat_session_start',

  // Authentication
  USER_LOGIN: 'user_login',
  USER_SIGNUP: 'user_signup',
  USER_LOGOUT: 'user_logout',

  // Error tracking
  ERROR_OCCURRED: 'error_occurred',
} as const

/**
 * Track a button click
 * @param buttonName - Name or identifier of the button
 * @param location - Where the button is located (optional)
 */
export function trackButtonClick(buttonName: string, location?: string) {
  trackEvent(AnalyticsEvents.BUTTON_CLICK, {
    button_name: buttonName,
    location: location || 'unknown',
  })
}

/**
 * Track a link click
 * @param linkText - Text of the link
 * @param linkUrl - URL the link points to
 */
export function trackLinkClick(linkText: string, linkUrl?: string) {
  trackEvent(AnalyticsEvents.LINK_CLICK, {
    link_text: linkText,
    link_url: linkUrl,
  })
}

/**
 * Track workout progress
 * @param workoutId - ID of the workout
 * @param event - Type of event (start, complete, etc.)
 * @param stepId - Optional step ID
 */
export function trackWorkoutProgress(workoutId: string, event: string, stepId?: string) {
  trackEvent(`workout_${event}`, {
    workout_id: workoutId,
    step_id: stepId,
  })
}

/**
 * Track video interactions
 * @param videoId - YouTube video ID
 * @param event - Type of event (start, complete, etc.)
 * @param progress - Progress percentage (for quarter markers)
 */
export function trackVideoInteraction(videoId: string, event: string, progress?: number) {
  trackEvent(`video_${event}`, {
    video_id: videoId,
    progress_percentage: progress,
  })
}

/**
 * Track errors
 * @param errorType - Type of error
 * @param errorMessage - Error message
 * @param context - Additional context
 */
export function trackError(errorType: string, errorMessage: string, context?: Record<string, any>) {
  trackEvent(AnalyticsEvents.ERROR_OCCURRED, {
    error_type: errorType,
    error_message: errorMessage,
    ...context,
  })
}
