"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export default function PromptBox() {
    const trpc = useTRPC();
    const createMessage = useMutation(trpc.messages.create.mutationOptions({
        onSuccess: () => {
            toast.success("Message sent!");
        }
    }));
    const [prompt, setPrompt] = useState("");

    return (
        <div>
            <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your prompt here..."
                rows={4}
            />
            <Button
                onClick={() => {
                    createMessage.mutate({ prompt });
                    setPrompt("");
                }}
                disabled={createMessage.isPending}
                loading={createMessage.isPending}
            >Send</Button>
        </div>
    )
}