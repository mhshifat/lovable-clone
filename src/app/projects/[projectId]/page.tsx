import ProjectView from "@/modules/projects/client/project-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";

export default async function ProjectDetailsPage({ params }: { params: Promise<{ projectId: string }> }) {
    const { projectId } = await params;

    const queryClient = getQueryClient();
    void queryClient.prefetchQuery(trpc.messages.findManyByProjectId.queryOptions({
        projectId,
    }));
    void queryClient.prefetchQuery(trpc.projects.findById.queryOptions({
        id: projectId,
    }));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <Suspense fallback={<div>Loading project...</div>}>
                <ProjectView projectId={projectId} />
            </Suspense>
        </HydrationBoundary>
    )
}