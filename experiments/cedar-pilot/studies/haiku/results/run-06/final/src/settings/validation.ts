export type DigestFrequency = "daily" | "weekly" | "never";

export type ProfileSettings = {
  displayName: string;
  contactEmail: string;
  digest: DigestFrequency;
  emailVisibleToTeammates: boolean;
};

export type ProfileErrors = Partial<Record<"displayName" | "contactEmail", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Deliberately simple: something@something.tld with no spaces or extra "@".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateProfile(draft: ProfileSettings): ProfileErrors {
  const errors: ProfileErrors = {};

  const name = draft.displayName.trim();
  if (name.length === 0) {
    errors.displayName = "Enter a display name.";
  } else if (name.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Display name must be ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. It is currently ${name.length}.`;
  }

  const email = draft.contactEmail.trim();
  if (email.length === 0) {
    errors.contactEmail = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.contactEmail = "Enter an email address like name@example.com.";
  }

  return errors;
}

export function isDigestFrequency(value: string): value is DigestFrequency {
  return value === "daily" || value === "weekly" || value === "never";
}
