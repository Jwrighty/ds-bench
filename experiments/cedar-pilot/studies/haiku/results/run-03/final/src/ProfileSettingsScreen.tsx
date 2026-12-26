import { useState, type FormEvent } from "react";
import {
  Button,
  Checkbox,
  Heading,
  Radio,
  RadioGroup,
  Stack,
  Text,
  TextField,
  useToast,
} from "@jwrighty/cedar-react";
import {
  initialProfile,
  MAX_DISPLAY_NAME_LENGTH,
  validateProfile,
  type DigestFrequency,
  type ProfileSettings,
} from "./profileSettings";

function isDigestFrequency(value: string): value is DigestFrequency {
  return value === "daily" || value === "weekly" || value === "never";
}

export default function ProfileSettingsScreen() {
  const toast = useToast();

  // `saved` is the last saved profile. `draft` holds unsaved edits, so nothing
  // is applied until the user saves.
  const [saved, setSaved] = useState<ProfileSettings>(initialProfile);
  const [draft, setDraft] = useState<ProfileSettings>(initialProfile);
  // Errors only appear after the first save attempt, then update as the user edits.
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);

  const errors = hasAttemptedSave ? validateProfile(draft) : {};

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSave(true);

    if (Object.keys(validateProfile(draft)).length > 0) {
      return;
    }

    const next: ProfileSettings = {
      ...draft,
      displayName: draft.displayName.trim(),
      email: draft.email.trim(),
    };
    setSaved(next);
    setDraft(next);
    toast.success({
      title: "Settings saved",
      description: "Your profile changes are saved.",
    });
  }

  function handleDiscard() {
    setDraft(saved);
    setHasAttemptedSave(false);
  }

  return (
    <Stack gap="md">
      <Heading level={1} size="lg">
        Profile settings
      </Heading>
      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="md">
          <TextField
            label="Display name"
            description={`Up to ${MAX_DISPLAY_NAME_LENGTH} characters. Teammates see this name.`}
            value={draft.displayName}
            onChange={(displayName) => setDraft({ ...draft, displayName })}
            isRequired
            isInvalid={Boolean(errors.displayName)}
            errorMessage={errors.displayName}
            validationBehavior="aria"
            autoComplete="name"
          />
          <TextField
            label="Contact email"
            description="We use this address for account and digest emails."
            type="email"
            value={draft.email}
            onChange={(email) => setDraft({ ...draft, email })}
            isRequired
            isInvalid={Boolean(errors.email)}
            errorMessage={errors.email}
            validationBehavior="aria"
            autoComplete="email"
          />
          <RadioGroup
            label="Activity digest"
            description="How often you get a summary of team activity."
            value={draft.digest}
            onChange={(value) => {
              if (isDigestFrequency(value)) {
                setDraft({ ...draft, digest: value });
              }
            }}
          >
            <Radio value="daily">Daily</Radio>
            <Radio value="weekly">Weekly</Radio>
            <Radio value="never">Never</Radio>
          </RadioGroup>
          <Checkbox
            isSelected={draft.emailVisibleToTeammates}
            onChange={(emailVisibleToTeammates) =>
              setDraft({ ...draft, emailVisibleToTeammates })
            }
          >
            Let teammates see my email address
          </Checkbox>
          <Stack gap="sm">
            <Button type="submit" variant="primary">
              Save changes
            </Button>
            <Button type="button" onPress={handleDiscard}>
              Discard changes
            </Button>
          </Stack>
        </Stack>
      </form>
      <Text>Changes take effect after you save.</Text>
    </Stack>
  );
}
