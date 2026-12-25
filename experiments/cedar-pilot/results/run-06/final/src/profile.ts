export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  isEmailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Something@domain.tld with no spaces or empty domain labels. Only sending a
// message can prove that an address really exists.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    displayName: profile.displayName.trim(),
    email: profile.email.trim(),
  };
}

/** Expects a normalized profile. */
export function validateProfile({ displayName, email }: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  // Count characters rather than UTF-16 units, so an emoji counts once.
  const nameLength = [...displayName].length;

  if (nameLength === 0) {
    errors.displayName = "Enter a display name.";
  } else if (nameLength > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. It is currently ${nameLength}.`;
  }

  if (email === "") {
    errors.email = "Enter a contact email.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
