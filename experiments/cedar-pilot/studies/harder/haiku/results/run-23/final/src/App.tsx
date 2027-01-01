import { useState } from "react";
import { Heading, Stack } from "@jwrighty/cedar-react";
import { BillingAddressForm, SavedBillingAddress } from "./BillingAddressForm";
import type { BillingAddress } from "./billingAddress";

export default function App() {
  // In-memory only: there is no backend yet.
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [editing, setEditing] = useState(saved === null);

  return (
    <main style={{ maxWidth: "32rem", margin: "0 auto", padding: "var(--base-space-6, 2rem)" }}>
      <Stack gap="lg">
        <Heading level={1}>Billing address</Heading>
        {editing ? (
          <BillingAddressForm
            initial={saved ?? undefined}
            onCancel={saved ? () => setEditing(false) : undefined}
            onSave={(address) => {
              setSaved(address);
              setEditing(false);
            }}
          />
        ) : (
          saved && <SavedBillingAddress address={saved} onEdit={() => setEditing(true)} />
        )}
      </Stack>
    </main>
  );
}
