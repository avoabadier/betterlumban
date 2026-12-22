/** Where residents reach the people behind this site, with or without a GitHub account. */
export const CONTACT_EMAIL = 'jazz.abadier13@gmail.com'
export const mailTo = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
