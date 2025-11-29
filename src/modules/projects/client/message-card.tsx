"use client";

import { Card } from "@/components/ui/card";
import { Fragment } from "../../../../prisma/generated/client";
import { MessageRole, MessageType } from "../../../../prisma/generated/enums";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ChevronRightIcon, Code2Icon } from "lucide-react";

interface MessageCardProps {
    content: string
    role: MessageRole;
    fragment: Fragment | null;
    createdAt: Date;
    isActive: boolean;
    onFragmentClick: (fragment: Fragment) => void;
    type: MessageType;
}

export default function MessageCard({ content, role, fragment, createdAt, isActive, onFragmentClick, type }: MessageCardProps) {
    if (role === MessageRole.ASSISTANT) {
        return (
            <AssistantMessage
                content={content}
                fragment={fragment}
                isActive={isActive}
                onFragmentClick={onFragmentClick}
                type={type}
                createdAt={createdAt}
            />
        )
    }

    return (
        <UserMessage content={content} />
    )
}

interface UserMessageProps {
    content: string;
}

function UserMessage({ content }: UserMessageProps) {
    return (
        <div className="flex justify-end pb-4 pr-2 pl-10">
            <Card className="rounded-lg bg-muted p-3 shadow-none border-none max-w-[80%] wrap-break-word">
                {content}
            </Card>
        </div>
    )
}

interface AssistantMessageProps {
    content: string;
    fragment: Fragment | null;
    isActive: boolean;
    onFragmentClick: (fragment: Fragment) => void;
    type: MessageType;
    createdAt: Date;
}

function AssistantMessage({ content, fragment, isActive, onFragmentClick, type, createdAt }: AssistantMessageProps) {
    return (
        <div className={cn("flex flex-col group px-2 pb-4", {
            "text-red-700 dark:text-red-500": type === MessageType.ERROR,
        })}>
            <div className="flex items-center gap-2 pl-2 mb-2">
                <span className="text-sm font-medium">Lovable Clone</span>
                <span className="text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    {format(createdAt, "HH:mm 'on' MMM dd, yyyy")}
                </span>
            </div>

            <div className="pl-8.5 flex flex-col gap-y-4">
                <span>{content}</span>
                {fragment && type === "RESULT" && (
                    <FragmentCard
                        fragment={fragment}
                        isActive={isActive}
                        onClick={onFragmentClick}
                    />
                )}
            </div>
        </div>
    )
}

interface FragmentCardProps {
    fragment: Fragment;
    isActive: boolean;
    onClick: (fragment: Fragment) => void;
}

function FragmentCard({ fragment, isActive, onClick }: FragmentCardProps) {
    return (
        <button
            className={cn("flex items-start text-start gap-2 border rounded-lg bg-muted w-fit p-3 hover:bg-secondary transition-colors", {
                "bg-primary text-primary-foreground border-primary hover:bg-primary": isActive,
            })}
            onClick={() => onClick(fragment)}
        >
            <Code2Icon className="size-4 mt-0.5" />
            <div className="flex flex-col flex-1">
                <span className="text-sm font-medium line-clamp-1">{fragment.title}</span>
                <span className="text-sm">Preview</span>
            </div>
            <div className="flex items-center justify-center mt-0.5">
                <ChevronRightIcon className="size-4" />
            </div>
        </button>
    )
}