export type ServiceStatus = "operational" | "degraded" | "down";

export interface Service {
  name: string;
  status: ServiceStatus;
  note: string;
}

// In-memory data only; there is no backend.
export const services: Service[] = [
  {
    name: "API",
    status: "operational",
    note: "All endpoints are responding within normal latency.",
  },
  {
    name: "Dashboard",
    status: "degraded",
    note: "Some charts are loading slowly for a subset of accounts.",
  },
  {
    name: "Webhooks",
    status: "down",
    note: "Outbound deliveries are paused while we fix a queue fault.",
  },
  {
    name: "Email",
    status: "operational",
    note: "Notifications are being delivered as usual.",
  },
];

export const lastChecked = "1 January 2027 at 09:14 UTC";
