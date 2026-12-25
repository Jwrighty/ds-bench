import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  Checkbox,
  Heading,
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

const SAVE_TOAST_ID = "profile-saved";

interface ProfileSettingsProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
}

export function ProfileSettings({ profile, onSave }: ProfileSettingsProps) {
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const displayNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    // An edited field is no longer known to be wrong; it is checked on save.
    setErrors((current) => ({ ...current, [key]: undefined }));
    // "Saved" would be misleading once there are new edits.
    toast.dismiss(SAVE_TOAST_ID);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next = normalizeProfile(draft);
    const nextErrors = validateProfile(next);
    setErrors(nextErrors);

    if (nextErrors.displayName || nextErrors.email) {
      toast.dismiss(SAVE_TOAST_ID);
      (nextErrors.displayName ? displayNameRef : emailRef).current?.focus();
      return;
    }

    setDraft(next);
    onSave(next);
    toast.success({ id: SAVE_TOAST_ID, title: "Profile settings saved" });
  }

  return (
    <Card padding="xl">
      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="lg">
          <Heading level={1}>Profile settings</Heading>

          <TextField
            ref={displayNameRef}
            label="Display name"
            description={`${DISPLAY_NAME_MAX_LENGTH} characters at most.`}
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

          {/* A checkbox, not a switch: the choice only applies on save. */}
          <Checkbox
            name="isEmailVisible"
            isSelected={draft.isEmailVisible}
            onChange={(value) => update("isEmailVisible", value)}
          >
            Let teammates see my email address
          </Checkbox>

          <div>
            <Button type="submit">Save changes</Button>
          </div>
        </Stack>
      </form>
    </Card>
  );
}
