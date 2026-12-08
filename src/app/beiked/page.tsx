import { BEIKED } from "./data";
import { Landing } from "./_components/Landing";
import { PrelaunchGate } from "./_components/PrelaunchGate";

type SearchParams = Promise<{ preview?: string | string[] }>;

export default async function BeikedPage({ searchParams }: { searchParams: SearchParams }) {
  const { preview } = await searchParams;
  const previewKey = process.env.BEIKED_PREVIEW_KEY || BEIKED.launch.previewKey;
  const isPreview = typeof preview === "string" && preview === previewKey;

  if (BEIKED.launch.mode === "live" || isPreview) {
    return <Landing />;
  }

  // Pre-launch: the real landing is rendered, but blurred, inert and hidden
  // from assistive tech. The gate on top is the only interactive surface.
  return (
    <>
      <div className="bk-stage" aria-hidden="true" inert>
        <div className="bk-stage__drift">
          <Landing gated />
        </div>
      </div>
      <PrelaunchGate />
    </>
  );
}
