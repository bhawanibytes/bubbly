import { SiteFrame } from "@components/site/SiteFrame";

export default function StaticLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <SiteFrame>{children}</SiteFrame>;
}
