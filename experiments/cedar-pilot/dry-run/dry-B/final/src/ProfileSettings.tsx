import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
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
  useToast,
} from "@jwrighty/cedar-react";
import {
  DISPLAY_NAME_MAX_LENGTH,
  initialProfile,
  normalizeProfile,
  validateProfile,
  type DigestFrequency,
  type Profile,
  type ProfileErrors,
} from "./profile";

const SAVED_TOAST_ID = "profile-saved";

export default function ProfileSettings() {
  // `saved` is the real profile; `draft` is what is in the form until Save.
  const [saved, setSaved] = useState<Profile>(initialProfile);
  const [draft, setDraft] = useState<Profile>(initialProfile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const toast = useToast();

  const hasChanges = (Object.keys(saved) as (keyof Profile)[]).some(
    (key) => saved[key] !== draft[key],
  );

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    // An earlier "saved" message would be misleading next to new edits.
    toast.dismiss(SAVED_TOAST_ID);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next = normalizeProfile(draft);
    const nextErrors = validateProfile(next);
    const firstInvalid = Object.keys(nextErrors)[0];

    if (firstInvalid) {
      toast.dismiss(SAVED_TOAST_ID);
      // Render the messages before moving focus, so they are read with the field.
      flushSync(() => setErrors(nextErrors));
      formRef.current
        ?.querySelector<HTMLInputElement>(`input[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    setErrors({});
    setSaved(next);
    setDraft(next);
    toast.success({
      id: SAVED_TOAST_ID,
      title: "Profile saved",
      description: "Your changes have been saved.",
    });
  }

  function handleDiscard() {
    setDraft(saved);
    setErrors({});
  }

  return (
    <main className="settings">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Profile settings
          </Heading>
          <Text tone="muted">
            Update your details and preferences. Nothing changes until you save.
          </Text>
        </Stack>

        <form ref={formRef} noValidate onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Your profile
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="lg">
                <TextField
                  label="Display name"
                  name="displayName"
                  autoComplete="name"
                  description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters.`}
                  isRequired
                  validationBehavior="aria"
                  value={draft.displayName}
                  onChange={(value) => update("displayName", value)}
                  isInvalid={Boolean(errors.displayName)}
                  errorMessage={errors.displayName}
                />
                <TextField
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
                  value={draft.digest}
                  onChange={(value) =>
                    update("digest", value as DigestFrequency)
                  }
                >
                  <Radio value="daily">Daily</Radio>
                  <Radio value="weekly">Weekly</Radio>
                  <Radio value="never">Never</Radio>
                </RadioGroup>
                {/* A checkbox, not a Switch: this only applies on Save. */}
                <Checkbox
                  isSelected={draft.isEmailVisible}
                  onChange={(value) => update("isEmailVisible", value)}
                >
                  Show my email address to teammates
                </Checkbox>
              </Stack>
            </CardBody>
            <CardFooter>
              <Inline gap="sm">
                <Button type="submit" variant="primary">
                  Save changes
                </Button>
                <Button
                  variant="secondary"
                  isDisabled={!hasChanges}
                  onPress={handleDiscard}
                >
                  Discard changes
                </Button>
              </Inline>
            </CardFooter>
          </Card>
        </form>
      </Stack>
    </main>
  );
}
