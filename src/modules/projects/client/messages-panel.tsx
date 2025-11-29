"use client";

import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import MessageCard from "./message-card";
import MessagePromptBox from "./message-prompt-box";
import { Fragment } from "../../../../prisma/generated/client";

interface MessagesPanelProps {
  projectId: string;
  activeFragment: Fragment | null;
  setActiveFragment: (fragment: Fragment | null) => void;
}

export default function MessagesPanel({ projectId, activeFragment, setActiveFragment }: MessagesPanelProps) {
    const trpc = useTRPC();
    const { data: messages } = useSuspenseQuery(trpc.messages.findManyByProjectId.queryOptions({
        projectId,
    }));

    return (
        <div className="flex flex-col flex-1">
            <div className="flex-1 overflow-y-auto">
                <div className="pt-2 pr-1">
                    {messages.map((message) => (
                        <MessageCard
                            key={message.id} 
                            content={message.content}
                            role={message.role}
                            fragment={message.fragment}
                            createdAt={message.createdAt}
                            isActive={activeFragment?.id === message.fragment?.id}
                            onFragmentClick={(fragment) => setActiveFragment(fragment)}
                            type={message.type}
                        />
                    ))}
                </div>
            </div>
            <div className="relative p-3 pt-1">
                <MessagePromptBox projectId={projectId} />
            </div>
        </div>
    )
}