/**
 * Accessibility + mobile regression gate (board task 6).
 *
 * Locks the invariants that earlier audits fixed so they cannot silently regress:
 *  - every revenue route keeps its page + loading + error files
 *  - the shared loading/error states stay accessible (roles, live region, labels)
 *  - rendered components pass axe-core with no serious/critical violations
 *  - the shipped mobile fixes (cart stacking, cookie clear-zone, webkit flip
 *    parity) are still present in source
 *
 * Runs under the existing vitest + jsdom setup; no new dependencies.
 */
import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import axe from "axe-core";

import RouteLoading from "@/components/RouteLoading";
import RouteErrorState from "@/components/RouteErrorState";
import { DESIGN_CATEGORIES } from "@/lib/data/design-galleries";
import { EVENT_GALLERIES, EVENT_KEYS } from "@/lib/data/event-galleries";
import { bundleDiscountCents } from "@/lib/bundles";
import MODEL_GALLERIES from "@/lib/data/model-galleries.json";

vi.mock("@/lib/errorTracker", () => ({ trackError: vi.fn() }));

const ROOT = process.cwd();
const srcPath = (...p: string[]) => path.join(ROOT, "src", ...p);
const read = (...p: string[]) => fs.readFileSync(srcPath(...p), "utf8");

/**
 * Read a route as its page.tsx plus every sibling `_components/*` file.
 *
 * Several oversized pages were split (booking, printing, photography,
 * photobook): the markup a lock cares about may live in either half, so
 * route-level assertions read both. Keeps the invariant unchanged while the
 * file layout moves.
 */
const readRoute = (...segments: string[]) => {
  const dir = srcPath("app", ...segments);
  const files = [path.join(dir, "page.tsx")];
  const local = path.join(dir, "_components");
  if (fs.existsSync(local)) {
    for (const name of fs.readdirSync(local)) {
      if (/\.(ts|tsx)$/.test(name)) files.push(path.join(local, name));
    }
  }
  return files.map((f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "")).join("\n");
};

const REVENUE_ROUTES = ["booking", "services", "merch", "contact", "plans"];

describe("route contract: revenue routes keep page + loading + error", () => {
  for (const route of REVENUE_ROUTES) {
    it(`/${route} ships page.tsx, loading.tsx and error.tsx`, () => {
      for (const file of ["page.tsx", "loading.tsx", "error.tsx"]) {
        expect(fs.existsSync(srcPath("app", route, file)), `${route}/${file} missing`).toBe(true);
      }
    });

    it(`/${route}/error.tsx is a client boundary that accepts reset`, () => {
      const src = read("app", route, "error.tsx");
      expect(src).toMatch(/^"use client"/m);
      expect(src).toMatch(/reset/);
      expect(src).toMatch(/RouteErrorState/);
    });
  }

  it("keeps the app-level error and not-found boundaries", () => {
    expect(fs.existsSync(srcPath("app", "error.tsx"))).toBe(true);
    expect(fs.existsSync(srcPath("app", "global-error.tsx"))).toBe(true);
    expect(fs.existsSync(srcPath("app", "not-found.tsx"))).toBe(true);
  });
});

describe("shared state accessibility", () => {
  it("loading state is a polite live region with an accessible message", () => {
    render(<RouteLoading title="booking calendar" variant="calendar" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText(/loading booking calendar/i)).toBeInTheDocument();
  });

  it("error state is an alert with a labelled retry and a home link", () => {
    render(<RouteErrorState title="Merch" error={new Error("boom")} reset={() => {}} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /go home/i })).toHaveAttribute("href", "/home");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});

async function axeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom has no layout/rendering, so colour-contrast cannot be evaluated here.
      "color-contrast": { enabled: false },
    },
  });
  return results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
}

describe("axe-core: rendered surfaces have no serious/critical violations", () => {
  it("RouteErrorState", async () => {
    const { container } = render(
      <RouteErrorState title="Plans" error={new Error("boom")} reset={() => {}} />
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("RouteLoading (cards)", async () => {
    const { container } = render(<RouteLoading title="services" variant="cards" />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("mobile regression locks (source-level)", () => {
  it("ScrollToTop stacks above the cart and watches the cookie dialog", () => {
    const src = read("components", "ScrollToTop.tsx");
    expect(src).toMatch(/useCart/);
    expect(src).toMatch(/bottom-24/);
    expect(src).toMatch(/data-chat-avoid/);
    expect(src).toMatch(/MutationObserver/);
  });

  it("CookieBanner tags itself data-chat-avoid", () => {
    expect(read("components", "CookieBanner.tsx")).toMatch(/data-chat-avoid/);
  });

  it("flip cards carry the -webkit backface prefix on every audited page", () => {
    const prefix = /Webkit(BackfaceVisibility|TransformStyle)|-webkit-(backface-visibility|transform-style)/;
    for (const route of ["home", "services", "printing", "photography", "plans", "web-design"]) {
      expect(readRoute(route), `${route} missing -webkit prefix`).toMatch(prefix);
    }
  });

  it("merch empty catalog resolves to a real empty state, not an endless skeleton", () => {
    const src = read("app", "merch", "page.tsx");
    expect(src).toMatch(/usePrintfulCatalog/);
    expect(src).toMatch(/New pieces are coming soon/);
    // The shared catalog hook owns the loaded state (the inline
    // setCatalogStatus moved out of the page when the oversized file was
    // split), so lock the real empty-state transition there too.
    const hook = read("hooks", "usePrintfulCatalog.ts");
    expect(hook).toMatch(/setCatalogStatus\("loaded"\)/);
  });
});

describe("splash mobile policy", () => {
  const splash = () => read("components", "SplashVariants.tsx");

  it("excludes cursor-oriented variants from the mobile set", () => {
    const src = splash();
    for (const name of ["Spotlight", "Duotone", "GrainReveal", "CursorRibbon"]) {
      expect(src, `${name} must be mobile:false`).toMatch(new RegExp(`Comp:\\s*${name}\\b[^}]*mobile:\\s*false`));
    }
  });

  it("ships tilt-first mobile variants and marks them eligible", () => {
    const src = splash();
    for (const name of ["TiltLevel", "TiltSheen"]) {
      expect(src, `${name} must be mobile:true`).toMatch(new RegExp(`Comp:\\s*${name}\\b[^}]*mobile:\\s*true`));
    }
  });

  it("RandomSplash filters by touch input and never gates on permission", () => {
    expect(splash()).toMatch(/pickVariant\(isTouchPrimary\(\)\)/);
    expect(splash(), "no blocking tilt gate on mobile").not.toMatch(/Tap to enable tilt/);
  });

  it("mobile splash animates continuously without input", () => {
    const hook = read("hooks", "useSplashPointer.ts");
    expect(hook, "touch devices get an autonomous drift").toMatch(/gyroActive/);
    expect(hook).toMatch(/Math\.sin\(t/);
  });

  it("requests device-orientation on the first user gesture (iOS gate)", () => {
    const gyro = read("hooks", "useGyroPermission.ts");
    expect(gyro).toMatch(/pointerdown/);
    expect(gyro).toMatch(/touchstart/);
    expect(gyro).toMatch(/requestPerm\(\)/);
  });

  it("shares one motion permission request across hook instances (iOS race)", () => {
    const gyro = read("hooks", "useGyroPermission.ts");
    expect(gyro, "must dedupe to a single permission promise").toMatch(/permissionPromise/);
    expect(gyro).toMatch(/requestOrientationPermission/);
  });
});

describe("page section order", () => {
  it("contact renders the brand-audit lead magnet last (K15)", () => {
    const src = read("app", "contact", "page.tsx");
    const partners = src.indexOf("<PartnershipsPage");
    const lead = src.indexOf("<LeadMagnet");
    expect(partners, "PartnershipsPage missing").toBeGreaterThan(-1);
    expect(lead, "LeadMagnet missing").toBeGreaterThan(-1);
    expect(lead, "LeadMagnet must render after PartnershipsPage").toBeGreaterThan(partners);
  });
});

describe("splash entry", () => {
  it("auto-advancing loader on /: no click-to-enter gate, tap or key skips", () => {
    // 2026-12-21: the old click-through "Enter Site" splash was replaced by
    // six auto-timed loading screens (LoadingScreens.tsx). Entry no longer
    // waits on input; the loader resolves on its own around 2.6s, and a
    // tap/click or any key skips straight through.
    const root = read("components", "HomeEntry.tsx");
    // 2026-12-24: the loader's onDone now marks the brand animation finished;
    // reveal waits for real homepage readiness (hero video + first carousel)
    // before finish(), with tap/key still skipping straight through.
    expect(root).toMatch(/<RandomLoader onDone=\{\(\) => setAnimDone\(true\)\} \/>/);
    expect(root).toMatch(/allRegisteredReady/);
    expect(root).toMatch(/<ReadinessProvider>/);
    expect(root).toMatch(/const skip = \(\) => finish\(\)/);
    expect(root).toMatch(/window\.addEventListener\("keydown", skip\)/);
    expect(fs.existsSync(srcPath("components", "splash", "LoadingScreens.tsx"))).toBe(true);
    const loaders = read("components", "splash", "LoadingScreens.tsx");
    expect(loaders).toMatch(/export function RandomLoader/);
    expect(loaders).toMatch(/useAutoDone/);
    expect(loaders).not.toMatch(/Enter Site/);
  });
});

describe("preview routes", () => {
  it("internal splash previews are noindexed", () => {
    for (const route of ["mobile-splash", "splash-showcase", "splash-gallery", "splash"]) {
      const src = read("app", route, "layout.tsx");
      expect(src, `${route} must be noindex`).toMatch(/robots:\s*\{\s*index:\s*false/);
    }
  });
});

describe("image sizing", () => {
  it("h-full images are not defeated by the preflight height:auto reset", () => {
    expect(read("app", "globals.css")).toMatch(/img\.h-full\s*\{[\s\S]*?height:\s*100%\s*!important/);
  });
});

describe("photography delivery", () => {
  it("allows the catalog origin through Next Image and both image CSP policies", () => {
    const config = read("..", "next.config.ts");
    const origin = "ccznkpcmpadgftqhwvdx.supabase.co";
    expect(config).toMatch(new RegExp(`hostname: "${origin}"`));
    expect(config.match(new RegExp(`img-src[^\"]*${origin}`, "g"))).toHaveLength(2);
    expect(config).not.toMatch(/img-src[^\"]*https:\/\/\*\.supabase\.co/);
  });
});

describe("carousel scale", () => {
  it("image carousels use full, uncropped dimensions (fixed height, auto width)", () => {
    // 2026-11 (opencode batch): carousels moved from fixed-width cards
    // (which cropped images) to fixed-height / auto-width frames with
    // object-contain, so each image renders at its true dimensions with no
    // top/bottom letterbox gaps. designs and events now size by height only;
    // home, photography and the category rows kept their explicit widths.
    // designs: carousel delegated to SmoothCarousel (HomeCarousels) which uses
    // uncropped fixed-height / auto-width: h-full w-auto max-w-none
    expect(read("components", "home", "HomeCarousels.tsx")).toMatch(/h-full\s+w-auto\s+max-w-none/);
    expect(read("components", "home", "HomeCarousels.tsx")).toMatch(/md:h-\[529px\]/);
    expect(read("components", "photography", "PhotographyModals.tsx")).toMatch(/max-w-\[90vw\]/);
    expect(read("components", "PhotographyCategoryRows.tsx")).toMatch(/lg:h-\[476px\]/);
    expect(read("components", "events", "EventsVideo.tsx")).toMatch(/max-w-\[80vw\]/);
  });
});

describe("flip cards", () => {
  it("every flipping card guards the focus+click tap race", () => {
    for (const route of ["plans", "photography", "services", "printing"]) {
      expect(readRoute(route), `${route} missing justFocusedRef`).toMatch(/justFocusedRef/);
    }
  });
});

describe("service forms", () => {
  it("ships the adaptive form on every service page", () => {
    for (const route of ["services", "printing", "photography", "web-design", "events"]) {
      expect(readRoute(route), `${route} missing ServiceForm`).toMatch(/ServiceForm/);
    }
  });

  it("supports file uploads through the private intake route", () => {
    expect(fs.existsSync(srcPath("app", "api", "upload", "intake", "route.ts"))).toBe(true);
    const intake = read("app", "api", "upload", "intake", "route.ts");
    expect(intake).toMatch(/public: false/);
    expect(read("components", "DynamicForm.tsx")).toMatch(/field\.type === "file"/);
    expect(read("components", "DynamicForm.tsx")).toMatch(/api\/upload\/intake/);
  });
});

describe("brand positioning", () => {
  it("keeps the locked 2026 model", () => {
    const brands = read("lib", "brands.ts");
    expect(brands, "Nomadic Breed must not be the mobile arm").not.toMatch(/mobile arm/i);
    expect(brands, "Dying Breed Crew must not be the community arm").not.toMatch(/community and clothing arm/i);
    expect(brands).toMatch(/independent magazine/i);
    expect(brands).toMatch(/January 2022/i);
    const nomadic = read("app", "nomadic-breed", "page.tsx");
    expect(nomadic).not.toMatch(/mobile arm|Pop-Up Shoots|Touring Event Coverage/i);
  });
});

describe("merch bundle", () => {
  it("takes 10% off only when 2+ distinct products are in the cart", () => {
    const a = { productId: 1, unitPriceCents: 3000, quantity: 1 };
    const b = { productId: 2, unitPriceCents: 2000, quantity: 1 };
    expect(bundleDiscountCents([a])).toBe(0);
    expect(bundleDiscountCents([{ ...a, quantity: 2 }])).toBe(0);
    expect(bundleDiscountCents([a, b])).toBe(500);
    expect(bundleDiscountCents([a, b, b])).toBe(700);
  });
});

describe("model galleries", () => {
  it("serves curated Supabase galleries even without a MinIO mapping", () => {
    const src = read("app", "api", "album-images", "route.ts");
    expect(src, "curated gallery must count as a model album").toMatch(/curated\.length > 0/);
    expect(src).toMatch(/const isModel/);
  });
});

describe("design gallery", () => {
  it("ships all three categories with items, unique sources and subcategories", () => {
    expect(Object.keys(DESIGN_CATEGORIES).sort()).toEqual(["cover-art", "flyers", "logos"]);
    for (const [key, cat] of Object.entries(DESIGN_CATEGORIES)) {
      expect(cat.items.length, `${key} too small`).toBeGreaterThan(40);
      const srcs = cat.items.map((i) => i.src);
      expect(new Set(srcs).size, `${key} has duplicate sources`).toBe(srcs.length);
      expect(srcs.every((s) => s.startsWith("/images/designs/")), `${key} bad source path`).toBe(true);
      expect(cat.items.every((i) => i.title.trim() && i.sub.trim()), `${key} empty title/sub`).toBe(true);
      expect(new Set(cat.items.map((i) => i.sub)).size, `${key} needs subcategories`).toBeGreaterThan(1);
    }
  });

  it("exposes the routes and links from the designs page", () => {
    expect(fs.existsSync(srcPath("app", "designs", "gallery", "page.tsx"))).toBe(true);
    expect(fs.existsSync(srcPath("app", "designs", "gallery", "[category]", "page.tsx"))).toBe(true);
    const designs = read("app", "designs", "page.tsx");
    for (const cat of ["cover-art", "logos", "flyers"]) {
      expect(designs, `designs page must link ${cat}`).toContain(`/designs/gallery/${cat}`);
    }
    expect(designs).toContain("/designs/gallery");
  });
});

describe("event and model galleries", () => {
  it("event galleries have items and unique sources", () => {
    expect(EVENT_KEYS.length).toBeGreaterThan(10);
    for (const key of EVENT_KEYS) {
      const g = EVENT_GALLERIES[key];
      expect(g.images.length, key).toBeGreaterThan(0);
      expect(new Set(g.images).size, key).toBe(g.images.length);
      expect(g.slug, key).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("model galleries have items and unique sources", () => {
    const entries = Object.entries(MODEL_GALLERIES as Record<string, string[]>);
    expect(entries.length).toBeGreaterThan(80);
    for (const [name, images] of entries) {
      expect(images.length, name).toBeGreaterThan(0);
      expect(new Set(images).size, name).toBe(images.length);
    }
  });

  it("routes and entry links exist", () => {
    expect(fs.existsSync(srcPath("app", "events", "gallery", "page.tsx"))).toBe(true);
    expect(fs.existsSync(srcPath("app", "events", "gallery", "[event]", "page.tsx"))).toBe(true);
    // Galleries index merged into the model archive page (2026-12-12): the
    // separate /model-archive/gallery route is gone, old links redirect.
    expect(fs.existsSync(srcPath("app", "model-archive", "gallery", "page.tsx"))).toBe(false);
    expect(read("app", "events", "page.tsx")).toContain("/events/gallery");
    expect(read("app", "model-archive", "page.tsx")).not.toContain("/model-archive/gallery");
  });
});

describe("pricing canon", () => {
  it("plans match the approved catalog and are monthly only", () => {
    const plans = read("app", "plans", "page.tsx");
    for (const [name, price] of [["Starter Pack", "$250"], ["Business Boost", "$500"], ["Pro Plus", "$750"], ["Ultimate Suite", "$1,000"]] as const) {
      expect(plans, `${name} price`).toMatch(new RegExp(`name: "${name}", price: "${price.replace("$", "\\$")}"`));
    }
    expect(plans).toMatch(/auto-renew monthly/);
    expect(plans).not.toMatch(/quarterly/i);
  });

  it("services + booking carry the canon graphic-design and retouching prices", () => {
    const catalog = read("lib", "service-catalog.ts");
    expect(catalog).toMatch(/name: "Graphic Design"[\s\S]*?priceLabel: "\$150"/);
    expect(catalog).toMatch(/name: "Photo Retouching"[\s\S]*?priceLabel: "from \$5"/);
    expect(read("app", "services", "page.tsx")).toContain("SERVICES.map");
    expect(readRoute("booking"), "booking must use the shared service catalog").toContain("service-catalog");
  });
});
