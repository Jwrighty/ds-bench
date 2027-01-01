import { BillingAddressScreen } from "./billing/BillingAddressScreen";
import styles from "./App.module.css";

export default function App() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <BillingAddressScreen />
      </div>
    </main>
  );
}
