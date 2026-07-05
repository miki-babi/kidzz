interface ParentsReportHeaderProps {
    childName: string | null;
}

export function ParentsReportHeader({ childName }: ParentsReportHeaderProps) {
    return (
        <div className="border-b-2 border-duo-border pb-4">
            <h1 className="text-4xl font-black tracking-tight text-duo-text">
                {childName ? `${childName}'s Progress` : 'Child Progress'}
            </h1>
            <p className="mt-1 text-sm font-bold text-duo-textlight">
                Skill journey from initial assessment through game play
            </p>
        </div>
    );
}
