import { deriveConversationTitle } from "@/lib/assistant/title";

describe("deriveConversationTitle", () => {
  it("returns New chat for empty input", () => {
    expect(deriveConversationTitle("   ")).toBe("New chat");
  });

  it("labels outfit questions", () => {
    expect(
      deriveConversationTitle(
        "Hey can you tell me what should I wear to a client dinner?",
      ),
    ).toMatch(/Outfit/i);
  });

  it("labels wardrobe questions", () => {
    expect(
      deriveConversationTitle("What do I have in my wardrobe for jeans?"),
    ).toBe("Wardrobe check");
  });

  it("labels color questions", () => {
    expect(deriveConversationTitle("Help me with my color palette")).toBe(
      "Color advice",
    );
  });

  it("cleans filler and title-cases a freeform ask", () => {
    const title = deriveConversationTitle(
      "please help me find a quiet luxury jacket under budget",
    );
    expect(title.toLowerCase()).not.toContain("please");
    expect(title.length).toBeLessThanOrEqual(48);
  });

  it("truncates long messages at a word boundary", () => {
    const title = deriveConversationTitle(
      "I need advice about layering soft tailoring pieces for humid summer evenings when I also have a late meeting",
    );
    expect(title.length).toBeLessThanOrEqual(48);
    expect(title.endsWith(" ")).toBe(false);
  });
});
