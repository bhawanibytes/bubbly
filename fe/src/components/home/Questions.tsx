import { ChevronDown } from "lucide-react";

const QUESTIONS = [
    [
        "Who can use it?",
        "Anyone can try it without an account. To create one, you need a Google account or an email address. It’s free and runs in your browser.",
    ],
    [
        "What happens to my contacts?",
        "Bubbly only reads their names, email addresses and numbers. It never changes or messages them.",
    ],
    [
        "Are messages end-to-end encrypted?",
        "No, so don’t send passwords or card details.",
    ],
];

export const Questions = () => (
    <div className="border-line border-b">
        {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group border-line border-t">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-medium [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown
                        aria-hidden
                        className="text-soft size-5 shrink-0 transition-transform group-open:rotate-180"
                    />
                </summary>
                <p className="text-soft pr-8 pb-4 text-pretty">{answer}</p>
            </details>
        ))}
    </div>
);
