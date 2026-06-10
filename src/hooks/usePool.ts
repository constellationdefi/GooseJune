'use client';

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits, formatUnits, parseAbi } from 'viem';
import { CONTRACTS, FEES, BATCH, CHAIN_ID } from '@/lib/contracts';

// ─── ABIs (inline, always in sync with HyperVaultV2.sol) ───────────────────────

const GL1_VAULT_ABI = parseAbi([
    // Read
    'function getNAV() external view returns (uint256)',
    'function getTotalValueUSDC() external view returns (uint256)',
    'function totalSupply() external view returns (uint256)',
    'function balanceOf(address account) external view returns (uint256)',
    'function name() external view returns (string)',
    'function symbol() external view returns (string)',
    'function pendingCash() external view returns (uint256)',
    'function batchThreshold() external view returns (uint256)',
    'function batchTimeout() external view returns (uint256)',
    'function tvlCap() external view returns (uint256)',
    'function maxDepositPerTx() external view returns (uint256)',
    'function shouldExecuteBatch() external view returns (bool)',
    'function paused() external view returns (bool)',
    'function getRedeemRequest(uint256 requestId) external view returns ((address user, uint256 shares, uint256 timestamp, bool filled, bool cancelled, uint256 slippageBps))',

    // Write — matches HyperVaultV2.sol exactly
    'function deposit(uint256 usdcAmount) external returns (uint256 shares)',
    'function redeem(uint256 shares, uint256 _slippageBps) external returns (uint256 requestId)',
    'function cancelRedeemRequest(uint256 requestId) external',
]);

const USDC_ABI = parseAbi([
    'function balanceOf(address owner) external view returns (uint256)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function decimals() external view returns (uint8)',
    'function mint(address to, uint256 amount) external', // testnet only
]);

// ─── READ HOOKS ─────────────────────────────────────────────────────────────────

/**
 * Get comprehensive pool state from the vault contract.
 */
export function usePoolState() {
    const { data: navData, isLoading: navLoading, refetch: refetchNav } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getNAV',
        chainId: CHAIN_ID,
    });

    const { data: tvlData, isLoading: tvlLoading, refetch: refetchTvl } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getTotalValueUSDC',
        chainId: CHAIN_ID,
    });

    const { data: supplyData, isLoading: supplyLoading, refetch: refetchSupply } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'totalSupply',
        chainId: CHAIN_ID,
    });

    const { data: pendingCashData, refetch: refetchPending } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'pendingCash',
        chainId: CHAIN_ID,
    });

    const isLoading = navLoading || tvlLoading || supplyLoading;

    const poolState = !isLoading && navData !== undefined && tvlData !== undefined && supplyData !== undefined ? {
        // getNAV() is total vault value in 1e18. Convert to per-token NAV.
        nav: supplyData && (supplyData as bigint) > 0n
            ? Number(formatUnits(navData as bigint, 18)) / Number(formatUnits(supplyData as bigint, 18))
            : 0,
        // TVL comes from getTotalValueUSDC() which is already in 6-decimal USDC scale
        tvl: Number(formatUnits(tvlData as bigint, 6)),
        // Supply in 1e18
        supply: Number(formatUnits(supplyData as bigint, 18)),
        // Pending cash in 6-decimal USDC
        pendingCash: pendingCashData ? Number(formatUnits(pendingCashData as bigint, 6)) : 0,
        paused: false,
        emergency: false,
        buffer: 0,
        batchQueue: 0,
        solvency: 100.0,
        targetBufferRatio: 0,
    } : null;

    const refetch = () => {
        refetchNav();
        refetchTvl();
        refetchSupply();
        refetchPending();
    };

    return { poolState, isLoading, error: null, refetch };
}

/**
 * Public-safe test status for the temporary frontend QA tab.
 * No private keys, no solver secrets, no write calls.
 */
export function useFrontendTestStatus() {
    const name = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'name',
        chainId: CHAIN_ID,
    });
    const symbol = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'symbol',
        chainId: CHAIN_ID,
    });
    const nav = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getNAV',
        chainId: CHAIN_ID,
    });
    const tvl = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getTotalValueUSDC',
        chainId: CHAIN_ID,
    });
    const supply = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'totalSupply',
        chainId: CHAIN_ID,
    });
    const pendingCash = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'pendingCash',
        chainId: CHAIN_ID,
    });
    const batchThreshold = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'batchThreshold',
        chainId: CHAIN_ID,
    });
    const batchTimeout = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'batchTimeout',
        chainId: CHAIN_ID,
    });
    const tvlCap = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'tvlCap',
        chainId: CHAIN_ID,
    });
    const maxDepositPerTx = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'maxDepositPerTx',
        chainId: CHAIN_ID,
    });
    const shouldExecuteBatch = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'shouldExecuteBatch',
        chainId: CHAIN_ID,
    });
    const paused = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'paused',
        chainId: CHAIN_ID,
    });

    const refetch = () => {
        [name, symbol, nav, tvl, supply, pendingCash, batchThreshold, batchTimeout, tvlCap, maxDepositPerTx, shouldExecuteBatch, paused]
            .forEach((q) => q.refetch());
    };

    return {
        status: {
            vaultAddress: CONTRACTS.GL1_VAULT,
            usdcAddress: CONTRACTS.USDC,
            chainId: CHAIN_ID,
            name: name.data as string | undefined,
            symbol: symbol.data as string | undefined,
            navTotal: nav.data !== undefined ? Number(formatUnits(nav.data as bigint, 18)) : null,
            tvl: tvl.data !== undefined ? Number(formatUnits(tvl.data as bigint, 6)) : null,
            supply: supply.data !== undefined ? Number(formatUnits(supply.data as bigint, 18)) : null,
            pendingCash: pendingCash.data !== undefined ? Number(formatUnits(pendingCash.data as bigint, 6)) : null,
            batchThreshold: batchThreshold.data !== undefined ? Number(formatUnits(batchThreshold.data as bigint, 6)) : null,
            batchTimeoutMinutes: batchTimeout.data !== undefined ? Number(batchTimeout.data as bigint) / 60 : null,
            tvlCap: tvlCap.data !== undefined ? Number(formatUnits(tvlCap.data as bigint, 6)) : null,
            maxDepositPerTx: maxDepositPerTx.data !== undefined ? Number(formatUnits(maxDepositPerTx.data as bigint, 6)) : null,
            shouldExecuteBatch: shouldExecuteBatch.data as boolean | undefined,
            paused: paused.data as boolean | undefined,
        },
        isLoading: [name, symbol, nav, tvl, supply, pendingCash, batchThreshold, batchTimeout, tvlCap, maxDepositPerTx, shouldExecuteBatch, paused]
            .some((q) => q.isLoading),
        refetch,
    };
}

/**
 * Treasury state — not tracked on V2 (no separate treasury contract)
 */
export function useTreasuryState() {
    return { treasuryState: null, isLoading: false, error: null, refetch: () => { } };
}

/**
 * Get NAV (Net Asset Value) per GL1 token in USD (18-decimal scale → converted to float)
 */
export function useNAV() {
    const { data, isLoading, error, refetch } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getNAV',
        chainId: CHAIN_ID,
    });

    const { data: supplyData, refetch: refetchSupply } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'totalSupply',
        chainId: CHAIN_ID,
    });

    // nav = 0 when no data (caller should show '—' not '$0.00')
    const nav = data && supplyData && (supplyData as bigint) > 0n
        ? Number(formatUnits(data as bigint, 18)) / Number(formatUnits(supplyData as bigint, 18))
        : 0;
    return { nav, isLoading, error, refetch: () => { refetch(); refetchSupply(); } };
}

/**
 * Get user's USDC and GL1 balances
 */
export function useUserBalances() {
    const { address, isConnected } = useAccount();

    const { data: usdcBalance, isLoading: usdcLoading, error: usdcError, refetch: refetchUsdc } = useReadContract({
        address: CONTRACTS.USDC as `0x${string}`,
        abi: USDC_ABI,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
        chainId: CHAIN_ID,
        query: { enabled: isConnected && !!address },
    });

    if (usdcError) {
        console.error('🔴 [useUserBalances] USDC Error:', usdcError);
    }

    const { data: gl1Balance, isLoading: gl1Loading, refetch: refetchGl1 } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
        chainId: CHAIN_ID,
        query: { enabled: isConnected && !!address },
    });

    const { data: allowance, refetch: refetchAllowance } = useReadContract({
        address: CONTRACTS.USDC as `0x${string}`,
        abi: USDC_ABI,
        functionName: 'allowance',
        args: address ? [address, CONTRACTS.GL1_VAULT as `0x${string}`] : undefined,
        chainId: CHAIN_ID,
        query: { enabled: isConnected && !!address },
    });

    const refetchAll = () => {
        refetchUsdc();
        refetchGl1();
        refetchAllowance();
    };

    return {
        usdc: usdcBalance ? Number(formatUnits(usdcBalance as bigint, 6)) : 0,
        l1c: gl1Balance ? Number(formatUnits(gl1Balance as bigint, 18)) : 0,
        allowance: allowance ? Number(formatUnits(allowance as bigint, 6)) : 0,
        isLoading: usdcLoading || gl1Loading,
        isConnected,
        address,
        refetch: refetchAll,
    };
}

/**
 * Look up a specific redemption request by ID
 */
export function useRedeemRequest(requestId: number | null) {
    const { data, isLoading, refetch } = useReadContract({
        address: CONTRACTS.GL1_VAULT as `0x${string}`,
        abi: GL1_VAULT_ABI,
        functionName: 'getRedeemRequest',
        args: requestId !== null ? [BigInt(requestId)] : undefined,
        chainId: CHAIN_ID,
        query: { enabled: requestId !== null },
    });

    return { request: data ?? null, isLoading, refetch };
}

/** Deprecated in V2 — kept for import compatibility */
export function useClaimTickets() {
    return { ticketIds: [], isLoading: false, refetch: () => { } };
}

/** Deprecated in V2 — kept for import compatibility */
export function useTicketDetails(_ticketId: number) {
    return { details: null, isLoading: false, refetch: () => { } };
}

// ─── WRITE HOOKS ────────────────────────────────────────────────────────────────

/**
 * Approve USDC spending for the vault
 */
export function useApproveUSDC() {
    const { writeContract, data: hash, isPending, error } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const approve = (amount: number) => {
        const amountInWei = parseUnits(amount.toString(), 6);
        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.USDC as `0x${string}`,
            abi: USDC_ABI,
            functionName: 'approve',
            args: [CONTRACTS.GL1_VAULT as `0x${string}`, amountInWei],
            chainId: CHAIN_ID,
        });
    };

    const approveMax = () => {
        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.USDC as `0x${string}`,
            abi: USDC_ABI,
            functionName: 'approve',
            args: [CONTRACTS.GL1_VAULT as `0x${string}`, BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff')],
            chainId: CHAIN_ID,
        });
    };

    if (error) console.error('[useApproveUSDC] Error:', error);

    return { approve, approveMax, hash, isPending, isConfirming, isSuccess, error };
}

/**
 * Mint GL1 tokens by depositing USDC.
 * Matches HyperVaultV2.sol: deposit(uint256 usdcAmount) → uint256 shares
 */
export function useMint() {
    const { address } = useAccount();
    const { writeContract, data: hash, isPending, error } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const mint = (usdcAmount: number) => {
        if (!address) return;
        const amountInWei = parseUnits(usdcAmount.toString(), 6);

        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.GL1_VAULT as `0x${string}`,
            abi: GL1_VAULT_ABI,
            functionName: 'deposit',
            args: [amountInWei],       // single arg — matches the contract
            chainId: CHAIN_ID,
        });
    };

    if (error) console.error('[useMint] Error:', error);

    return { mint, hash, isPending, isConfirming, isSuccess, error };
}

/**
 * Redeem GL1 shares for USDC (async — creates a RedeemRequest).
 * Matches HyperVaultV2.sol: redeem(uint256 shares, uint256 _slippageBps) → uint256 requestId
 */
export function useRedeem() {
    const { address } = useAccount();
    const { writeContract, data: hash, isPending, error } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const redeem = (gl1Amount: number, slippageBps: number = FEES.DEFAULT_SLIPPAGE_BPS) => {
        if (!address) return;
        const sharesInWei = parseUnits(gl1Amount.toString(), 18);

        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.GL1_VAULT as `0x${string}`,
            abi: GL1_VAULT_ABI,
            functionName: 'redeem',
            args: [sharesInWei, BigInt(slippageBps)],  // two args — matches the contract
            chainId: CHAIN_ID,
        });
    };

    if (error) console.error('[useRedeem] Error:', error);

    return { redeem, hash, isPending, isConfirming, isSuccess, error };
}

/**
 * Cancel an unfilled redemption request (after 30-minute timeout).
 */
export function useCancelRedeem() {
    const { writeContract, data: hash, isPending, error } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const cancel = (requestId: number) => {
        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.GL1_VAULT as `0x${string}`,
            abi: GL1_VAULT_ABI,
            functionName: 'cancelRedeemRequest',
            args: [BigInt(requestId)],
            chainId: CHAIN_ID,
        });
    };

    if (error) console.error('[useCancelRedeem] Error:', error);

    return { cancel, hash, isPending, isConfirming, isSuccess, error };
}

/** @deprecated V2 is atomic — kept for import compatibility */
export function useClaimAsync() {
    return { claim: () => { }, hash: null, isPending: false, isConfirming: false, isSuccess: false, error: null };
}

/**
 * Testnet USDC faucet. Will revert on mainnet.
 */
export function useFaucet() {
    const { address } = useAccount();
    const { writeContract, data: hash, isPending, error } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const mintTestUSDC = (amount: number = 10000) => {
        if (!address) {
            console.error('[useFaucet] No address connected');
            return;
        }
        const amountInWei = parseUnits(amount.toString(), 6);
        // @ts-expect-error wagmi types
        writeContract({
            address: CONTRACTS.USDC as `0x${string}`,
            abi: USDC_ABI,
            functionName: 'mint',
            args: [address, amountInWei],
            chainId: CHAIN_ID,
        });
    };

    if (error) console.error('[useFaucet] Error:', error);

    return { mintTestUSDC, hash, isPending, isConfirming, isSuccess, error };
}

// ─── UTILITY FUNCTIONS ──────────────────────────────────────────────────────────

/** Calculate expected GL1 tokens from a USDC mint (client-side estimate) */
export function calculateMintTokens(usdcAmount: number, nav: number): number {
    if (!nav || nav === 0) return 0;
    const fee = usdcAmount * (FEES.MINT_FEE_BPS / FEES.BPS_DENOMINATOR);
    const amountAfterFee = usdcAmount - fee;
    return amountAfterFee / nav;
}

/** Calculate expected USDC from a redeem (client-side estimate, before solver fill) */
export function calculateRedeemValue(tokenAmount: number, nav: number, slippageBps = FEES.DEFAULT_SLIPPAGE_BPS): number {
    if (!nav || nav === 0) return 0;
    const grossValue = tokenAmount * nav;
    const slippage = grossValue * (slippageBps / FEES.BPS_DENOMINATOR);
    const fee = (grossValue - slippage) * (FEES.REDEEM_FEE_BPS / FEES.BPS_DENOMINATOR);
    return grossValue - slippage - fee;
}

/** Will always be false in V2 (no instant redemption buffer) */
export function willBeInstantRedemption(_redeemValue: number, _bufferAvailable: number): boolean {
    return false;
}

/** Format a wallet address for display */
export function formatAddress(address: string | undefined): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/** Format a number with commas and fixed decimal places */
export function formatNumber(num: number, decimals: number = 2): string {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}

/** Format a number as USD currency */
export function formatUSD(num: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

/** Format a number as a percentage */
export function formatPercent(num: number, decimals: number = 2): string {
    return `${num.toFixed(decimals)}%`;
}
