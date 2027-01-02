"use client";

import { useState, useRef, useEffect } from "react";
import { optimizedImageUrl, localVariantSrcSet, hasLocalVariants } from "@/lib/optimized-image";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  onLoad?: () => void;
  priority?: boolean;
  style?: React.CSSProperties;
  quality?: number;
  blurWidth?: number;
  hideOnError?: boolean;
}

function getWebPSources(src: string): { webp: string; fallback: string } {
  if (src.startsWith("http")) {
    return { webp: src, fallback: src.replace(/\.webp$/, ".jpg") };
  }
  return { webp: src, fallback: src };
}

// Local (same-origin) images route through Next's built-in image optimizer so a
// thumbnail shown at e.g. 150px doesn't force a mobile browser to download the
// full-res source. Re-enabled 2026-10-07 after root cause: Next only accepts a
// `w` from its configured sizes and a `q` from `images.qualities`, so the width
// is snapped to the nearest allowed size and quality is pinned to 75. Remote
// and already-optimized (CDN) sources are left untouched.
//
// Filename handling (2026-10-08): paths arrive two ways (raw and pre-percent-
// encoded), and some names contain `&`, spaces, parens, apostrophes. The
// optimizer 400s on `&`/`?`/`#`/`'` and the static handler 404s a raw `&`/`'`,
// so we (1) normalize any existing encoding back to the true path, then
// (2) strictly percent-encode it. Paths with the optimizer-hostile characters
// skip the optimizer and are served directly (encoded); the rest are optimized.
// Width snapping + local-path encoding now live in @/lib/optimized-image so
// every hand-built /_next/image URL (SafeImage, archive, category rows,
// carousels) shares one valid-width list.
function optimizedSrc(src: string, width?: number, quality = 75): string {
  // Local paths AND allow-listed remotes (supabase portfolio, minio archive)
  // route through the optimizer. Without a width this used to skip
  // optimization entirely and serve the raw original; `fill` callers and
  // callers that only supplied `sizes` fell into that hole, so fall back to
  // 1080 (or the pixel value in sizes) instead of bypassing the optimizer.
  return optimizedImageUrl(src, width ?? 1080, quality);
}

export default function SafeImage({
  src,
  alt,
  className = "",
  loading,
  decoding = "async",
  onLoad,
  priority,
  style,
  quality = 75,
  hideOnError,
  ...imgProps
}: SafeImageProps & React.ImgHTMLAttributes<HTMLImageElement>) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) setLoaded(true);
      else if (img.src) setBroken(true);
    }
  }, [src]);

  const resolvedLoading = priority ? "eager" : (loading || "lazy");

  const widthProp = typeof imgProps.width === "number" ? imgProps.width : undefined;
  const sizePx = typeof imgProps.sizes === "string" ? imgProps.sizes.trim().match(/^(\d+(?:\.\d+)?)px$/) : null;
  const sizeTarget = sizePx ? Math.round(Number(sizePx[1]) * 2) : undefined;
  const optimizedBase = optimizedSrc(src, widthProp ?? sizeTarget, quality);
  const sources = getWebPSources(optimizedBase);
  const isLocal = src.startsWith("/");
  const bypassed = isLocal && !optimizedBase.startsWith("/_next/image");

  if (broken) {
    if (hideOnError) return null;
    return (
      <div className={`bg-[#f5f5f5] flex items-center justify-center text-[#666] text-[11px] font-bold tracking-[0.1em] uppercase ${className}`} style={{ minHeight: 60 }}>
        {alt || "IMG"}
      </div>
    );
  }

  const baseStyle: React.CSSProperties = { ...style };
  const useVariants = hasLocalVariants(src);
  const avifSet = useVariants ? localVariantSrcSet(src, "avif") : undefined;
  const webpSet = useVariants ? localVariantSrcSet(src, "webp") : undefined;
  const variantSizes = typeof imgProps.sizes === "string" && imgProps.sizes ? imgProps.sizes : "100vw";

  if (imgProps.fill) {
    return (
      <picture>
        {avifSet && <source srcSet={avifSet} sizes={variantSizes} type="image/avif" />}
        {webpSet && <source srcSet={webpSet} sizes={variantSizes} type="image/webp" />}
        {!useVariants && !bypassed && <source srcSet={sources.webp} type="image/webp" />}
        <img
          ref={imgRef}
          src={sources.fallback}
          srcSet={webpSet}
          sizes={webpSet ? variantSizes : undefined}
          alt={alt}
          className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
          loading={resolvedLoading}
          decoding={decoding}
          onLoad={() => { setLoaded(true); onLoad?.(); }}
          onError={() => setBroken(true)}
          style={baseStyle}
          {...imgProps}
        />
      </picture>
    );
  }

  return (
    <picture>
      {avifSet && <source srcSet={avifSet} sizes={variantSizes} type="image/avif" />}
      {webpSet && <source srcSet={webpSet} sizes={variantSizes} type="image/webp" />}
      {!useVariants && !bypassed && <source srcSet={sources.webp} type="image/webp" />}
      <img
        ref={imgRef}
        src={sources.fallback}
        srcSet={webpSet}
        sizes={webpSet ? variantSizes : undefined}
        alt={alt}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
        loading={resolvedLoading}
        decoding={decoding}
        onLoad={() => { setLoaded(true); onLoad?.(); }}
        onError={() => setBroken(true)}
        style={baseStyle}
        {...imgProps}
      />
    </picture>
  );
}