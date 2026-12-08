import {
  canAccessGroomingJob,
  canAccessGroomingSession,
  isOwnedGroomingPhotoPath,
  isOwnedGroomingPreviewPath,
} from "@/lib/grooming/access";

describe("grooming access", () => {
  it("allows only the owner", () => {
    expect(canAccessGroomingSession("u1", "u1")).toBe(true);
    expect(canAccessGroomingSession("u1", "u2")).toBe(false);
    expect(canAccessGroomingJob("u1", "u1")).toBe(true);
  });

  it("checks storage path prefixes", () => {
    expect(isOwnedGroomingPhotoPath("u1", "u1/face.jpg")).toBe(true);
    expect(isOwnedGroomingPhotoPath("u1", "u2/face.jpg")).toBe(false);
    expect(
      isOwnedGroomingPreviewPath("u1", "grooming-previews/u1/hero.png"),
    ).toBe(true);
    expect(
      isOwnedGroomingPreviewPath("u1", "grooming-previews/u2/hero.png"),
    ).toBe(false);
  });
});
