/**
 * A collab brand's logo (black, transparent PNG) sized for optical balance:
 * wide wordmarks shrink and compact marks grow, so every logo reads at about
 * the same weight. Base height comes from the --lh custom property of the
 * container (pills, chips, strip).
 */
export function BrandLogo({
  src,
  width,
  height,
  alt,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
}) {
  const k = Math.min(1.35, Math.max(0.6, Math.sqrt(2.5 / (width / height))));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="bk-blogo"
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      style={{ ["--k" as string]: k.toFixed(3) } as React.CSSProperties}
    />
  );
}
