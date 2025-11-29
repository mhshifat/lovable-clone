"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import MessagesPanel from "./messages-panel";
import { Suspense, useState } from "react";
import { Fragment } from "../../../../prisma/generated/client";
import FragmentView from "./fragment-web";

interface ProjectViewProps {
  projectId: string;
}

export default function ProjectView({ projectId }: ProjectViewProps) {
    const [activeFragment, setActiveFragment] = useState<Fragment | null>(null);

    return (
        <div className="h-screen">
            <ResizablePanelGroup direction="horizontal">
                <ResizablePanel
                    defaultSize={35}
                    minSize={20}
                    className="flex flex-col"
                >
                    <Suspense fallback={<div>Loading messages...</div>}>
                        <MessagesPanel
                            projectId={projectId}
                            activeFragment={activeFragment}
                            setActiveFragment={setActiveFragment}
                        />
                    </Suspense>
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel
                    defaultSize={65}
                    minSize={50}
                >
                    {!!activeFragment && (
                        <FragmentView
                            data={activeFragment}
                        />
                    )}
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    )
}