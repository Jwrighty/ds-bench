export type DigestFrequency = "daily" | "weekly" | "never";

export type ProfileSettings = {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  emailVisibleToTeammates: boolean;
};

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const MAX_DISPLAY_NAME_LENGTH = 40;

// Deliberately simple: something@something.tld with no spaces. Full RFC 5322
// validation is not worth the false rejections; the confirmation email is the
// real check.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const initialProfile: ProfileSettings = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  emailVisibleToTeammates: true,
};

export function validateProfile(profile: ProfileSettings): ProfileErrors {
  const errors: ProfileErrors = {};

  const name = profile.displayName.trim();
  if (name.length === 0) {
    errors.displayName = "Enter a display name.";
  } else if ([...name].length > MAX_DISPLAY_NAME_LENGTH) {
    errors.displayName = `Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`;
  }

  const email = profile.email.trim();
  if (email.length === 0) {
    errors.email = "Enter an email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address in the form name@example.com.";
  }

  return errors;
}
