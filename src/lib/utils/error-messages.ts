/**
 * Error message utilities for authentication and other error scenarios
 */

export function getLoginErrorMessage(reason?: string | null): string | null {
  if (!reason) return null

  const errorMessages: Record<string, string> = {
    invalid_credentials: 'Invalid email or password',
    email_not_verified: 'Please verify your email address before signing in',
    too_many_attempts: 'Too many login attempts. Please try again later',
    account_disabled: 'Your account has been disabled. Please contact support',
    network_error: 'Network error. Please check your connection and try again',
    server_error: 'Server error. Please try again later',
  }

  return errorMessages[reason] || `Login error: ${reason}`
}

export function getEmailLinkBannerMessage(
  emailLink?: string | null,
): string | null {
  if (!emailLink) return null

  const messages: Record<string, string> = {
    unavailable: 'This link is no longer valid.',
  }

  return messages[emailLink] ?? null
}

export function getGenericErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  return 'An unexpected error occurred'
}

export function getAuthErrorMessage(error: unknown): string {
  const message = getGenericErrorMessage(error)

  // Map common auth errors to user-friendly messages
  if (message.includes('401')) {
    return 'Invalid credentials. Please check your email and password'
  }

  if (message.includes('403')) {
    return 'Access denied. You do not have permission to perform this action'
  }

  if (message.includes('404')) {
    return 'The requested resource was not found'
  }

  if (message.includes('429')) {
    return 'Too many requests. Please wait a moment and try again'
  }

  if (message.includes('500')) {
    return 'Server error. Please try again later'
  }

  return message
}
