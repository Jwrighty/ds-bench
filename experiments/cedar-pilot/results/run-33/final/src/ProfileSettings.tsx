import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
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

interface ProfileSettingsProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
}

export default function ProfileSettings({ profile, onSave }: ProfileSettingsProps) {
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    // An error goes away as soon as its field is edited; it is checked again on save.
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
      toast.success({ title: "Your profile settings have been saved." });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="profile-settings-title">
      <Stack gap="lg">
        <Heading level={1} id="profile-settings-title">
          Profile settings
        </Heading>
        <Card>
          <CardBody>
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
              <Checkbox
                name="isEmailVisible"
                isSelected={draft.isEmailVisible}
                onChange={(value) => update("isEmailVisible", value)}
              >
                Let teammates see my email address
              </Checkbox>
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
            </Stack>
          </CardBody>
          <CardFooter>
            <Button type="submit">Save changes</Button>
          </CardFooter>
        </Card>
      </Stack>
    </form>
  );
}
