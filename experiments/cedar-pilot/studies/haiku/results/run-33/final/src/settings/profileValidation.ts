export type Digest = "daily" | "weekly" | "never";

export interface ProfileSettingsValues {
  displayName: string;
  email: string;
  digest: Digest;
  emailVisible: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Deliberately simple: something@something.tld with no spaces or extra "@".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns field errors for the given values. An empty object means valid. */
export function validateProfile(values: ProfileSettingsValues): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = values.displayName.trim();
  const email = values.email.trim();

  if (name.length === 0) {
    errors.displayName = "Enter a display name.";
  } else if (name.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Use ${DISPLAY_NAME_MAX_LENGTH} characters or fewer. You have ${name.length}.`;
  }

  if (email.length === 0) {
    errors.email = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }

  return errors;
}

/** Trims text fields so stored values match what was validated. */
export function normalizeProfile(values: ProfileSettingsValues): ProfileSettingsValues {
  return {
    ...values,
    displayName: values.displayName.trim(),
    email: values.email.trim(),
  };
}

export const INITIAL_PROFILE: ProfileSettingsValues = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  emailVisible: true,
};
