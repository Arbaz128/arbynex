// The "Signal A": open A, no crossbar, Signal dot = "this was handled".
// The dot is always #2CE5A7. Stroke is White on dark, Ink on light.
// tone "auto" follows the site theme through the --color-fg token.

const WORDMARK =
  "M1.216 0.0 17.6 -45.44H27.776L44.16 0.0H35.456L31.68 -10.752H13.696L9.92 0.0ZM16.128 -17.856H29.248L22.72 -37.056Z M54.336 0.0V-45.44H73.344Q78.272 -45.44 81.856 -43.776Q85.44 -42.112 87.424 -39.04Q89.408 -35.968 89.408 -31.808Q89.408 -27.712 87.136 -24.864Q84.864 -22.016 81.536 -20.992Q88.064 -20.032 88.64 -13.12L89.792 0.0H81.344L80.384 -11.904Q80.192 -14.656 78.656 -15.904Q77.12 -17.152 73.536 -17.152H62.656V0.0ZM62.656 -24.448H72.832Q76.544 -24.448 78.688 -26.208Q80.832 -27.968 80.832 -31.296Q80.832 -34.624 78.656 -36.416Q76.48 -38.208 72.448 -38.208H62.656Z M102.272 0.0V-45.44H119.296Q127.616 -45.44 131.936 -42.464Q136.256 -39.488 136.256 -33.152Q136.256 -29.12 133.888 -26.56Q131.52 -24.0 127.296 -23.488Q132.48 -22.976 135.328 -20.064Q138.176 -17.152 138.176 -12.48Q138.176 -6.208 133.856 -3.104Q129.536 0.0 121.6 0.0ZM110.592 -26.368H119.04Q123.136 -26.368 125.44 -27.904Q127.744 -29.44 127.744 -32.384Q127.744 -35.456 125.504 -36.928Q123.264 -38.4 119.04 -38.4H110.592ZM110.592 -7.04H121.216Q125.12 -7.04 127.392 -8.64Q129.664 -10.24 129.664 -13.376Q129.664 -16.512 127.392 -18.176Q125.12 -19.84 121.216 -19.84H110.592Z M160.896 0.0V-17.92L145.024 -45.44H154.368L165.12 -26.112L175.808 -45.44H185.152L169.28 -17.92V0.0Z M193.664 0.0V-45.44H203.392L222.976 -11.264V-45.44H231.296V0.0H221.312L201.984 -33.216V0.0Z M245.376 0.0V-45.44H275.968V-38.208H253.696V-26.368H275.2V-19.2H253.696V-7.232H276.48V0.0Z M284.288 0.0 299.584 -22.784 284.416 -45.44H294.144L304.704 -29.12L315.008 -45.44H324.672L309.568 -22.912L324.864 0.0H315.2L304.576 -16.576L293.952 0.0Z";

type Tone = "auto" | "dark" | "light";

const strokeFor = (tone: Tone) => (tone === "auto" ? "var(--color-fg)" : tone === "dark" ? "#FFFFFF" : "#0B0F19");

export function LogoMark({
  size = 32,
  tone = "auto",
  animate = false,
  title = "ARBYNEX",
  className,
}: {
  size?: number;
  tone?: Tone;
  animate?: boolean;
  title?: string | null;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      className={[animate ? "logo-animate" : "", className ?? ""].join(" ").trim() || undefined}
    >
      <path
        d="M18 86 L50 18 L82 86"
        pathLength={1}
        fill="none"
        style={{ stroke: strokeFor(tone) }}
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="63" r="9.5" fill="#2CE5A7" />
    </svg>
  );
}

/** Mark + ARBYNEX wordmark, from the outlined SVG paths (no font dependency). */
export function Logo({
  height = 28,
  tone = "auto",
  animate = false,
  className,
}: {
  height?: number;
  tone?: Tone;
  animate?: boolean;
  className?: string;
}) {
  const stroke = strokeFor(tone);
  // Cropped from the 492×140 source to the visible bounds.
  const vb = { x: 34, y: 32, w: 438, h: 76 };
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      height={height}
      width={(height * vb.w) / vb.h}
      role="img"
      aria-label="ARBYNEX"
      className={[animate ? "logo-animate" : "", className ?? ""].join(" ").trim() || undefined}
    >
      <path
        d="M40.56 101.12 L70 38.56 L99.44 101.12"
        pathLength={1}
        fill="none"
        style={{ stroke }}
        strokeWidth={11.04}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="70" cy="79.96" r="8.74" fill="#2CE5A7" />
      <path transform="translate(142 92.72)" d={WORDMARK} style={{ fill: stroke }} />
    </svg>
  );
}
