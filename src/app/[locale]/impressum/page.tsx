import { getPendingLegalMetadata, PendingLegalPage } from "../pending-legal-page";

export function generateMetadata() {
  return getPendingLegalMetadata("impressum");
}

export default function ImpressumPage() {
  return <PendingLegalPage page="impressum" />;
}
