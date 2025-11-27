import { generateSlug } from 'random-word-slugs'
import { inngest } from "@/inngest/client";
import prisma from "@/lib/prisma";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import z from "zod";

export const projectsRouter = createTRPCRouter({
    create: baseProcedure
        .input(z.object({
            prompt: z.string().min(1, "Prompt is required"),
        }))
        .mutation(async ({ input }) => {
            const project = await prisma.$transaction(async tx => {
                const p = await tx.project.create({
                    data: {
                        name: generateSlug(2, {
                            format: "kebab"
                        }),
                    },
                });

                await tx.message.create({
                    data: {
                        projectId: p.id,
                        content: input.prompt,
                        role: "USER",
                        type: "RESULT",
                    }
                });

                return p;
            })

            await inngest.send({
                name: "app/code.requested",
                data: {
                    prompt: input.prompt,
                    projectId: project.id,
                },
            })

            return project;
        }),
})