import { describe, it, expect } from "vitest";
import sitemap from "@/app/sitemap";
import { ROUTES, SITE_URL } from "@/lib/site/routes";
import { FAQS } from "@/lib/site/faq";
import { buildLlmsTxt } from "@/lib/site/llms";
import {
  breadcrumbLd, faqPageLd, organizationLd, serializeLd, softwareApplicationLd, websiteLd, SAME_AS,
} from "@/lib/site/structured-data";
import { modelsByMemory, DEFAULT_MODEL } from "@/lib/site/models";
import curated from "@/lib/models/curated-models.json";

describe("sitemap", () => {
  const entries = sitemap();
  it("lists every route once with an absolute https URL", () => {
    expect(entries).toHaveLength(ROUTES.length);
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) expect(u.startsWith(SITE_URL)).toBe(true);
    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/for/lawyers`);
  });
});

describe("structured data", () => {
  it("organization and website reference each other by @id", () => {
    const org = organizationLd();
    expect(org["@type"]).toBe("Organization");
    expect(org.sameAs).toEqual(SAME_AS);
    expect(websiteLd().publisher["@id"]).toBe(org["@id"]);
  });

  it("software application is free, MIT and links to /download", () => {
    const app = softwareApplicationLd();
    expect(app.offers.price).toBe("0");
    expect(app.isAccessibleForFree).toBe(true);
    expect(app.downloadUrl).toBe(`${SITE_URL}/download`);
    expect(app.license).toMatch(/MIT/);
  });

  it("FAQPage mirrors the FAQ list", () => {
    const ld = faqPageLd(FAQS);
    expect(ld.mainEntity).toHaveLength(FAQS.length);
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe(FAQS[0].answer);
  });

  it("breadcrumbs are numbered from 1 with absolute URLs", () => {
    const ld = breadcrumbLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]);
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1].item).toBe(`${SITE_URL}/faq`);
  });

  it("serialization is valid JSON and cannot close the script tag", () => {
    const out = serializeLd({ text: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).text).toBe("</script><script>alert(1)</script>");
  });
});

describe("llms.txt", () => {
  const txt = buildLlmsTxt();
  it("follows the llms.txt shape", () => {
    expect(txt.startsWith("# Spectraverse\n")).toBe(true);
    expect(txt).toMatch(/^> .+/m);
    expect(txt).toContain("## Pages");
  });
  it("links every page except the homepage and includes every FAQ", () => {
    for (const r of ROUTES.filter((x) => x.path !== "/")) expect(txt).toContain(`${SITE_URL}${r.path}`);
    for (const f of FAQS) expect(txt).toContain(f.question);
  });
});

describe("modelsByMemory", () => {
  const tiers = modelsByMemory();
  it("puts every curated model in exactly one tier", () => {
    const all = tiers.flatMap((t) => t.models.map((m) => m.value));
    expect(all.sort()).toEqual(curated.models.map((m) => m.value).sort());
  });
  it("sorts tiers by memory and models by download size", () => {
    const mem = tiers.map((t) => t.memoryGB);
    expect(mem).toEqual([...mem].sort((a, b) => a - b));
    for (const t of tiers) {
      const sizes = t.models.map((m) => m.sizeGB);
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
      for (const m of t.models) expect(m.minMemoryGB).toBe(t.memoryGB);
    }
  });
  it("handles an empty list and does not mutate input", () => {
    expect(modelsByMemory([])).toEqual([]);
    const input = [...curated.models];
    modelsByMemory(input);
    expect(input.map((m) => m.value)).toEqual(curated.models.map((m) => m.value));
  });
  it("resolves the default model from the JSON", () => {
    expect(DEFAULT_MODEL?.value).toBe(curated.defaultModel);
  });
});
