// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { cleanup, render } from "@testing-library/react";
import { danceGroupLd, localBusinessLd, eventLd } from "../src/lib/jsonld";
import JsonLd from "../src/components/JsonLd";
import { loadSchool, loadSite } from "../src/lib/content/load";
import TeamHome from "../src/app/(zh)/team/page";
import EnTeamHome from "../src/app/(en)/en/team/page";
import SchoolHome from "../src/app/(zh)/school/page";
import Rental from "../src/app/(zh)/school/rental/page";
import Location from "../src/app/(zh)/school/location/page";
import Workshop from "../src/app/(zh)/school/workshops/[slug]/page";

const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
afterEach(() => {
  cleanup();
  delete process.env.DRAFTS_DIR;
});
const ld = (c: HTMLElement) =>
  [...c.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!));

describe("jsonld builders", () => {
  const site = loadSite();
  it("danceGroupLd", () => {
    const j = danceGroupLd(site, "zh");
    expect(j["@context"]).toBe("https://schema.org");
    expect(j["@type"]).toBe("DanceGroup");
    expect(j.name).toBe("IP LOCKERS");
    expect(j.foundingDate).toBe("2009");
    expect(j.sameAs).toEqual([site.social.instagram, site.social.youtube]);
    expect(danceGroupLd(site, "en").inLanguage).toBe("en");
  });
  it("localBusinessLd", () => {
    const j = localBusinessLd(site);
    expect(j["@type"]).toBe("LocalBusiness");
    expect(j.name).toBe("IP LOCKERS Training Skool");
    expect(j.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "柳州街80號3樓",
      addressLocality: "萬華區",
      addressRegion: "台北市",
      addressCountry: "TW",
    });
    expect(j.telephone).toBe(site.phone);
    expect(j).not.toHaveProperty("legalName");
    expect(JSON.stringify(j)).not.toContain("62123463");
  });
  it("eventLd", () => {
    process.env.DRAFTS_DIR = fx("drafts-event");
    const w = loadSchool().workshops[0];
    const j = eventLd(w, site);
    expect(j["@type"]).toBe("Event");
    expect(j.name).toBe("範例研習");
    expect(j.startDate).toBe("2030-05-05T09:00:00+08:00");
    expect(j.endDate).toBe("2030-05-05T16:00:00+08:00");
    expect(j.location.address).toEqual(localBusinessLd(site).address);
    expect(j.offers?.price).toBe("1000");
    expect(j.offers?.priceCurrency).toBe("TWD");
  });
  it("omits time and offer fields when frontmatter lacks them", () => {
    process.env.DRAFTS_DIR = fx("drafts-event");
    const w = loadSchool().workshops.find((x) => x.slug === "2030-06-06-no-extras")!;
    const j = eventLd(w, site);
    expect(j.startDate).toBe("2030-06-06");
    expect(j).not.toHaveProperty("endDate");
    expect(j).not.toHaveProperty("offers");
  });
  it("no FAQPage anywhere", () => {
    expect(JSON.stringify(localBusinessLd(site))).not.toContain("FAQPage");
  });
});

describe("JsonLd component", () => {
  it("escapes < so content cannot break out of the script tag", () => {
    const { container } = render(<JsonLd data={{ a: "</script><script>alert(1)</script>" }} />);
    const raw = container.querySelector("script")!.innerHTML;
    expect(raw).not.toContain("</script>");
    expect(raw).not.toContain("<");
    expect(JSON.parse(container.querySelector("script")!.textContent!).a).toBe("</script><script>alert(1)</script>");
  });
});

describe("mounted on pages", () => {
  it("team home zh/en", () => {
    expect(ld(render(<TeamHome />).container)[0]["@type"]).toBe("DanceGroup");
    cleanup();
    const e = ld(render(<EnTeamHome />).container)[0];
    expect(e["@type"]).toBe("DanceGroup");
    expect(e.inLanguage).toBe("en");
  });
  it("school home, rental, location", () => {
    for (const P of [SchoolHome, Rental, Location]) {
      const j = ld(render(<P />).container);
      expect(j.map((x) => x["@type"])).toEqual(["LocalBusiness"]);
      cleanup();
    }
  });
  it("workshop page emits Event only for a real slug", async () => {
    process.env.DRAFTS_DIR = fx("drafts-event");
    const real = await Workshop({ params: Promise.resolve({ slug: "2030-05-05-sample-workshop" }) });
    expect(ld(render(real).container).map((x) => x["@type"])).toEqual(["Event"]);
    cleanup();
    const ph = await Workshop({ params: Promise.resolve({ slug: "_placeholder" }) });
    expect(ld(render(ph).container)).toEqual([]);
  });
});
