export type UserRole = 'BUILDER' | 'CONTRACTOR' | 'ADMIN';

export interface AppUser {
  name: string;
  email: string;
  role: UserRole;
}
