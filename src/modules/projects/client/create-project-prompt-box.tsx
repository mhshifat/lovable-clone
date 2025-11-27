"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateProjectPromptBox() {
    const trpc = useTRPC();
    const router = useRouter();
    const createProject = useMutation(trpc.projects.create.mutationOptions({
        onError: (err) => {
            toast.error("Failed to send message. " + err.message);
        },
        onSuccess(data) {
            router.push(`/projects/${data.id}`);
        },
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
                onClick={async () => {
                    await createProject.mutate({ prompt });
                    setPrompt("");
                }}
                disabled={createProject.isPending}
                loading={createProject.isPending}
            >Send</Button>
        </div>
    )
}