import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { ChatMainContent } from "@components/chat/ChatMainContent";
import { SettingMainContent } from "@components/chat/SettingMainContent";

export const MainContent = ({ className = "" }: { className?: string }) => {
    const ActiveMenu = useSelector(
        (state: RootState) => state.dashboard.ActiveMenu
    );

    return (
        <main
            className={`panel h-full min-w-0 flex-1 flex-col overflow-hidden ${className}`}
        >
            {ActiveMenu === "setting" ? (
                <SettingMainContent />
            ) : (
                <ChatMainContent />
            )}
        </main>
    );
};
