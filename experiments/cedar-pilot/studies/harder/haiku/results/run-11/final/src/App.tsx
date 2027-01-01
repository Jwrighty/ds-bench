import { BillingAddressForm } from "./BillingAddressForm";

export default function App() {
  return (
    <main
      style={{
        maxWidth: "32rem",
        margin: "0 auto",
        padding: "var(--base-space-6, 2rem)",
        minHeight: "100vh",
        boxSizing: "border-box",
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        fontFamily: "var(--semantic-font-body-family)",
      }}
    >
      <BillingAddressForm />
    </main>
  );
}
