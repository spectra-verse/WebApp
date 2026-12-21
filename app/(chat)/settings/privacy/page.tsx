import { Suspense } from "react";
import { notFound } from "next/navigation";
import SettingsLayout from "@/components/settings/SettingsLayout";
import PrivacyPanel from "@/components/privacy/PrivacyPanel";
import { isPrivacyPanelEnabled } from "@/lib/privacy/flag";

// POC (P-007): hidden unless NEXT_PUBLIC_POC_PRIVACY_PANEL=true
export default function PrivacyPanelPage() {
  if (!isPrivacyPanelEnabled()) notFound();
  return (
    <Suspense fallback={null}>
      <SettingsLayout>
        <PrivacyPanel />
      </SettingsLayout>
    </Suspense>
  );
}
