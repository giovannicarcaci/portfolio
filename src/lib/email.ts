export function hasValidEmail(email?: string | null): boolean {
  return Boolean(email && email.trim() !== '' && email.includes('@'))
}
