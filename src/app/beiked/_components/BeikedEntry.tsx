import { cookies } from "next/headers";
import { BEIKED_QUIZ_COOKIE } from "@/lib/beiked-quiz";
import { BEIKED } from "../data";
import { Landing } from "./Landing";
import { PrelaunchGate } from "./PrelaunchGate";
import { QuizGate } from "./QuizGate";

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
 * - pre-launch (public route only) → the waitlist gate.
 * - otherwise → the quiz gate, until the phone is verified (cookie), then the
 *   open landing.
 */
export async function BeikedEntry({ preview, alwaysQuiz = false }: { preview?: string | string[]; alwaysQuiz?: boolean }) {
  const previewKey = process.env.BEIKED_PREVIEW_KEY || BEIKED.launch.previewKey;
  if (typeof preview === "string" && preview === previewKey) return <Landing />;

  if (!alwaysQuiz && BEIKED.launch.mode === "prelaunch") {
    return (
      <Gated>
        <PrelaunchGate />
      </Gated>
    );
  }

  const store = await cookies();
  if (store.get(BEIKED_QUIZ_COOKIE)?.value === "1") return <Landing />;

  return (
    <Gated>
      <QuizGate />
    </Gated>
  );
}
