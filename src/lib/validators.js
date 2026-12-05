// Accepts ac.bd and any subdomain of it, e.g. student@iiuc.ac.bd
const INSTITUTIONAL_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/i;

export function isInstitutionalEmail(email) {
  return INSTITUTIONAL_EMAIL.test((email || "").trim());
}

export const EMAIL_DOMAIN_MESSAGE =
  "Use your institutional email address ending in @ac.bd (for example name@iiuc.ac.bd).";
