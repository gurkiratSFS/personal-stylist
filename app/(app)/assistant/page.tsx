import { connection } from "next/server";

import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";
import { ChatViewport } from "@/components/assistant/chat-viewport";
import { requireUser } from "@/lib/auth/session";
import { isChatConfigured } from "@/lib/env";
import { DRAFT_CONVERSATION_ID } from "@/lib/assistant/constants";
import { loadWorkspace } from "@/lib/assistant/service";

export const metadata = { title: "AI Assistant" };
export const instant = false;

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; draft?: string }>;
}) {
  await connection();
  const user = await requireUser();
  const params = await searchParams;
  const workspace = await loadWorkspace(user.id, params.c);
  const draftPrompt = params.draft?.trim() || "";

  const conversation = workspace.conversation ?? {
    id: DRAFT_CONVERSATION_ID,
    title: "New chat",
    pinned_at: null,
    last_message_at: new Date(0).toISOString(),
  };

  return (
    <ChatViewport flushBottom>
      <AssistantWorkspace
        basePath="/assistant"
        chatReady={isChatConfigured()}
        showSidebar
        conversations={workspace.conversations.map((row) => ({
          id: row.id,
          title: row.title,
          pinned_at: row.pinned_at,
          last_message_at: row.last_message_at,
        }))}
        conversation={{
          id: conversation.id,
          title: conversation.title,
          pinned_at: conversation.pinned_at,
          last_message_at: conversation.last_message_at,
        }}
        messages={workspace.messages}
        feedback={workspace.feedback}
        hasMoreConversations={workspace.hasMoreConversations}
        initialDraft={draftPrompt}
        isDraft={!workspace.conversation}
      />
    </ChatViewport>
  );
}
