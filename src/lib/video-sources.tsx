// Shared video source helpers for the finished media pipeline.
// H.264 MP4 remains the universal fallback; AV1 WebM (SVT-AV1) is offered
// first for browsers that support it, giving smaller bytes at high quality.

// SVT-AV1 encodes are Main profile, seq_level_idx 4/5/8 (ffprobe levels 4, 5, 8).
// Chrome's canPlayType REJECTS the shorthand codecs="av01" (returns "") and only
// accepts a full codec string -- declaring the highest level used (08 = AV1 4.0)
// makes every browser that supports AV1 pick the WebM source, while others skip
// to the MP4 fallback. Verified live: canPlayType('video/webm; codecs="av01.0.08M.08"')
// = "probably"; playback readyState 4.
const AV1_WEBM_TYPE = 'video/webm; codecs="av01.0.08M.08"';
const AV1_WEBM_PROBES = [
  'video/webm; codecs="av01.0.08M.08"',
  'video/webm; codecs="av01.0.05M.08"',
  'video/webm; codecs="av01.0.04M.08"',
];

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
    if (AV1_WEBM_PROBES.some((t) => probe.canPlayType(t))) return webm;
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
