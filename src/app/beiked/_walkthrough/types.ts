/**
 * Types for the walkthrough engine (plain JS modules in this folder, kept verbatim
 * with the build spec — see README.md here). Import the engine only through
 * dynamic `import()` on the client: it touches `window` at module scope.
 */
export type NodeId = "fachada" | "acceso" | "barra" | "comedor" | "tras-barra";
export type Quality = "auto" | "high" | "medium" | "low";
export type RenderPath = "lite" | "hybrid" | "realtime";
export type Mode = "walk" | "plan";

export interface PhotoOptions {
  /** key: `<nodeId|plan>@<hi|lo>` → URL */
  src: (key: string) => string | undefined;
  variant?: "hi" | "lo";
}

export interface HotspotInfo {
  id: string;
  title: string;
  spec: string;
  body: string;
}

export type WTEventType = "progress" | "ready" | "node" | "mode" | "tour" | "hotspot" | "heading" | "transition" | "warning";

export interface CreateOptions {
  quality?: Quality;
  render?: RenderPath;
  photo?: PhotoOptions;
  startNode?: NodeId;
  autoTour?: boolean;
  reducedMotion?: boolean;
  onEvent?: (type: WTEventType, data: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export interface WalkthroughAPI {
  goTo(id: NodeId | "@plan"): void;
  setMode(mode: Mode): void;
  startTour(): void;
  stopTour(): void;
  selectHotspot(id: string | null): void;
  readonly state: { node: NodeId | "@plan"; mode: Mode; touring: boolean };
  readonly render: RenderPath;
  setOverlay(visible: boolean): void;
  dispose(): void;
}

export interface EngineModule {
  createWalkthrough(canvas: HTMLCanvasElement, opts: CreateOptions): Promise<WalkthroughAPI>;
}
export interface LiteModule {
  createLiteWalkthrough(canvas: HTMLCanvasElement, opts: CreateOptions): Promise<WalkthroughAPI>;
}
export interface DeviceModule {
  pickRender(opts: { quality?: Quality; photo?: PhotoOptions; render?: RenderPath }): RenderPath;
}
