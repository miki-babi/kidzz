import type { ReactNode } from 'react';

type ParentsPageShellProps = {
    children: ReactNode;
};

export function ParentsPageShell({ children }: ParentsPageShellProps) {
    return (
        <div className="flex flex-1 flex-col bg-duo-bg dark:bg-zinc-950">
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pt-3 pb-10 sm:px-6 sm:pt-4 lg:gap-8 lg:px-8">
                {children}
            </div>
        </div>
    );
}
