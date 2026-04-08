import type { ReactNode } from "react";

/** One topic of a text page: the title on the left, a short text beside it. */
export const Row = ({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) => (
    <section className="border-line grid gap-x-8 gap-y-1 border-t py-5 md:grid-cols-[12rem_1fr]">
        <h2 className="font-semibold">{title}</h2>
        <div className="text-soft [&_a]:text-text flex flex-col gap-2.5 text-pretty [&_a]:underline [&_a]:underline-offset-4">
            {children}
        </div>
    </section>
);
