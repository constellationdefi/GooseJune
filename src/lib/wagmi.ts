import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { injectedWallet, rabbyWallet } from '@rainbow-me/rainbowkit/wallets';
import { defineChain } from 'viem';
import { http } from 'wagmi';

// ─── HyperEVM Chain Definitions ───────────────────────────────────────────────

export const hyperEVMMainnet = defineChain({
    id: 999,
    name: 'HyperEVM',
    nativeCurrency: {
        name: 'HYPE',
        symbol: 'HYPE',
        decimals: 18,
    },
    rpcUrls: {
        default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
        public: { http: ['https://rpc.hyperliquid.xyz/evm'] },
    },
    blockExplorers: {
        default: {
            name: 'HyperEVM Explorer',
            url: 'https://explorer.hyperliquid.xyz',
        },
    },
    testnet: false,
});

export const hyperEVMTestnet = defineChain({
    id: 998,
    name: 'HyperEVM Testnet',
    nativeCurrency: {
        name: 'HYPE',
        symbol: 'HYPE',
        decimals: 18,
    },
    rpcUrls: {
        default: { http: ['https://rpc.hyperliquid-testnet.xyz/evm'] },
        public: { http: ['https://rpc.hyperliquid-testnet.xyz/evm'] },
    },
    blockExplorers: {
        default: {
            name: 'HyperEVM Testnet Explorer',
            url: 'https://explorer.hyperliquid-testnet.xyz',
        },
    },
    testnet: true,
});

// ─── WalletConnect Project ID ──────────────────────────────────────────────────
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

if (!projectId || projectId === 'your_project_id_here') {
    if (typeof window !== 'undefined') {
        console.warn(
            '⚠️  WalletConnect Project ID not set!\n' +
            '   Get one FREE at: https://cloud.walletconnect.com\n' +
            '   Then add to .env.local: NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id'
        );
    }
}

// ─── Active Chain Selection ────────────────────────────────────────────────────
const isTestnet = process.env.NEXT_PUBLIC_NETWORK === 'testnet';
export const activeChain = isTestnet ? hyperEVMTestnet : hyperEVMMainnet;

// ─── Wagmi Config ──────────────────────────────────────────────────────────────
export const config = getDefaultConfig({
    appName: 'Goose Fund',
    projectId: projectId || 'placeholder-get-real-id-from-walletconnect',
    wallets: [
        {
            groupName: 'Recommended',
            wallets: [
                rabbyWallet,
                injectedWallet,
            ],
        },
    ],
    chains: [activeChain],
    transports: {
        [hyperEVMMainnet.id]: http('https://rpc.hyperliquid.xyz/evm'),
        [hyperEVMTestnet.id]: http('https://rpc.hyperliquid-testnet.xyz/evm'),
    },
    ssr: true,
});

export const supportedChain = activeChain;
