const ALLOWED_EMAIL = /^[^\s@]+@(([a-z0-9-]+\.)*ac\.bd|gmail\.com)$/i;

export function isInstitutionalEmail(email) {
  return ALLOWED_EMAIL.test((email || "").trim());
}

export const EMAIL_DOMAIN_MESSAGE =
  "Use an @ac.bd or @gmail.com email address.";
