import { inngest } from "@/inngest/client";
import prisma from "@/lib/prisma";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import z from "zod";

export const messagesRouter = createTRPCRouter({
    findManyByProjectId: baseProcedure
        .input(z.object({
            projectId: z.string(),
        }))
        .query(async ({ input }) => {
            const messages = await prisma.message.findMany({
                where: {
                    projectId: input.projectId,
                },
                include: {
                    fragment: true,
                }
            }); 

            return messages;
        }),
    create: baseProcedure
        .input(z.object({
            prompt: z.string().min(1, "Prompt is required"),
            projectId: z.string(),
        }))
        .mutation(async ({ input }) => {
            const message = await prisma.message.create({
                data: {
                    projectId: input.projectId,
                    content: input.prompt,
                    role: "USER",
                    type: "RESULT",
                },
            });

            await inngest.send({
                name: "app/code.requested",
                data: {
                    prompt: input.prompt,
                    projectId: input.projectId,
                },
            })

            return message;
        }),
})