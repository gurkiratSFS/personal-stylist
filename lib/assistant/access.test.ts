import {
  canAccessConversation,
  canAccessFeedback,
  canAccessMessage,
  isOwnedChatAttachmentPath,
} from "@/lib/assistant/access";

describe("assistant access", () => {
  it("allows owners only", () => {
    expect(canAccessConversation("u1", "u1")).toBe(true);
    expect(canAccessConversation("u1", "u2")).toBe(false);
    expect(canAccessMessage("u1", "u2")).toBe(false);
    expect(canAccessFeedback("u1", "u1")).toBe(true);
  });

  it("requires owned attachment paths", () => {
    expect(isOwnedChatAttachmentPath("u1", "u1/c/a.jpg")).toBe(true);
    expect(isOwnedChatAttachmentPath("u1", "u2/c/a.jpg")).toBe(false);
  });
});
