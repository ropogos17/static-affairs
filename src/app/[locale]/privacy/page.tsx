import { getPendingLegalMetadata, PendingLegalPage } from "../pending-legal-page";

export function generateMetadata() {
  return getPendingLegalMetadata("privacy");
}

export default function PrivacyPage() {
  return <PendingLegalPage page="privacy" />;
}
