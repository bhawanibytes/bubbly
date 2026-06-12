import "./globals.css";
import { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";

const onest = Onest({
    subsets: ["latin"],
    variable: "--font-onest",
});

export const metadata: Metadata = {
    metadataBase: new URL("https://bubbly.bhawanibytes.space"),
    title: { default: "Bubbly", template: "%s | Bubbly" },
    description:
        "One-to-one chat with the people in your contacts. Messages arrive the moment you send them. Try it without an account.",
    // The address of the open page. The site also runs on a vercel.app address
    alternates: { canonical: "./" },
    openGraph: { siteName: "Bubbly", type: "website" },
    twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#e9eaee" },
        { media: "(prefers-color-scheme: dark)", color: "#101114" },
    ],
};

// runs before the first paint, so a chosen theme doesn't flash
const applyTheme = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch{}`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={onest.variable} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
            </head>
            <body className="font-sans antialiased">{children}</body>
        </html>
    );
}
