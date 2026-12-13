import type { Metadata } from "next";
import { Landing } from "../_components/Landing";

/**
 * Second unlisted review copy (13.12.26), for testing outside: the full landing, open (no gate, no quiz), for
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
