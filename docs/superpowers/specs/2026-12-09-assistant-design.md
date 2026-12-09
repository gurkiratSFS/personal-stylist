# Assistant Design (Phase 10)

## Product

- Home is the full-width Assistant workspace (no week-1 ladder/Pulse on Home).
- `/assistant` uses the same workspace.
- Saved conversations: list, new, resume last, rename, delete, pin.
- Streaming replies with visible tool progress.
- Image attach in composer (private `chat-attachments` bucket; no consent UI this phase).
- Thumbs up/down feedback on assistant messages (`user_feedback`).
- Full allowlisted tool registry; shopping tools degrade honestly without Amazon keys.

## Architecture

- Client → `POST /api/assistant/chat` (Vercel AI SDK + xAI Grok).
- Server tool registry binds `userId` from session; Zod-validates args; wraps domain services.
- Persistence: `chat_conversations`, `chat_messages`, `user_feedback`.

## Safety

- No unrestricted SQL / arbitrary tools.
- No medical diagnosis.
- No invented product catalogs when shopping is unconfigured.
- Destructive tools require explicit confirm intent.
