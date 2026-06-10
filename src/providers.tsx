'use client';

import { useEffect } from 'react';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from '@/lib/wagmi';
import '@rainbow-me/rainbowkit/styles.css';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5000,
            refetchInterval: 10000,
        },
    },
});

const customTheme = darkTheme({
    accentColor: '#3B82F6',
    accentColorForeground: 'white',
    borderRadius: 'medium',
    fontStack: 'system',
    overlayBlur: 'small',
});

/**
 * Silently swallows MetaMask browser-extension errors so the Next.js dev
 * overlay never pops up after a hot-module reload disconnects the extension.
 */
function useMetaMaskErrorSuppressor() {
    useEffect(() => {
        const isMetaMask = (s: string) =>
            s.includes('MetaMask') ||
            s.includes('chrome-extension') ||
            s.includes('inpage.js');

        const onRejection = (e: PromiseRejectionEvent) => {
            const msg = e.reason?.message ?? String(e.reason ?? '');
            if (isMetaMask(msg)) { e.preventDefault(); e.stopImmediatePropagation(); }
        };

        const onError = (e: ErrorEvent) => {
            if (isMetaMask(e.message ?? '') || isMetaMask(e.filename ?? '')) {
                e.preventDefault();
                e.stopImmediatePropagation();
            }
        };

        window.addEventListener('unhandledrejection', onRejection, true);
        window.addEventListener('error', onError, true);
        return () => {
            window.removeEventListener('unhandledrejection', onRejection, true);
            window.removeEventListener('error', onError, true);
        };
    }, []);
}

export function Providers({ children }: { children: React.ReactNode }) {
    useMetaMaskErrorSuppressor();
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider
                    theme={customTheme}
                    modalSize="compact"
                    showRecentTransactions={true}
                >
                    {children}
                </RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}
