export type DigestFrequency = "daily" | "weekly" | "never";

export interface Profile {
  displayName: string;
  email: string;
  digest: DigestFrequency;
  emailVisibleToTeammates: boolean;
}

export type ProfileErrors = Partial<Record<"displayName" | "email", string>>;

export const DISPLAY_NAME_MAX_LENGTH = 40;

// Deliberately simple: something@something.tld with no spaces or extra "@".
// It rejects obvious typos ("priya@", "priya.example.com") without trying to
// implement the full RFC 5322 grammar.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const initialProfile: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  emailVisibleToTeammates: true,
};

/** Returns field-level messages. An empty object means the profile is valid. */
export function validateProfile(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = profile.displayName.trim();
  const email = profile.email.trim();

  if (name === "") {
    errors.displayName = "Enter a display name.";
  } else if (Array.from(name).length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Display name must be ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`;
  }

  if (email === "") {
    errors.email = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}
