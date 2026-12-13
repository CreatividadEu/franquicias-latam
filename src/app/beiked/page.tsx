import { BeikedEntry } from "./_components/BeikedEntry";

type SearchParams = Promise<{ preview?: string | string[] }>;

/**
 * Public route. Pre-launch → waitlist gate. Live → quiz gate until the phone
 * is verified, then the open landing. See BeikedEntry.
 */
export default async function BeikedPage({ searchParams }: { searchParams: SearchParams }) {
  const { preview } = await searchParams;
  return <BeikedEntry preview={preview} />;
}
