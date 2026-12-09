import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";

import { getChatModel } from "@/lib/assistant/chat/provider";
import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/assistant/chat/system-prompt";
import { createAssistantTools } from "@/lib/assistant/tools/registry";
import { loadStyleContextForAi } from "@/lib/ai/vision/load-style-context";

export async function streamAssistantReply(input: {
  userId: string;
  uiMessages: UIMessage[];
}) {
  const model = getChatModel();
  if (!model) {
    throw new Error(
      "Chat model is not configured. Set the API key for your VISION_PROVIDER.",
    );
  }

  const style = await loadStyleContextForAi(input.userId);
  const styleBlock = style
    ? `\n\nUser style context (JSON):\n${JSON.stringify(style)}`
    : "";

  const tools = createAssistantTools(input.userId);
  const result = streamText({
    model,
    system: `${ASSISTANT_SYSTEM_PROMPT}${styleBlock}`,
    messages: await convertToModelMessages(input.uiMessages),
    tools,
    stopWhen: stepCountIs(6),
  });

  return result;
}
