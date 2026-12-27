import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: false },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75],
    localPatterns: [{ pathname: "/**" }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "images.printful.com" },
      { protocol: "https", hostname: "files.cdn.printful.com" },
      { protocol: "https", hostname: "ccznkpcmpadgftqhwvdx.supabase.co", pathname: "/storage/v1/object/public/portfolio/**" },
      { protocol: "https", hostname: "minio.wyzmind.tech", pathname: "/m9333/**" },
    ],
  },

  compress: true,

  experimental: {
    optimizePackageImports: ["react-icons", "framer-motion"],
  },

  webpack: (config) => {
    return config;
  },

  async headers() {
    return [
      {
        source: "/favicon.ico",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, must-revalidate" },
        ],
      },
      {
        source: "/:path*\\.(jpg|jpeg|png|gif|webp|svg|ico|avif)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*\\.(mp4|webm)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*\\.(js|css)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, must-revalidate" },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600" },
          { key: "Content-Type", value: "application/manifest+json" },
        ],
      },
      {
        source: "/icons/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/splash/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Content-Security-Policy", value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://js.stripe.com https://www.googletagmanager.com https://connect.facebook.net https://www.clarity.ms https://analytics.tiktok.com https://app.cal.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: blob: https://ccznkpcmpadgftqhwvdx.supabase.co https://minio.wyzmind.tech https://res.cloudinary.com https://lh3.googleusercontent.com https://*.googleusercontent.com https://images.unsplash.com https://*.printful.com",
            "connect-src 'self' https://api.resend.com https://api.stripe.com https://*.supabase.co wss://*.supabase.co https://o11y.sentry.io https://www.facebook.com https://analytics.tiktok.com https://www.clarity.ms https://app.cal.com",
            "frame-src https://js.stripe.com https://hooks.stripe.com https://www.googletagmanager.com https://app.cal.com",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "media-src 'self' https://*.supabase.co https://minio.wyzmind.tech blob:",
            "worker-src 'self' blob:",
            "object-src 'none'",
            "upgrade-insecure-requests",
            "report-to csp-endpoint",
          ].join("; ") },
          { key: "Content-Security-Policy-Report-Only", value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://js.stripe.com https://www.googletagmanager.com https://connect.facebook.net https://www.clarity.ms https://analytics.tiktok.com https://app.cal.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: blob: https://ccznkpcmpadgftqhwvdx.supabase.co https://minio.wyzmind.tech https://res.cloudinary.com https://lh3.googleusercontent.com https://*.googleusercontent.com https://images.unsplash.com https://*.printful.com",
            "connect-src 'self' https://api.resend.com https://api.stripe.com https://*.supabase.co wss://*.supabase.co https://o11y.sentry.io https://www.facebook.com https://analytics.tiktok.com https://www.clarity.ms https://app.cal.com",
            "frame-src https://js.stripe.com https://hooks.stripe.com https://www.googletagmanager.com https://app.cal.com",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "media-src 'self' https://*.supabase.co https://minio.wyzmind.tech blob:",
            "worker-src 'self' blob:",
            "object-src 'none'",
            // 2026-12-20 (Claude): "upgrade-insecure-requests" is a no-op in a
            // Report-Only policy by spec (it can't actually upgrade/block
            // anything in report-only mode, only the enforcing policy above
            // can) -- Chrome logs "the directive is ignored" to the console
            // on every single page load because of it. Dropped from this
            // Report-Only policy only; the enforcing CSP above keeps it,
            // where it does real work.
            "report-to csp-endpoint",
          ].join("; ") },
          { key: "Report-To", value: JSON.stringify({ group: "csp-endpoint", max_age: 86400, endpoints: [{ url: "/api/csp-report" }] }) },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), gyroscope=(self)" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      { source: "/work", destination: "/", permanent: true },
      { source: "/booking-events", destination: "/booking?service=event-photography", permanent: true },
      { source: "/booking-photoshoot", destination: "/booking?service=photoshoot", permanent: true },
      { source: "/booking-retouching", destination: "/booking?service=photo-retouching", permanent: true },
      { source: "/service-consultation", destination: "/services/consultation", permanent: true },
      { source: "/service-events", destination: "/services/event-photography", permanent: true },
      { source: "/service-photoshoot", destination: "/services/photoshoot", permanent: true },
      { source: "/service-retouching", destination: "/services/photo-retouching", permanent: true },
      { source: "/service-page/photoshoot", destination: "/services/photoshoot", permanent: true },
      { source: "/service-page/photo-retouching", destination: "/services/photo-retouching", permanent: true },
      { source: "/service-page/event-photography", destination: "/services/event-photography", permanent: true },
      { source: "/service-page/creative-consultation", destination: "/services/consultation", permanent: true },
      { source: "/booking-calendar/photoshoot", destination: "/booking?service=photoshoot", permanent: true },
      { source: "/booking-calendar/photo-retouching", destination: "/booking?service=photo-retouching", permanent: true },
      { source: "/booking-calendar/event-photography", destination: "/booking?service=event-photography", permanent: true },
      { source: "/booking-calendar/consultation", destination: "/booking?service=consultation", permanent: true },
      { source: "/case-studies", destination: "/designs", permanent: true },
      { source: "/case-studies/:slug", destination: "/designs/:slug", permanent: true },
      { source: "/brands", destination: "/about", permanent: true },
      { source: "/gallery", destination: "/photography", permanent: true },
      { source: "/fd", destination: "/about", permanent: true },
      { source: "/privacy-policy", destination: "/legal/privacy", permanent: true },
      { source: "/terms-and-conditions", destination: "/legal/terms", permanent: true },
      { source: "/refund-return-policy", destination: "/legal/refund", permanent: true },
      { source: "/shipping-policy", destination: "/legal/shipping", permanent: true },
      { source: "/copyright-notice", destination: "/legal/copyright", permanent: true },
      { source: "/plans-pricing", destination: "/plans", permanent: true },
      { source: "/plans", destination: "/services", permanent: true },
      { source: "/web-design", destination: "/services", permanent: true },
      { source: "/gift-card", destination: "/loyalty", permanent: true },
      { source: "/referral", destination: "/loyalty", permanent: true },
      { source: "/partnerships", destination: "/contact", permanent: true },
      { source: "/nomadic-breed", destination: "/about", permanent: true },
      { source: "/dying-breed-crew", destination: "/about", permanent: true },
      { source: "/my-profile", destination: "/account/my-account", permanent: true },
      { source: "/model-archive/gallery", destination: "/model-archive", permanent: true },
      { source: "/model-archive/gallery/:model", destination: "/model-archive", permanent: true },
      // Old blog slugs (pre-timeline rewrite) -> closest new post, so previously
      // shared or indexed links never 404.
      { source: "/blog/behind-the-scenes-fd-mixer-vol-6", destination: "/blog/fall-2026-event-season", permanent: true },
      { source: "/blog/logo-design-trends-2026", destination: "/blog/2019-year-of-the-flyer", permanent: true },
      { source: "/blog/how-to-prepare-for-your-photoshoot", destination: "/blog/los-angeles-spring-2025", permanent: true },
      { source: "/blog/why-your-brand-needs-a-style-guide", destination: "/blog/2024-brands-and-29147-photos", permanent: true },
      { source: "/blog/event-photography-capturing-the-moment", destination: "/blog/2018-chicago-show-circuit", permanent: true },
      { source: "/blog/the-power-of-retouching", destination: "/blog/2021-archive-and-delivery", permanent: true },
      { source: "/blog/top-10-branding-trends-2026", destination: "/blog/2024-brands-and-29147-photos", permanent: true },
      { source: "/blog/why-your-business-needs-a-professional-website", destination: "/blog/inside-2026-wyz-design-rebuild", permanent: true },
      { source: "/blog/the-art-of-event-photography", destination: "/blog/fall-2026-event-season", permanent: true },
      { source: "/blog/custom-printing-from-concept-to-creation", destination: "/blog/2019-year-of-the-flyer", permanent: true },
      { source: "/blog/how-to-build-a-strong-social-media-presence", destination: "/blog/2026-year-in-review", permanent: true },
      { source: "/blog/freelance-designers-guide-to-client-management", destination: "/blog/wyz-design-founded-2022", permanent: true },
    ];
  },

  turbopack: {},
};

export default withSentryConfig(nextConfig, {
  org: "wyzdesign",
  project: "wyzdesign",
  silent: true,
  widenClientFileUpload: true,
  reactComponentAnnotation: { enabled: true },
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: true,
});
