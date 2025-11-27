import Sandbox from "@e2b/code-interpreter";
import { AgentResult, TextMessage } from "@inngest/agent-kit";

export async function getSandbox(sandboxId: string) {
    const sandbox = await Sandbox.connect(sandboxId, {
        apiKey: process.env.E2B_API_KEY!,
    });
    return sandbox;
}

export async function lastAssistantTextMessageContent(result: AgentResult) {
    const lastAssistantTextMessageIndex = result.output.findLastIndex(msg => msg.role === "assistant");
    const message = result.output[lastAssistantTextMessageIndex] as TextMessage | undefined;
    return message?.content ? typeof message?.content === "string" ? message.content : message.content.map(innerC => innerC.text).join("") : undefined;
}