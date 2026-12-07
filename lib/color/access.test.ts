import {
  canAccessColorJob,
  canAccessColorProfile,
  isOwnedColorPhotoPath,
} from "@/lib/color/access";

describe("color access", () => {
  it("allows a user to access their own profile and job", () => {
    expect(canAccessColorProfile("user-a", "user-a")).toBe(true);
    expect(canAccessColorJob("user-a", "user-a")).toBe(true);
  });

  it("blocks cross-user access", () => {
    expect(canAccessColorProfile("user-a", "user-b")).toBe(false);
    expect(canAccessColorJob("user-a", "user-b")).toBe(false);
  });

  it("requires storage paths under the owner folder", () => {
    expect(isOwnedColorPhotoPath("user-a", "user-a/photo/id.jpg")).toBe(true);
    expect(isOwnedColorPhotoPath("user-a", "user-b/photo/id.jpg")).toBe(false);
  });
});
