export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  isEmailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Something@domain.tld: no spaces, a single "@", and no empty domain labels.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Trims the free-text fields, so that what is validated is what gets saved. */
export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    displayName: profile.displayName.trim(),
    email: profile.email.trim(),
  };
}

export function validateProfile({ displayName, email }: Profile): ProfileErrors {
  const errors: ProfileErrors = {};

  if (!displayName) {
    errors.displayName = "Enter a display name.";
  } else if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. It is currently ${displayName.length}.`;
  }

  if (!email) {
    errors.email = "Enter a contact email.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
