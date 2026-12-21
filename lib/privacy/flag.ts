export function isPrivacyPanelEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.NEXT_PUBLIC_POC_PRIVACY_PANEL === "true";
}
