# Phase 10 — AI Assistant

Conversational stylist with streaming chat and allowlisted app tools.

## Product

- **Home** — full-width Assistant workspace (thread rail + transcript + composer)
- **`/assistant`** — same workspace (nav deep link)
- Saved chats: rename, delete, pin, resume last, new chat
- Image attach (private storage; no consent UI this phase)
- Message feedback (thumbs)
- Tool-backed actions across outfit, profile, color, grooming, wardrobe, trends, shopping, habits, navigate

## Data

- `chat_conversations`, `chat_messages`, `user_feedback`
- Storage bucket `chat-attachments`
- RLS: own rows only

## Ops

- Chat follows `VISION_PROVIDER` (`grok` | `gemini`)
  - Grok: `XAI_API_KEY`, optional `XAI_CHAT_MODEL`
  - Gemini: `GOOGLE_GEMINI_API_KEY`, optional `GEMINI_CHAT_MODEL` (falls back to `GEMINI_MODEL`)
- Shopping tools work when Amazon keys are present; honest empty otherwise

## Out of scope

- Medical diagnosis
- Unrestricted SQL tools
- Fake product catalogs
- Image consent UI (deferred)
