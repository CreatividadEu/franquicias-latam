import { BEIKED } from "../data";
import { Landing } from "./Landing";
import { PrelaunchGate } from "./PrelaunchGate";

/** The real landing, blurred, inert and hidden from assistive tech, under a gate. */
function Gated({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="bk-stage" aria-hidden="true" inert>
        <div className="bk-stage__drift">
          <Landing gated />
        </div>
      </div>
      {children}
    </>
  );
}

/**
 * Decides what a visitor sees:
 * - `?preview=<key>` → the open landing (approvals).
 * - pre-launch → the waitlist gate.
 * - live → the open landing, straight away (no quiz).
 */
export function BeikedEntry({ preview }: { preview?: string | string[] }) {
  const previewKey = process.env.BEIKED_PREVIEW_KEY || BEIKED.launch.previewKey;
  if (typeof preview === "string" && preview === previewKey) return <Landing />;

  if (BEIKED.launch.mode === "prelaunch") {
    return (
      <Gated>
        <PrelaunchGate />
      </Gated>
    );
  }

  return <Landing />;
}
