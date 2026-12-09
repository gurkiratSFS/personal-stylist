import { connection } from "next/server";

import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";
import { ChatViewport } from "@/components/assistant/chat-viewport";
import { requireUser } from "@/lib/auth/session";
import { isChatConfigured } from "@/lib/env";
import { loadWorkspace } from "@/lib/assistant/service";

export const metadata = { title: "AI Assistant" };
export const instant = false;

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  await connection();
  const user = await requireUser();
  const params = await searchParams;
  const workspace = await loadWorkspace(user.id, params.c);

  return (
    <ChatViewport flushBottom>
      <AssistantWorkspace
        basePath="/assistant"
        chatReady={isChatConfigured()}
        showSidebar
        conversations={workspace.conversations}
        conversation={workspace.conversation}
        messages={workspace.messages}
        feedback={workspace.feedback}
      />
    </ChatViewport>
  );
}
