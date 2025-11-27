export default async function ProjectDetailsPage({ params }: { params: Promise<{ projectId: string }> }) {
    const { projectId } = await params;

    return (
        <div>
            <p>{projectId}</p>
        </div>
    )
}