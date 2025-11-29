"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

interface MessagePromptBoxProps {
    projectId: string;
}

export default function MessagePromptBox({ projectId }: MessagePromptBoxProps) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const createMessage = useMutation(trpc.messages.create.mutationOptions({
        onSuccess: () => {
            queryClient.invalidateQueries(trpc.messages.findManyByProjectId.queryOptions({ projectId }));
            toast.success("Message sent!");
        },
        onError: (err) => {
            toast.error(err?.message || "Failed to send message.");
        }
    }));
    const [prompt, setPrompt] = useState("");

    return (
        <div className="flex flex-col justify-end gap-2">
            <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your prompt here..."
                rows={4}
            />
            <Button
                onClick={() => {
                    createMessage.mutate({ prompt, projectId });
                    setPrompt("");
                }}
                disabled={createMessage.isPending}
                loading={createMessage.isPending}
            >Send</Button>
        </div>
    )
}