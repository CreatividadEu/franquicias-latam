import type { Metadata } from "next";
import { Landing } from "../_components/Landing";

/**
 * Unlisted review copy of the full Beiked landing (no pre-launch gate), for
 * approvals before the public drop. Not linked anywhere, not in the sitemap,
 * and noindex/nofollow. Delete this folder once /beiked is live.
 */
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  alternates: { canonical: "/beiked" },
};

export default function BeikedReviewCopy() {
  return <Landing />;
}
