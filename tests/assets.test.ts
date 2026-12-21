import { describe, expect, it } from "vitest";
import { absoluteAssetUrl, assetUrl } from "../src/lib/assets";
import { pageMetadata } from "../src/lib/seo";

describe("asset urls", () => {
  it("assetUrl is root-relative", () => {
    expect(assetUrl("assets/img/x.jpg")).toBe("/assets/img/x.jpg");
    expect(assetUrl("/assets/img/x.jpg")).toBe("/assets/img/x.jpg");
  });
  it("absoluteAssetUrl joins BASE_URL with a slash", () => {
    expect(absoluteAssetUrl("assets/img/x.jpg")).toBe("https://iplockers.net/assets/img/x.jpg");
  });
  it("pageMetadata uses the absolute asset url", () => {
    const m = pageMetadata("team", { title: "t", description: "d", lang: "zh", image: "assets/img/x.jpg" });
    expect(JSON.stringify(m.openGraph)).toContain("https://iplockers.net/assets/img/x.jpg");
  });
});
