import { useRef, useState, type FormEvent } from "react";
import {
  Button,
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
  NAME_MAX_LENGTH,
  normalizeProfile,
  validateProfile,
  type Digest,
  type ProfileErrors,
  type ProfileSettings as Settings,
} from "./validation";

const INITIAL_SETTINGS: Settings = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  emailVisible: true,
};

/**
 * Profile settings form. Edits live in a draft; the saved settings only change
 * when the form is submitted and passes validation.
 */
export function ProfileSettings() {
  const toast = useToast();
  // The saved copy lives here; the form edits `draft` until a valid save replaces it.
  const [, setSaved] = useState<Settings>(INITIAL_SETTINGS);
  const [draft, setDraft] = useState<Settings>(INITIAL_SETTINGS);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update(next: Settings) {
    setDraft(next);
    // Once a save has been attempted, keep error messages in step with the draft.
    if (submitted) {
      setErrors(validateProfile(next));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    const found = validateProfile(draft);
    setErrors(found);

    if (found.displayName || found.email) {
      // Move focus to the first problem so keyboard and screen reader users land on it.
      if (found.displayName) nameRef.current?.focus();
      else emailRef.current?.focus();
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

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="profile-settings-title">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} id="profile-settings-title">
            Profile settings
          </Heading>
          <Text>Changes take effect when you save.</Text>
        </Stack>

        <TextField
          ref={nameRef}
          label="Display name"
          description={`Required. Up to ${NAME_MAX_LENGTH} characters.`}
          value={draft.displayName}
          onChange={(displayName) => update({ ...draft, displayName })}
          isRequired
          isInvalid={Boolean(errors.displayName)}
          errorMessage={errors.displayName}
          validationBehavior="aria"
        />

        <TextField
          ref={emailRef}
          label="Contact email"
          description="Required. We use this address for account messages."
          type="email"
          value={draft.email}
          onChange={(email) => update({ ...draft, email })}
          isRequired
          isInvalid={Boolean(errors.email)}
          errorMessage={errors.email}
          validationBehavior="aria"
        />

        <RadioGroup
          label="Activity digest"
          description="How often you get a summary of team activity."
          value={draft.digest}
          onChange={(value) => update({ ...draft, digest: value as Digest })}
        >
          <Radio value="daily">Daily</Radio>
          <Radio value="weekly">Weekly</Radio>
          <Radio value="never">Never</Radio>
        </RadioGroup>

        <Switch
          isSelected={draft.emailVisible}
          onChange={(emailVisible) => update({ ...draft, emailVisible })}
        >
          Let teammates see my email address
        </Switch>

        <Stack gap="sm">
          <div>
            <Button type="submit" variant="primary">
              Save changes
            </Button>
          </div>
        </Stack>
      </Stack>
    </form>
  );
}
