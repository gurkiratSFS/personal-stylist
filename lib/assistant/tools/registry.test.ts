jest.mock("ai", () => ({
  tool: (definition: unknown) => definition,
}));

import {
  ASSISTANT_TOOL_NAMES,
  assertKnownTool,
  createAssistantTools,
  invokeAssistantToolForTests,
} from "@/lib/assistant/tools/registry";

describe("assistant tool registry", () => {
  it("exposes the full allowlist", () => {
    const tools = createAssistantTools("user-1");
    for (const name of ASSISTANT_TOOL_NAMES) {
      expect(tools[name]).toBeDefined();
      expect(typeof tools[name].execute).toBe("function");
    }
    expect(ASSISTANT_TOOL_NAMES).toHaveLength(30);
  });

  it("rejects unknown tools", () => {
    expect(() => assertKnownTool("drop_all_tables")).toThrow(/Unknown tool/);
  });

  it("navigate_to_page refuses unknown routes", async () => {
    const result = (await invokeAssistantToolForTests(
      "user-1",
      "navigate_to_page",
      { href: "/admin/secret" },
    )) as { ok: boolean; error?: string };

    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/not available/i);
  });

  it("navigate_to_page allows live app routes", async () => {
    const result = (await invokeAssistantToolForTests(
      "user-1",
      "navigate_to_page",
      { href: "/shopping" },
    )) as {
      ok: boolean;
      href?: string;
      offerNavigation?: boolean;
      label?: string;
    };

    expect(result.ok).toBe(true);
    expect(result.href).toBe("/shopping");
    expect(result.offerNavigation).toBe(true);
    expect(result.label).toBe("Shopping");
  });

  it("remove_wardrobe_item refuses without confirm", async () => {
    const result = (await invokeAssistantToolForTests(
      "user-1",
      "remove_wardrobe_item",
      { item_id: "00000000-0000-4000-8000-000000000001", confirm: false },
    )) as { ok: boolean; needs_confirm?: boolean };

    expect(result.ok).toBe(false);
    expect(result.needs_confirm).toBe(true);
  });
});
