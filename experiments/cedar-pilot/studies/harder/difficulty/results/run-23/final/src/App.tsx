import { useState } from "react";
import { Card } from "@jwrighty/cedar-react";
import { BillingAddressForm, type BillingAddress } from "./BillingAddressForm";
import { SavedAddress } from "./SavedAddress";
import "./App.css";

export default function App() {
  const [savedAddress, setSavedAddress] = useState<BillingAddress>();
  const [isEditing, setIsEditing] = useState(true);

  return (
    <main className="page">
      <Card padding="xl">
        {savedAddress && !isEditing ? (
          <SavedAddress address={savedAddress} onEdit={() => setIsEditing(true)} />
        ) : (
          <BillingAddressForm
            initialAddress={savedAddress}
            onSave={(address) => {
              setSavedAddress(address);
              setIsEditing(false);
            }}
          />
        )}
      </Card>
    </main>
  );
}
