import { Bubble, DayLabel, TimeLabel } from "./Bubble";

/** A made-up conversation, drawn exactly like a real one. */
export const SampleMessages = () => (
    <div className="flex flex-col">
        <DayLabel>Today</DayLabel>
        <Bubble>Are you still coming tonight?</Bubble>
        <Bubble isMine className="mt-3">
            Yes, leaving in ten minutes
        </Bubble>
        <TimeLabel isMine>6:38 pm</TimeLabel>
        <Bubble className="mt-3">
            Perfect. We are on the terrace, second floor
        </Bubble>
        <Bubble className="mt-1">Bring a jacket, it gets cold up here</Bubble>
        <TimeLabel>6:42 pm</TimeLabel>
    </div>
);
