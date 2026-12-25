export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  isEmailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

export const initialProfile: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  isEmailVisible: true,
};

// One "@", no spaces, and a domain made of at least two non-empty parts.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    displayName: profile.displayName.trim(),
    email: profile.email.trim(),
  };
}

export function validateProfile({ displayName, email }: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  // Count code points, so that an emoji counts as one character, not two.
  const nameLength = Array.from(displayName).length;

  if (nameLength === 0) {
    errors.displayName = "Enter a display name.";
  } else if (nameLength > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. It is ${nameLength} now.`;
  }

  if (email === "") {
    errors.email = "Enter a contact email.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
