import { Sandbox } from '@e2b/code-interpreter';
import { createAgent, createNetwork, createTool, gemini, type Tool } from '@inngest/agent-kit';

import { inngest } from "./client";
import { getSandbox, lastAssistantTextMessageContent } from './utils';
import z from 'zod';
import { PROMPT } from './prompt';
import prisma from '@/lib/prisma';

interface AgentState {
  summary: string;
  files: { [path: string]: string };
}

export const codeAgentFunction = inngest.createFunction(
  { id: "code-agent" },
  { event: "app/code.requested" },
  async ({ event, step }) => {
    const sandboxId = await step.run("get-sandbox-id", async () => {
      const sandbox = await Sandbox.create("code-agent-nextjs-sandbox", {
        apiKey: process.env.E2B_API_KEY!,
      });
      return sandbox.sandboxId;
    });

    const codeAgent = createAgent<AgentState>({
        name: "Coding/Agent",
        description: "An AI agent that can read and write code in a sandboxed Next.js environment.",
        system: PROMPT,
        model: gemini({
            apiKey: process.env.GEMINI_API_KEY!,
            model: "gemini-2.5-pro",
        }),
        tools: [
          createTool({
            name: "terminal",
            description: "Run terminal commands in a sandboxed environment.",
            parameters: z.object({
              command: z.string().describe("The terminal command to run."),
            }),
            handler({ command }, { step }) {
                return step?.run("terminal", async () => {
                  const buffers = { stdout: "", stderr: "" };

                  try {
                    const sandbox = await getSandbox(sandboxId);
                    const result = await sandbox.commands.run(command, {
                      onStdout(data) {
                        buffers.stdout += data.toString();
                      },
                      onStderr(data) {
                        buffers.stderr += data.toString();
                      }
                    });
                    
                    return result.stdout;
                  } catch (err) {
                    const error = `Command failed: ${err} \n stdout: ${buffers.stdout} \n stderr: ${buffers.stderr}`;
                    console.error(error);
                    return error;
                  }
                });
            },
          }),
          createTool({
            name: "createOrUpdateFiles",
            description: "Create or update files in the sandboxed environment.",
            parameters: z.object({
              files: z.array(
                z.object({
                  path: z.string().describe("The file path."),
                  content: z.string().describe("The file content."),
                })
              ).describe("The files to write."),
            }),
            async handler({ files }, { step, network }: Tool.Options<AgentState>) {
              const newFiles = await step?.run("createOrUpdateFiles", async () => {
                try {
                  const updatedFiles = network.state.data.files || {};
                  const sandbox = await getSandbox(sandboxId);
                  for (const file of files) {
                    await sandbox.files.write(file.path, file.content);
                    updatedFiles[file.path] = file.content;
                  }
                  return updatedFiles;
                } catch (err) {
                  return `File system operation failed: ${err}`;
                }
              });

              if (typeof newFiles === "object") {
                network.state.data.files = newFiles;
              }
            }
          }),
          createTool({
            name: "readFiles",
            description: "Read files from the sandboxed environment.",
            parameters: z.object({
              files: z.array(z.string()).describe("The file paths to read."),
            }),
            async handler({ files }, { step }) {
              return await step?.run("readFiles", async () => {
                try {
                  const sandbox = await getSandbox(sandboxId);
                  const fileContents = [];
                  for (const path of files) {
                    const content = await sandbox.files.read(path)
                    fileContents.push({
                      path,
                      content,
                    });
                  }
                  return JSON.stringify(fileContents);
                } catch (err) {
                  const error = `File read operation failed: ${err}`;
                  console.error(error);
                  return error;
                }
              });
            }
          })
        ],
        lifecycle: {
          async onResponse({ result, network }) {
            const lastAssistantTextMessageText = await lastAssistantTextMessageContent(result);
            if (lastAssistantTextMessageText && network) {
              if (lastAssistantTextMessageText?.includes("<task_summary>")) {
                network.state.data.summary = lastAssistantTextMessageText;
              }
            }

            return result;
          },
        }
    });

    const network = createNetwork<AgentState>({
      name: "coding-agent-network",
      agents: [codeAgent],
      maxIter: 15,
      router: async ({ network }) => {
        const summary = network.state.data.summary;
        
        if (summary) {
          return;
        }

        return codeAgent;
      }
    });

    const result = await network.run(event.data.prompt);

    const isError = !result.state.data.summary ||
      Object.keys(result.state.data.files || {}).length === 0;

    const sandboxUrl = await step.run("get-sandbox-url", async () => {
      const sandbox = await getSandbox(sandboxId);
      const host = sandbox.getHost(3000);
      return `https://${host}`;
    });

    await step.run("save-result", async () => {
      if (isError) {
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: "The agent failed to generate a valid result.",
            role: "ASSISTANT",
            type: "ERROR",
          }
        });
      }

      return await prisma.message.create({
        data: {
          projectId: event.data.projectId,
          content: result.state.data.summary || "No summary generated.",
          role: "ASSISTANT",
          type: "RESULT",
          fragment: {
            create: {
              sandboxUrl,
              title: "Fragment",
              files: result.state.data.files,
            }
          }
        },
      })
    });

    return {
      url: sandboxUrl,
      title: "Fragment",
      files: result.state.data.files,
      summary: result.state.data.summary,
    };
  },
);