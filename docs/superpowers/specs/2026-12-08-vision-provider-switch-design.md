# Vision provider env switch (Grok / Gemini)

## Goal

Select the vision + image stack via env, defaulting to Grok, while keeping Gemini as a working alternative.

## Env

| Variable | Purpose | Default |
| --- | --- | --- |
| `VISION_PROVIDER` | `grok` \| `gemini` | `grok` |
| `XAI_API_KEY` | xAI key when provider is grok | — |
| `XAI_MODEL` | Chat/vision model | `grok-2-vision-1212` |
| `XAI_IMAGE_MODEL` | Image gen/edit model | `grok-imagine-image-2.0` |
| `GOOGLE_GEMINI_API_KEY` | Gemini key when provider is gemini | — |
| `GEMINI_MODEL` | Gemini text/vision model | `gemini-3.5-flash` |
| `GEMINI_IMAGE_MODEL` | Gemini image model | `gemini-2.5-flash-image` |

`isVisionConfigured` / image configured checks the **selected** provider’s key only.

## Code

- Keep `createGeminiAnalyzer` / Gemini image paths.
- Add `createGrokAnalyzer` (OpenAI-compatible `/v1/chat/completions` + JSON schema).
- Add Grok image edit/generate via `/v1/images/edits` (reference images for try-on + grooming).
- `getVisionAnalyzer` and grooming/try-on factories branch on `VISION_PROVIDER`.

## Out of scope

- Separate `IMAGE_PROVIDER`
- Removing Gemini
- Video generation
