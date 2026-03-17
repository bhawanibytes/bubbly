import StoreProvider from "@/redux/StoreProvider";

export default function AppLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            <StoreProvider>{children}</StoreProvider>
        </>
    );
}
