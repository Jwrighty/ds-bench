import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Checkbox,
  Inline,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  useToast,
} from "@jwrighty/cedar-react";
import {
  DISPLAY_NAME_MAX_LENGTH,
  normalizeProfile,
  validateProfile,
  type DigestFrequency,
  type Profile,
  type ProfileErrors,
} from "./profile";

interface ProfileSettingsFormProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
}

export function ProfileSettingsForm({ profile, onSave }: ProfileSettingsFormProps) {
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next = normalizeProfile(draft);
    const nextErrors = validateProfile(next);
    setErrors(nextErrors);

    // An earlier "saved" message must not linger over a new attempt.
    toast.clear();

    if (nextErrors.displayName) {
      nameRef.current?.focus();
    } else if (nextErrors.email) {
      emailRef.current?.focus();
    } else {
      setDraft(next);
      onSave(next);
      toast.success({ title: "Your settings have been saved." });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="lg">
        <TextField
          ref={nameRef}
          label="Display name"
          description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters.`}
          name="displayName"
          autoComplete="name"
          isRequired
          validationBehavior="aria"
          value={draft.displayName}
          onChange={(value) => update("displayName", value)}
          isInvalid={Boolean(errors.displayName)}
          errorMessage={errors.displayName}
        />
        <TextField
          ref={emailRef}
          label="Contact email"
          name="email"
          type="email"
          autoComplete="email"
          isRequired
          validationBehavior="aria"
          value={draft.email}
          onChange={(value) => update("email", value)}
          isInvalid={Boolean(errors.email)}
          errorMessage={errors.email}
        />
        <RadioGroup
          label="Activity digest"
          description="How often we send you a summary of activity."
          name="digest"
          value={draft.digest}
          onChange={(value) => update("digest", value as DigestFrequency)}
        >
          <Radio value="daily">Daily</Radio>
          <Radio value="weekly">Weekly</Radio>
          <Radio value="never">Never</Radio>
        </RadioGroup>
        <Checkbox
          name="isEmailVisible"
          isSelected={draft.isEmailVisible}
          onChange={(value) => update("isEmailVisible", value)}
        >
          Let teammates see my email address
        </Checkbox>
        <Inline>
          <Button type="submit">Save changes</Button>
        </Inline>
      </Stack>
    </form>
  );
}
