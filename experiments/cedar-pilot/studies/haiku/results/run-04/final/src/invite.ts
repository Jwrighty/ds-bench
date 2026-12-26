export type Invite = {
  id: number;
  email: string;
  welcomeEmail: boolean;
  canInvite: boolean;
  sentAt: Date;
};

export type InviteDraft = Omit<Invite, "id" | "sentAt">;

// Deliberately simple: catches obvious typos without rejecting valid addresses.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === "") {
    return "Enter an email address.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address, like name@company.com.";
  }
  return null;
}
