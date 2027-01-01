import { Button, Heading } from "@jwrighty/cedar-react";
import type { BillingAddress } from "./BillingAddressForm";
import "./BillingAddressForm.css";

interface SavedBillingAddressProps {
  address: BillingAddress;
  onEdit: () => void;
}

export function SavedBillingAddress({ address, onEdit }: SavedBillingAddressProps) {
  return (
    <section aria-labelledby="saved-billing-heading" className="billing-form">
      <Heading id="saved-billing-heading" level={1} size="lg">
        Billing address saved
      </Heading>
      <dl className="billing-summary">
        <dt>Company name</dt>
        <dd>{address.companyName}</dd>
        <dt>City</dt>
        <dd>{address.city}</dd>
        <dt>Country</dt>
        <dd>{address.country}</dd>
      </dl>
      <div className="billing-actions">
        <Button type="button" variant="secondary" onPress={onEdit}>
          Edit address
        </Button>
      </div>
    </section>
  );
}
