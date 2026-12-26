import { useState, type FormEvent } from "react";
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
  DISPLAY_NAME_MAX_LENGTH,
  validateProfile,
  type DigestFrequency,
  type Profile,
  type ProfileErrors,
} from "./profile";

interface ProfileSettingsProps {
  /** The currently saved profile. The form only writes back through onSave. */
  savedProfile: Profile;
  onSave: (profile: Profile) => void;
}

export function ProfileSettings({ savedProfile, onSave }: ProfileSettingsProps) {
  const toast = useToast();
  const [draft, setDraft] = useState<Profile>(savedProfile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  // Errors are only shown after a failed save attempt. After that they update
  // live as the person edits, so a fixed field stops complaining immediately.
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (hasAttemptedSave) {
      setErrors(validateProfile(next));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSave(true);
    const found = validateProfile(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }

    const saved: Profile = {
      ...draft,
      displayName: draft.displayName.trim(),
      email: draft.email.trim(),
    };
    onSave(saved);
    setDraft(saved);
    setErrors({});
    setHasAttemptedSave(false);
    toast.success({
      title: "Settings saved",
      description: "Your profile changes are now live.",
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="profile-settings-title">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl" id="profile-settings-title">
            Profile settings
          </Heading>
          <Text tone="muted">Update your details. Changes apply only after you save.</Text>
        </Stack>

        <TextField
          label="Display name"
          description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters. Teammates see this name.`}
          value={draft.displayName}
          onChange={(value) => update("displayName", value)}
          isRequired
          isInvalid={Boolean(errors.displayName)}
          errorMessage={errors.displayName}
          autoComplete="name"
        />

        <TextField
          label="Contact email"
          description="We send account notices to this address."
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
          description="How often we email you a summary of team activity."
          value={draft.digest}
          onChange={(value) => update("digest", value as DigestFrequency)}
        >
          <Radio value="daily">Daily</Radio>
          <Radio value="weekly">Weekly</Radio>
          <Radio value="never">Never</Radio>
        </RadioGroup>

        <Switch
          isSelected={draft.emailVisibleToTeammates}
          onChange={(value) => update("emailVisibleToTeammates", value)}
        >
          Show my email address to teammates
        </Switch>

        <div>
          <Button type="submit" variant="primary">
            Save changes
          </Button>
        </div>
      </Stack>
    </form>
  );
}
