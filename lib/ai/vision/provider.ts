export type StyleContextSummary = {
  preferred_styles?: string[];
  fashion_categories?: string[];
  budget_band?: string | null;
  climate?: string | null;
  lifestyle?: string | null;
  favorite_colors?: string[];
  disliked_colors?: string[];
  fit_preferences?: string[];
  summary?: string | null;
  /** Effective color undertone from color analysis when available. */
  colorUndertone?: string | null;
  /** Short palette color names (best/good roles preferred). */
  colorPaletteNames?: string[];
};

export type OutfitVisionInput = {
  imageUrl: string;
  occasion?: string | null;
  feedbackDepth: "casual" | "detailed" | "improvement";
  styleContext?: StyleContextSummary;
};

export type FollowUpVisionInput = {
  imageUrl: string;
  question: string;
  priorSummary: string;
  priorStrengths: string[];
  priorImprovements: string[];
};

export type CompareVisionInput = {
  imageUrlA: string;
  imageUrlB: string;
  occasionA?: string | null;
  occasionB?: string | null;
  styleContext?: StyleContextSummary;
};

export type CategorizeItemInput = {
  imageUrl: string;
  styleContext?: StyleContextSummary;
};

export type WardrobeCatalogItem = {
  id: string;
  name: string | null;
  category: string | null;
  color: string | null;
  brand: string | null;
  attributes?: Array<{ key: string; value: string }>;
};

export type GenerateCombinationsVisionInput = {
  items: WardrobeCatalogItem[];
  occasion?: string | null;
  count: number;
  styleContext?: StyleContextSummary;
};

export type ColorVisionInput = {
  imageUrl: string;
  styleContext?: StyleContextSummary;
};

export type GroomingAppearanceContext = {
  hair_type?: string | null;
  preferred_hairstyles?: string[];
  grooming_preferences?: string[];
  gender_presentation?: string | null;
  grooming_notes?: string | null;
  undertone?: string | null;
};

export type GroomingVisionInput = {
  imageUrl: string;
  styleContext?: StyleContextSummary;
  appearanceContext?: GroomingAppearanceContext;
};

export type GroomingPreviewInput = {
  imageUrl: string;
  title: string;
  kind: string;
  hair?: Record<string, unknown> | null;
  beard?: Record<string, unknown> | null;
  rationale: string;
};

export interface VisionAnalyzer {
  id: string;
  model: string;
  analyzeOutfit(input: OutfitVisionInput): Promise<unknown>;
  answerFollowUp(input: FollowUpVisionInput): Promise<unknown>;
  compareOutfits(input: CompareVisionInput): Promise<unknown>;
  categorizeItem(input: CategorizeItemInput): Promise<unknown>;
  generateCombinations(input: GenerateCombinationsVisionInput): Promise<unknown>;
  analyzeColor(input: ColorVisionInput): Promise<unknown>;
  suggestGrooming(input: GroomingVisionInput): Promise<unknown>;
}

export interface GroomingImageGenerator {
  id: string;
  model: string;
  generateGroomingPreview(
    input: GroomingPreviewInput,
  ): Promise<{ mimeType: string; bytes: Buffer }>;
}

export type VisionAnalyzerResult =
  | { ok: true; analyzer: VisionAnalyzer }
  | { ok: false; reason: "missing_key" };
