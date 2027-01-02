// Shared video source helpers for the finished media pipeline.
// H.264 MP4 remains the universal fallback; AV1 WebM (SVT-AV1) is offered
// first for browsers that support it, giving smaller bytes at high quality.

// Generic AV1 WebM type: the SVT-AV1 encodes vary by level/profile (Main, L4/L5),
// so a pinned codec level string would make browsers skip the source.
const AV1_WEBM_TYPE = 'video/webm; codecs="av01"';

export function webmVariantUrl(src: string): string | null {
  if (!src || !src.startsWith("/videos/") || !src.endsWith(".mp4")) return null;
  return src.slice(0, -4) + ".webm";
}

/** Use for JS-controlled <video> elements (el.src = ...). */
export function preferredVideoSrc(mp4: string): string {
  if (typeof document === "undefined") return mp4;
  const webm = webmVariantUrl(mp4);
  if (!webm) return mp4;
  try {
    const probe = document.createElement("video");
    if (probe.canPlayType(AV1_WEBM_TYPE)) return webm;
  } catch {
    // fall through to mp4
  }
  return mp4;
}

/** Declarative <source> children for a static <video> element. */
export function VideoSources({ src }: { src: string }) {
  const webm = webmVariantUrl(src);
  return (
    <>
      {webm && <source src={webm} type={AV1_WEBM_TYPE} />}
      <source src={src} type="video/mp4" />
    </>
  );
}
