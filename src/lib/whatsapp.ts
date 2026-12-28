export function buildWhatsappHref(
  whatsappUrl: string,
  packageTitle?: string | null,
): string {
  const cleanTitle = packageTitle?.trim()
  if (!cleanTitle) return whatsappUrl
  const message = `Hi Giovanni! I saw your portfolio and I'm interested in the ${cleanTitle} package. I'd like to discuss my project and get more info.`
  return `${whatsappUrl}?text=${encodeURIComponent(message)}`
}
