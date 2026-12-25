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
  DISPLAY_NAME_MAX,
  normalizeProfile,
  validateProfile,
  type DigestFrequency,
  type Profile,
  type ProfileErrors,
} from "./profile";

interface ProfileSettingsProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
}

export function ProfileSettings({ profile, onSave }: ProfileSettingsProps) {
  // Edits stay in this draft until a successful save.
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    // An error is out of date once its field has been edited.
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = normalizeProfile(draft);
    const nextErrors = validateProfile(next);
    setErrors(nextErrors);
    // Don't leave an earlier "saved" message up next to new errors.
    toast.clear();

    if (nextErrors.displayName) {
      nameRef.current?.focus();
    } else if (nextErrors.email) {
      emailRef.current?.focus();
    } else {
      setDraft(next);
      onSave(next);
      toast.success({ title: "Your profile has been saved." });
    }
  }

  return (
    <Card padding="xl">
      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="lg">
          <Heading level={1}>Profile settings</Heading>

          <TextField
            ref={nameRef}
            label="Display name"
            description={`Required. ${DISPLAY_NAME_MAX} characters at most.`}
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
            description="Required."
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
            description="How often we send it to you."
            name="digest"
            value={draft.digest}
            onChange={(value) => update("digest", value as DigestFrequency)}
          >
            <Radio value="daily">Daily</Radio>
            <Radio value="weekly">Weekly</Radio>
            <Radio value="never">Never</Radio>
          </RadioGroup>

          {/* A checkbox, not a switch: Cedar's Switch is for changes that apply immediately. */}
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
