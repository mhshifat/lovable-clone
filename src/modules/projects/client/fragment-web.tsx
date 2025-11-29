import { Fragment } from "../../../../prisma/generated/client";

interface FragmentViewProps {
    data: Fragment;
}

export default function FragmentView({ data }: FragmentViewProps) {
    return (
        <div className="flex flex-col w-full h-full">
            <iframe
                className="h-full w-full"
                sandbox="allow-forms allow-scripts allow-same-origin"
                loading="lazy"
                src={data.sandboxUrl}
            />
        </div>
    )
}