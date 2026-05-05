export interface EmailMacro {
  id: string
  label: string
  token: string
  description: string
}

/**
 * Central registry for email macros usable in free-text fields.
 *
 * Token format intentionally uses angle brackets to match the admin UX
 * expectation: "Hello <username>".
 */
export const EMAIL_MACROS: EmailMacro[] = [
  {
    id: 'username',
    label: 'Username',
    token: '<username>',
    description: 'The recipient username / display name.',
  },
  {
    id: 'first_name',
    label: 'First name',
    token: '<first_name>',
    description: "The recipient's first name (if available).",
  },
  {
    id: 'last_name',
    label: 'Last name',
    token: '<last_name>',
    description: "The recipient's last name (if available).",
  },
]

export function filterEmailMacros(query: string): EmailMacro[] {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return EMAIL_MACROS

  return EMAIL_MACROS.filter((m) => {
    return m.label.toLowerCase().includes(q) || m.token.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)
  })
}
