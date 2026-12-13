import { BeikedEntry } from "./_components/BeikedEntry";

type SearchParams = Promise<{ preview?: string | string[] }>;

/**
 * Public route. Pre-launch → waitlist gate. Live → the open landing (no quiz).
 * See BeikedEntry.
 */
export default async function BeikedPage({ searchParams }: { searchParams: SearchParams }) {
  const { preview } = await searchParams;
  return <BeikedEntry preview={preview} />;
}
