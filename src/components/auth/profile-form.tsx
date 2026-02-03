'use client'

import { Sex, User } from '@/components/auth/types'
import { useAuth } from '@/hooks'
import { UserAPI } from '@/lib/api/user.api'
import { DEFAULT_ROLE, normalizeRole } from '@/lib/utils/access-control'
import { Avatar, Badge, Button, ErrorBanner, Field, Heading, Input, Label, Select, Text } from '@/ui-kit'
import { useCallback, useMemo, useState } from 'react'

interface ProfileFormProps {
  user: User
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const { setUser } = useAuth()

  const [firstName, setFirstName] = useState(user.first_name ?? '')
  const [lastName, setLastName] = useState(user.last_name ?? '')
  const [age, setAge] = useState(user.age?.toString() ?? '')
  const [sex, setSex] = useState<Sex | ''>(user.sex ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const userRole = normalizeRole(user.role)
  const shouldShowRoleBadge = userRole !== DEFAULT_ROLE
  const plevel = user.plevel ?? null
  const plevelComputedAt = user.plevel_computed_at ? new Date(user.plevel_computed_at).toLocaleString() : null

  const sexOptions = useMemo(
    () => [
      { label: 'Select...', value: '' },
      { label: 'Male', value: Sex.MALE },
      { label: 'Female', value: Sex.FEMALE },
      { label: 'Other', value: Sex.OTHER },
    ],
    []
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      setError(null)
      setSuccess(null)

      try {
        const parsedAge = age.trim() === '' ? null : Number(age)
        const payload = {
          first_name: firstName.trim() === '' ? null : firstName.trim(),
          last_name: lastName.trim() === '' ? null : lastName.trim(),
          age: Number.isFinite(parsedAge as number) ? (parsedAge as number) : null,
          sex: sex === '' ? null : sex,
        }

        const updated = await UserAPI.updateMyProfile(payload)
        if (updated) {
          setUser(updated)
          setSuccess('Profile updated successfully')
        } else {
          setError('Failed to update profile')
        }
      } catch (err: any) {
        setError(err?.message ?? 'An unexpected error occurred')
      } finally {
        setIsSaving(false)
      }
    },
    [firstName, lastName, age, sex, setUser]
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              initials={`${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}` || user.email?.[0] || ''}
              alt={user?.first_name || 'User'}
              className="size-14"
            />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <Heading level={2} className="text-lg font-semibold">
                  Personal information
                </Heading>
                {shouldShowRoleBadge && (
                  <Badge color="indigo" className="capitalize">
                    {userRole.replace('-', ' ')}
                  </Badge>
                )}
                {plevel !== null && (
                  <Badge color="brand" className="flex items-center gap-1">
                    {plevel}
                  </Badge>
                )}
              </div>
              <Text className="text-sm text-slate-500 dark:text-slate-400">Email cannot be changed.</Text>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field className="sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email} data-disabled disabled />
          </Field>
          <Field>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor="age">Age</Label>
            <Input id="age" type="number" min={0} value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor="sex">Sex</Label>
            <Select
              id="sex"
              value={sex as any}
              onChange={(e) => setSex((e.target as HTMLSelectElement).value as Sex | '')}
            >
              {sexOptions.map((opt) => (
                <option key={opt.label} value={opt.value as any}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>

      {error && <ErrorBanner message={error} variant="error" />}
      {success && <ErrorBanner message={success} variant="success" />}

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isSaving} className="min-w-28">
          {isSaving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
