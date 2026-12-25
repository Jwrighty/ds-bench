export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  isEmailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// One "@", no spaces, and a domain of at least two non-empty dot-separated parts.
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
  // Count code points, so an emoji is one character rather than two.
  const nameLength = Array.from(displayName).length;

  if (nameLength === 0) {
    errors.displayName = "Enter a display name.";
  } else if (nameLength > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. It is currently ${nameLength}.`;
  }

  if (email === "") {
    errors.email = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
