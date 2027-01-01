import { useState } from "react";
import { BillingAddressForm, type BillingAddress } from "./billing/BillingAddressForm";
import { SavedBillingAddress } from "./billing/SavedBillingAddress";
import "./billing/BillingAddressForm.css";

export default function App() {
  // In-memory only: there is no backend, so the saved address lives in component state.
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [editing, setEditing] = useState(true);

  return (
    <main className="billing-page">
      {editing ? (
        <BillingAddressForm
          initial={saved ?? undefined}
          onSave={(address) => {
            setSaved(address);
            setEditing(false);
          }}
          onCancel={saved ? () => setEditing(false) : undefined}
        />
      ) : (
        saved && <SavedBillingAddress address={saved} onEdit={() => setEditing(true)} />
      )}
    </main>
  );
}
