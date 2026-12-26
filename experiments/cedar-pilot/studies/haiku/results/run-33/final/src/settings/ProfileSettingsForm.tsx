import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  Heading,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  Text,
  TextField,
  useToast,
} from "@jwrighty/cedar-react";
import {
  DISPLAY_NAME_MAX_LENGTH,
  INITIAL_PROFILE,
  normalizeProfile,
  validateProfile,
  type Digest,
  type ProfileErrors,
  type ProfileSettingsValues,
} from "./profileValidation";

/**
 * Profile settings form. Edits live in a draft and only replace the saved
 * profile when the form passes validation on submit.
 */
export function ProfileSettingsForm() {
  const toast = useToast();
  const [saved, setSaved] = useState<ProfileSettingsValues>(INITIAL_PROFILE);
  const [draft, setDraft] = useState<ProfileSettingsValues>(INITIAL_PROFILE);
  const [errors, setErrors] = useState<ProfileErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof ProfileSettingsValues>(
    key: K,
    value: ProfileSettingsValues[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    // Once a field has an error, clear it as soon as the user edits that field.
    if (key === "displayName" || key === "email") {
      const field: keyof ProfileErrors = key;
      setErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateProfile(draft);
    setErrors(found);

    if (found.displayName) {
      nameRef.current?.focus();
      return;
    }
    if (found.email) {
      emailRef.current?.focus();
      return;
    }

    const next = normalizeProfile(draft);
    setSaved(next);
    setDraft(next);
    toast.success({
      title: "Settings saved",
      description: "Your profile settings are up to date.",
    });
  }

  const hasChanges =
    draft.displayName !== saved.displayName ||
    draft.email !== saved.email ||
    draft.digest !== saved.digest ||
    draft.emailVisible !== saved.emailVisible;

  return (
    <Card padding="lg">
      <CardBody>
        <form noValidate onSubmit={handleSubmit}>
          <Stack gap="lg">
            <Stack gap="sm">
              <Heading level={1} size="lg">
                Profile settings
              </Heading>
              <Text tone="muted">Update your details. Changes apply once you save.</Text>
            </Stack>

            <TextField
              ref={nameRef}
              label="Display name"
              description={`Required. ${DISPLAY_NAME_MAX_LENGTH} characters at most.`}
              value={draft.displayName}
              onChange={(value) => update("displayName", value)}
              isRequired
              isInvalid={Boolean(errors.displayName)}
              errorMessage={errors.displayName}
              autoComplete="name"
            />

            <TextField
              ref={emailRef}
              label="Contact email"
              description="Required. We use this address for account messages."
              type="email"
              value={draft.email}
              onChange={(value) => update("email", value)}
              isRequired
              isInvalid={Boolean(errors.email)}
              errorMessage={errors.email}
              autoComplete="email"
            />

            <RadioGroup
              label="Activity digest"
              description="How often you get a summary of team activity."
              value={draft.digest}
              onChange={(value) => update("digest", value as Digest)}
            >
              <Radio value="daily">Daily</Radio>
              <Radio value="weekly">Weekly</Radio>
              <Radio value="never">Never</Radio>
            </RadioGroup>

            <Switch
              isSelected={draft.emailVisible}
              onChange={(value) => update("emailVisible", value)}
            >
              Let teammates see my email address
            </Switch>

            <div>
              <Button type="submit" variant="primary" isDisabled={!hasChanges}>
                Save changes
              </Button>
            </div>
          </Stack>
        </form>
      </CardBody>
    </Card>
  );
}
