import * as WebBrowser from "expo-web-browser";

/** The website. Placeholder until the domain is chosen; set it before launch. */
export const SITE_DOMAIN = "[domain]";

// Where the legal documents will be published (drafts: docs/legal/). The
// pages must exist at these addresses before launch (docs/ADMIN_CHECKLIST.md).
export const LEGAL_URLS = {
  terms: `https://${SITE_DOMAIN}/terms`,
  privacy: `https://${SITE_DOMAIN}/privacy`,
  guidelines: `https://${SITE_DOMAIN}/guidelines`,
} as const;

/** Opens a legal page in an in-app browser. */
export function openLegal(page: keyof typeof LEGAL_URLS) {
  WebBrowser.openBrowserAsync(LEGAL_URLS[page]).catch(() => {});
}
