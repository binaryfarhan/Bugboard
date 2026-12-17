const ALLOWED_EMAIL = /^[^\s@]+@(([a-z0-9-]+\.)*ac\.bd|gmail\.com|yahoo\.com)$/i;

export function isInstitutionalEmail(email) {
  return ALLOWED_EMAIL.test((email || "").trim());
}

export const EMAIL_DOMAIN_MESSAGE =
  "Use an @ac.bd, @gmail.com or @yahoo.com email address.";
