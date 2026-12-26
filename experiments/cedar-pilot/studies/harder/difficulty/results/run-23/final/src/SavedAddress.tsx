import { useEffect, useRef } from "react";
import { Button, Heading, Stack, Text } from "@jwrighty/cedar-react";
import type { BillingAddress } from "./BillingAddressForm";

interface SavedAddressProps {
  address: BillingAddress;
  onEdit: () => void;
}

export function SavedAddress({ address, onEdit }: SavedAddressProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form is gone, so move focus here to announce that the save worked.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <Stack gap="lg">
      <Heading ref={headingRef} level={1} tabIndex={-1}>
        Billing address saved
      </Heading>
      <address className="saved-address">
        <Text>{address.companyName}</Text>
        <Text>{address.city}</Text>
        <Text>{address.country}</Text>
      </address>
      <Button variant="secondary" onPress={onEdit}>
        Edit address
      </Button>
    </Stack>
  );
}
