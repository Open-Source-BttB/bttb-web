import { Sex, User } from '@/auth/types'

export const userData: User = {
  id: '1',
  email: 'marius@test.com',
  first_name: 'Marius',
  last_name: 'Cososchi',
  age: 25,
  sex: Sex.FEMALE,
  role: { is_admin: false },
}
