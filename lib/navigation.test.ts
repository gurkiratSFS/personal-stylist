import {
  moduleStatus,
  PRIMARY_NAV_ITEMS,
  UPCOMING_NAV_ITEMS,
} from "@/lib/navigation";

describe("moduleStatus", () => {
  it("marks primary destinations as open", () => {
    expect(moduleStatus("/home")).toBe("open");
    expect(moduleStatus("/analyze")).toBe("open");
    expect(moduleStatus("/wardrobe")).toBe("open");
    expect(moduleStatus("/color")).toBe("open");
    expect(moduleStatus("/grooming")).toBe("open");
    expect(moduleStatus("/habits")).toBe("open");
    expect(moduleStatus("/discover")).toBe("open");
    expect(moduleStatus("/profile")).toBe("open");
  });

  it("marks unfinished destinations as pending", () => {
    expect(moduleStatus("/shopping")).toBe("pending");
    expect(moduleStatus("/assistant")).toBe("pending");
  });

  it("marks an unknown path as unknown", () => {
    expect(moduleStatus("/not-a-module")).toBe("unknown");
  });
});

describe("nav groups", () => {
  it("keeps shipped modules in primary chrome including Discover", () => {
    expect(PRIMARY_NAV_ITEMS.map((item) => item.href)).toEqual([
      "/home",
      "/analyze",
      "/wardrobe",
      "/color",
      "/grooming",
      "/habits",
      "/discover",
      "/profile",
    ]);
    expect(PRIMARY_NAV_ITEMS.every((item) => item.available)).toBe(true);
  });

  it("parks remaining roadmap phases under Coming next", () => {
    expect(UPCOMING_NAV_ITEMS.map((item) => [item.href, item.phase])).toEqual([
      ["/shopping", 9],
      ["/assistant", 10],
    ]);
    expect(UPCOMING_NAV_ITEMS.every((item) => !item.available)).toBe(true);
  });
});
