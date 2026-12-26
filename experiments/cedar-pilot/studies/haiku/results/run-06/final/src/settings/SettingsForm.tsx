import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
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
  DISPLAY_NAME_MAX_LENGTH,
  isDigestFrequency,
  validateProfile,
  type ProfileSettings,
} from "./validation";

type SettingsFormProps = {
  saved: ProfileSettings;
  onSave: (next: ProfileSettings) => void;
};

export function SettingsForm({ saved, onSave }: SettingsFormProps) {
  // Edits live in a draft. Nothing reaches `saved` until a valid submit.
  const [draft, setDraft] = useState<ProfileSettings>(saved);
  // Errors are only shown after the first save attempt, then update as they type.
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const toast = useToast();

  const errors = validateProfile(draft);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSave(true);

    if (Object.keys(validateProfile(draft)).length > 0) {
      return;
    }

    const next: ProfileSettings = {
      ...draft,
      displayName: draft.displayName.trim(),
      contactEmail: draft.contactEmail.trim(),
    };
    setDraft(next);
    onSave(next);
    toast.success({
      title: "Settings saved",
      description: "Your profile settings are up to date.",
    });
  }

  const showDisplayNameError = hasAttemptedSave && errors.displayName !== undefined;
  const showEmailError = hasAttemptedSave && errors.contactEmail !== undefined;

  return (
    <Card>
      <form noValidate onSubmit={handleSubmit}>
        <CardHeader>
          <Heading level={2} size="lg">
            Profile settings
          </Heading>
        </CardHeader>
        <CardBody>
          <Stack gap="md">
            <TextField
              label="Display name"
              description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters. Required.`}
              value={draft.displayName}
              onChange={(displayName) => setDraft({ ...draft, displayName })}
              validationBehavior="aria"
              isRequired
              isInvalid={showDisplayNameError}
              errorMessage={showDisplayNameError ? errors.displayName : undefined}
            />
            <TextField
              label="Contact email"
              description="Required. Used for account notices."
              type="email"
              value={draft.contactEmail}
              onChange={(contactEmail) => setDraft({ ...draft, contactEmail })}
              validationBehavior="aria"
              isRequired
              isInvalid={showEmailError}
              errorMessage={showEmailError ? errors.contactEmail : undefined}
            />
            <RadioGroup
              label="Activity digest"
              description="How often you get the activity digest."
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
          </Stack>
        </CardBody>
        <CardFooter>
          <Text tone="muted">Changes are only saved when you select Save.</Text>
          <Button type="submit" variant="primary">
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
