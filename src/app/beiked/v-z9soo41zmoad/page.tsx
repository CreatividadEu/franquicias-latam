import type { Metadata } from "next";
import { BeikedEntry } from "../_components/BeikedEntry";

/**
 * Unlisted review copy of the live experience (quiz gate → open landing) for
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

type SearchParams = Promise<{ preview?: string | string[] }>;

export default async function BeikedReviewCopy({ searchParams }: { searchParams: SearchParams }) {
  const { preview } = await searchParams;
  return <BeikedEntry preview={preview} alwaysQuiz />;
}
