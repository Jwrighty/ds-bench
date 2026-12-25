export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  isEmailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Something@domain.tld, with no spaces and no empty parts in the domain.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    displayName: profile.displayName.trim(),
    email: profile.email.trim(),
  };
}

/** Expects a normalized profile. An empty result means it can be saved. */
export function validateProfile({ displayName, email }: Profile): ProfileErrors {
  const errors: ProfileErrors = {};

  if (!displayName) {
    errors.displayName = "Enter a display name.";
  } else if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`;
  }

  if (!email) {
    errors.email = "Enter a contact email.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
