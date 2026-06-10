import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/providers";

export const metadata: Metadata = {
    title: "Goose Fund",
    description: "One-click access to a balanced crypto portfolio. BTC, ETH, SOL, HYPE - equally weighted, instantly tradeable.",
    keywords: ["crypto", "index", "DeFi", "bitcoin", "ethereum", "solana", "hype"],
    icons: {
        icon: "/goose-logo-current.png",
        shortcut: "/goose-logo-current.png",
        apple: "/goose-logo-current.png",
    },
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark" data-theme="dark">
            <head>
                <script dangerouslySetInnerHTML={{
                    __html: `
                (function() {
                    var mm = function(s) {
                        return s && (s.indexOf('MetaMask') > -1 || s.indexOf('chrome-extension') > -1 || s.indexOf('inpage.js') > -1);
                    };
                    window.addEventListener('unhandledrejection', function(e) {
                        var msg = (e.reason && e.reason.message) ? e.reason.message : String(e.reason || '');
                        if (mm(msg)) { e.preventDefault(); e.stopImmediatePropagation(); }
                    }, true);
                    window.addEventListener('error', function(e) {
                        if (mm(e.message || '') || mm(e.filename || '')) { e.preventDefault(); e.stopImmediatePropagation(); }
                    }, true);
                })();
            `}} />
            </head>
            <body className="bg-[#000205] text-zinc-200 antialiased">
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    );
}
