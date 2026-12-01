import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { ROUTES, AUDIENCES, SITE_URL, absoluteUrl, getRoute } from "@/lib/site/routes";
import { AUDIENCE_PAGES } from "@/lib/site/audiences";
import { FAQS } from "@/lib/site/faq";
import curated from "@/lib/models/curated-models.json";

const root = path.resolve(__dirname, "../..");
const read = (p: string) => readFileSync(path.join(root, p), "utf8");

function pageFileFor(routePath: string): string {
  if (routePath === "/") return "app/page.tsx";
  if (routePath.startsWith("/for/")) return "app/for/[slug]/page.tsx";
  return `app${routePath}/page.tsx`;
}

const MARKETING_FILES = [
  "lib/site/routes.ts",
  "lib/site/faq.ts",
  "lib/site/audiences.ts",
  "lib/site/llms.ts",
  "components/marketing/PageShell.tsx",
  ...new Set(ROUTES.map((r) => pageFileFor(r.path))),
];

describe("site routes", () => {
  it("has unique paths, titles and descriptions", () => {
    for (const key of ["path", "title", "description"] as const) {
      const values = ROUTES.map((r) => r[key]);
      expect(new Set(values).size, `duplicate ${key}`).toBe(values.length);
    }
  });

  it.each(ROUTES)("$path has a search-friendly title and description", (r) => {
    // The layout template appends " | Spectraverse" to every page except the homepage.
    const rendered = r.path === "/" ? r.title : `${r.title} | Spectraverse`;
    expect(rendered.length).toBeLessThanOrEqual(60);
    if (r.path !== "/") expect(r.title, "brand is added by the template").not.toMatch(/Spectraverse/);
    expect(r.description.length).toBeGreaterThanOrEqual(70);
    expect(r.description.length).toBeLessThanOrEqual(160);
    expect(r.priority).toBeGreaterThan(0);
    expect(r.priority).toBeLessThanOrEqual(1);
  });

  it.each(ROUTES)("$path has a page file", (r) => {
    expect(existsSync(path.join(root, pageFileFor(r.path)))).toBe(true);
  });

  it("has a route and content for every audience, and no extra audience routes", () => {
    const forRoutes = ROUTES.filter((r) => r.path.startsWith("/for/")).map((r) => r.path.slice(5));
    expect(forRoutes.sort()).toEqual([...AUDIENCES].sort());
    for (const a of AUDIENCES) {
      expect(AUDIENCE_PAGES[a].slug).toBe(a);
      expect(AUDIENCE_PAGES[a].useCases.length).toBeGreaterThanOrEqual(3);
      expect(AUDIENCE_PAGES[a].caveats.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("every static page under app/ that is public is listed in ROUTES", () => {
    const skip = new Set(["(chat)", "api", "components", "for", "llms.txt"]);
    const dirs = readdirSync(path.join(root, "app")).filter(
      (d) => !skip.has(d) && statSync(path.join(root, "app", d)).isDirectory()
    );
    for (const d of dirs) {
      if (existsSync(path.join(root, "app", d, "page.tsx"))) {
        expect(ROUTES.map((r) => r.path), `app/${d} missing from ROUTES`).toContain(`/${d}`);
      }
    }
  });

  it("builds absolute URLs and rejects unknown routes", () => {
    expect(absoluteUrl("/")).toBe(SITE_URL);
    expect(absoluteUrl("/faq")).toBe(`${SITE_URL}/faq`);
    expect(() => getRoute("/nope")).toThrow(/Unknown route/);
  });
});

describe("page metadata wiring", () => {
  it.each(ROUTES.filter((r) => r.path !== "/" && !r.path.startsWith("/for/")))(
    "$path page uses getRoute for its metadata and canonical",
    (r) => {
      const src = read(pageFileFor(r.path));
      expect(src).toContain(`getRoute("${r.path}")`);
      expect(src).toMatch(/alternates:\s*{\s*canonical:\s*route\.path\s*}/);
    }
  );

  it("audience pages are statically generated and 404 on unknown slugs", () => {
    const src = read("app/for/[slug]/page.tsx");
    expect(src).toContain("export const dynamicParams = false");
    expect(src).toContain("notFound()");
    expect(src).toContain("canonical: route.path");
  });
});

describe("copy rules (voice and literal privacy claims)", () => {
  const banned = [
    /revolutionary/i, /game[- ]changer/i, /\bunlock/i, /supercharge/i, /fast-paced world/i,
    /zero telemetry/i, /100% secure/i, /military[- ]grade/i, /guarantee/i,
    /\b(is|are|fully)\s+(HIPAA|GDPR)[- ]?(compliant|certified)/i,
    /trusted by/i, /testimonial/i,
  ];
  it.each(MARKETING_FILES)("%s has no banned phrases", (f) => {
    const src = read(f);
    for (const re of banned) expect(src, `${f} matches ${re}`).not.toMatch(re);
  });

  it("clinician page says it is not a medical device and does not claim compliance", () => {
    const text = JSON.stringify(AUDIENCE_PAGES.doctors);
    expect(text).toMatch(/not a medical device/);
    expect(text).toMatch(/does not make a tool HIPAA/);
  });

  it("lawyer page tells readers to verify output", () => {
    expect(JSON.stringify(AUDIENCE_PAGES.lawyers)).toMatch(/Check every citation/);
  });
});

describe("internal links", () => {
  const known = new Set([...ROUTES.map((r) => r.path), "/chat"]);
  it.each(MARKETING_FILES.concat(["components/footer.tsx", "app/components/ui/Navigation.tsx"]))(
    "%s only links to pages that exist",
    (f) => {
      const src = read(f);
      const hrefs = [...src.matchAll(/(?:href|path)[=:]\s*[{]?\s*["'`](\/[^"'`#?]*)/g)].map((m) => m[1]);
      for (const h of hrefs) {
        if (h === "/" || h.includes("${")) continue; // generated paths are checked against AUDIENCES above
        expect(known, `${f} links to ${h}`).toContain(h);
      }
    }
  );
});

describe("FAQ", () => {
  it("has unique questions and plain-text answers", () => {
    expect(new Set(FAQS.map((f) => f.question)).size).toBe(FAQS.length);
    for (const f of FAQS) {
      expect(f.question.endsWith("?")).toBe(true);
      expect(f.answer).not.toMatch(/<[a-z]/i);
      expect(f.answer.length).toBeGreaterThan(40);
    }
  });

  it("derives the minimum memory from curated-models.json", () => {
    const min = Math.min(...curated.models.map((m) => m.minMemoryGB));
    expect(FAQS.find((f) => f.question === "What do I need to run it?")!.answer).toContain(`${min} GB`);
  });

  it("does not hard-code curated model ids", () => {
    const src = read("lib/site/faq.ts");
    for (const m of curated.models) expect(src).not.toContain(`"${m.value}"`);
  });
});
