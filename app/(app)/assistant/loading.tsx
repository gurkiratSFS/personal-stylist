import { ChatViewport } from "@/components/assistant/chat-viewport";
import { AssistantSkeleton } from "@/components/ui/section-skeletons";

export default function AssistantLoading() {
  return (
    <ChatViewport flushBottom>
      <AssistantSkeleton />
    </ChatViewport>
  );
}
