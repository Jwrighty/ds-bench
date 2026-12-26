import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Heading,
  Inline,
  Radio,
  RadioGroup,
  Stack,
  Text,
  TextField,
  Toast,
  useToast,
} from "@jwrighty/cedar-react";

export type Digest = "daily" | "weekly" | "never";

export type ProfileSettings = {
  name: string;
  email: string;
  digest: Digest;
  emailVisible: boolean;
};

type FieldErrors = Partial<Record<"name" | "email", string>>;

const NAME_MAX_LENGTH = 40;
// Deliberately simple: something@something.tld with no spaces or extra "@".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const initialSettings: ProfileSettings = {
  name: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  emailVisible: true,
};

export function validateSettings(draft: ProfileSettings): FieldErrors {
  const errors: FieldErrors = {};

  const name = draft.name.trim();
  if (name === "") {
    errors.name = "Enter a display name.";
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Display name must be ${NAME_MAX_LENGTH} characters or fewer. It is ${name.length} now.`;
  }

  const email = draft.email.trim();
  if (email === "") {
    errors.email = "Enter a contact email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a full email address, such as name@example.com.";
  }

  return errors;
}

export default function SettingsPage() {
  const toast = useToast();
  const [saved, setSaved] = useState<ProfileSettings>(initialSettings);
  const [draft, setDraft] = useState<ProfileSettings>(initialSettings);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hasTriedSave, setHasTriedSave] = useState(false);

  function update<K extends keyof ProfileSettings>(
    key: K,
    value: ProfileSettings[K],
  ) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    // Before the first save attempt, stay quiet. After it, keep messages current.
    if (hasTriedSave) {
      setErrors(validateSettings(next));
    }
  }

  function handleSave() {
    setHasTriedSave(true);
    const nextErrors = validateSettings(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const cleaned: ProfileSettings = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
    };
    setSaved(cleaned);
    setDraft(cleaned);
    toast.success({
      title: "Settings saved",
      description: "Your profile settings are up to date.",
    });
  }

  function handleCancel() {
    setDraft(saved);
    setErrors({});
    setHasTriedSave(false);
  }

  return (
    <>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Profile settings
          </Heading>
          <Text tone="muted">
            Update your name, contact email, activity digest, and whether
            teammates can see your email address. Changes apply when you save.
          </Text>
        </Stack>

        <Card>
          <form
            noValidate
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              handleSave();
            }}
          >
            <CardHeader>
              <Heading level={2} size="sm">
                Your details
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="lg">
                <TextField
                  label="Display name"
                  description="Required. Up to 40 characters."
                  value={draft.name}
                  onChange={(value) => update("name", value)}
                  isRequired
                  isInvalid={errors.name !== undefined}
                  errorMessage={errors.name}
                />
                <TextField
                  label="Contact email"
                  description="Required. We use this address for account messages."
                  type="email"
                  value={draft.email}
                  onChange={(value) => update("email", value)}
                  isRequired
                  isInvalid={errors.email !== undefined}
                  errorMessage={errors.email}
                />
                <RadioGroup
                  label="Activity digest"
                  description="How often you get a summary of your activity."
                  value={draft.digest}
                  onChange={(value) => update("digest", value as Digest)}
                >
                  <Radio value="daily">Daily</Radio>
                  <Radio value="weekly">Weekly</Radio>
                  <Radio value="never">Never</Radio>
                </RadioGroup>
                <Checkbox
                  isSelected={draft.emailVisible}
                  onChange={(value) => update("emailVisible", value)}
                >
                  Let teammates see my email address
                </Checkbox>
              </Stack>
            </CardBody>
            <CardFooter>
              <Inline gap="sm">
                <Button type="submit" variant="primary">
                  Save changes
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onPress={handleCancel}
                >
                  Cancel
                </Button>
              </Inline>
            </CardFooter>
          </form>
        </Card>
      </Stack>
      <Toast.Region />
    </>
  );
}
