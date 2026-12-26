export interface InviteSettings {
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
}

export interface Invite extends InviteSettings {
  id: number;
  email: string;
  sentAt: Date;
}

// Deliberately loose: a single "@" with a dot in the domain part, no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error message for the email, or undefined when it is usable. */
export function validateEmail(raw: string): string | undefined {
  const email = raw.trim();
  if (email === "") return "Enter an email address.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address, such as name@company.com.";
  return undefined;
}

let nextId = 1;

/** Creates an in-memory invite record. Nothing is sent anywhere. */
export function createInvite(email: string, settings: InviteSettings): Invite {
  return {
    id: nextId++,
    email: email.trim(),
    sentAt: new Date(),
    ...settings,
  };
}
