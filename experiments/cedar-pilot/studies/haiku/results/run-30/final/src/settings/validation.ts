export type Digest = "daily" | "weekly" | "never";

export interface ProfileSettings {
  displayName: string;
  email: string;
  digest: Digest;
  emailVisible: boolean;
}

export type ProfileField = "displayName" | "email";
export type ProfileErrors = Partial<Record<ProfileField, string>>;

export const NAME_MAX_LENGTH = 40;
const EMAIL_MAX_LENGTH = 254;
// Deliberately simple: something@something.something with no spaces or extra "@".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Length in characters (code points), so emoji and accented letters count as one each. */
function characterCount(value: string): number {
  return [...value].length;
}

/** Returns an error message per field. An empty object means the settings are valid. */
export function validateProfile(settings: ProfileSettings): ProfileErrors {
  const errors: ProfileErrors = {};

  const name = settings.displayName.trim();
  if (name === "") {
    errors.displayName = "Enter a display name.";
  } else if (characterCount(name) > NAME_MAX_LENGTH) {
    errors.displayName = `Shorten your display name to ${NAME_MAX_LENGTH} characters or fewer. It is currently ${characterCount(name)}.`;
  }

  const email = settings.email.trim();
  if (email === "") {
    errors.email = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email) || characterCount(email) > EMAIL_MAX_LENGTH) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  return errors;
}

/** Trims text fields so the saved values are clean. */
export function normalizeProfile(settings: ProfileSettings): ProfileSettings {
  return {
    ...settings,
    displayName: settings.displayName.trim(),
    email: settings.email.trim(),
  };
}
