import {
  groomingRoutineItemSchema,
  normalizeGroomingSuggestPayload,
  parseGroomingSuggestReport,
  startGroomingSuggestSchema,
} from "@/lib/grooming/schemas";
import { containsDiagnosticLanguage } from "@/lib/grooming/errors";

const validReport = {
  summary: "A clean short cut with light texture suits your facial proportions.",
  confidence: "medium",
  barber_card: {
    ask_for: ["Short textured crop", "Tapered sides"],
    clipper_notes: "Use a #2 on the sides if available.",
    maintenance: "Trim every 3–4 weeks to keep the shape.",
  },
  suggestions: [
    {
      rank: 1,
      kind: "hair",
      title: "Textured crop",
      rationale: "Keeps volume on top while staying office-friendly.",
      is_hero_candidate: true,
      hair: {
        length: "short",
        cut: "Textured crop",
        fringe: "Soft forward fringe",
        layering: "Light on top",
        fade_or_taper: "Low taper",
        maintenance: "Style with a matte cream.",
      },
    },
    {
      rank: 2,
      kind: "beard",
      title: "Neat stubble",
      rationale: "A short stubble frames the jaw without hiding features.",
      is_hero_candidate: false,
      beard: {
        style: "Short stubble",
        shape: "Natural cheek line",
        trim: "Keep even with a trimmer guard",
        maintenance: "Edge every few days.",
      },
    },
  ],
  routines: [
    {
      title: "Daily haircare",
      category: "haircare",
      disclaimer:
        "General styling guidance only — not medical or dermatological advice.",
      items: [
        {
          step_order: 1,
          instruction: "Wash with a gentle shampoo a few times a week.",
          frequency: "2–3x weekly",
        },
      ],
    },
  ],
};

describe("grooming schemas", () => {
  it("accepts a valid suggest report", () => {
    expect(parseGroomingSuggestReport(validReport)).toMatchObject({
      confidence: "medium",
    });
  });

  it("fills a default routine when Gemini returns none", () => {
    const parsed = parseGroomingSuggestReport({
      ...validReport,
      routines: [],
    });
    expect(parsed.routines).toHaveLength(1);
    expect(parsed.routines[0].category).toBe("grooming");
    expect(parsed.routines[0].items.length).toBeGreaterThan(0);
  });

  it("coerces combined kind when beard details are missing", () => {
    const messy = {
      ...validReport,
      suggestions: [
        {
          rank: 1,
          kind: "combined",
          title: "Short crop look",
          rationale: "Clean sides with a bit of length on top.",
          is_hero_candidate: true,
          hair: {
            length: "short",
            cut: "Textured crop",
            maintenance: "Style with a matte cream.",
          },
          beard: null,
        },
      ],
    };

    const parsed = parseGroomingSuggestReport(messy);
    expect(parsed.suggestions[0].kind).toBe("hair");
    expect(parsed.suggestions[0].beard).toBeUndefined();
  });

  it("accepts Gemini-style null optionals and missing hero", () => {
    const messy = {
      ...validReport,
      barber_card: {
        ...validReport.barber_card,
        clipper_notes: null,
      },
      suggestions: [
        {
          ...validReport.suggestions[0],
          is_hero_candidate: false,
          hair: {
            ...validReport.suggestions[0].hair,
            fringe: null,
            layering: null,
            length: "medium-short",
          },
        },
        {
          ...validReport.suggestions[1],
          is_hero_candidate: false,
          beard: {
            ...validReport.suggestions[1].beard,
            shape: null,
          },
        },
      ],
      routines: [
        {
          ...validReport.routines[0],
          items: [
            {
              step_order: 1,
              instruction: "Wash with a gentle shampoo a few times a week.",
              frequency: null,
            },
          ],
        },
      ],
    };

    const normalized = normalizeGroomingSuggestPayload(messy) as {
      suggestions: Array<{ is_hero_candidate: boolean }>;
    };
    expect(normalized.suggestions[0].is_hero_candidate).toBe(true);
    expect(parseGroomingSuggestReport(messy).suggestions[0].hair?.length).toBe(
      "medium",
    );
  });

  it("rejects diagnostic routine copy", () => {
    expect(() =>
      groomingRoutineItemSchema.parse({
        step_order: 1,
        instruction: "This treats your dermatitis overnight.",
      }),
    ).toThrow(/guidance-only|diagnos/i);
  });

  it("requires photo source to start", () => {
    expect(() =>
      startGroomingSuggestSchema.parse({ consent_ai_processing: true }),
    ).toThrow();
  });
});

describe("non-diagnosis helper", () => {
  it("flags medical diagnosis language", () => {
    expect(containsDiagnosticLanguage("possible infection risk")).toBe(true);
    expect(containsDiagnosticLanguage("Use a soft brush daily")).toBe(false);
  });
});
