// ─── Contract Addresses (HyperEVM — Goose Protocol V2) ─────────────────────────
export const CONTRACTS = {
    // Main HyperVault Contract (Goose V2 on HyperEVM)
    GL1_VAULT: process.env.NEXT_PUBLIC_GL1_VAULT_ADDRESS || '0x4FD25aF5727862C01354cCAfB52D5501201e6b16',

    // USDC Token (HyperEVM)
    USDC: process.env.NEXT_PUBLIC_USDC_ADDRESS || '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
};

// ─── HyperVaultV2 ABI (matches HyperVaultV2.sol exactly) ───────────────────────
export const GL1_VAULT_ABI = [
    // ─── Read Functions ──────────────────────────────────────────────────────
    'function getNAV() public view returns (uint256)',
    'function getTotalValueUSDC() public view returns (uint256)',
    'function totalSupply() external view returns (uint256)',
    'function balanceOf(address account) external view returns (uint256)',
    'function decimals() external view returns (uint8)',
    'function name() external view returns (string)',
    'function symbol() external view returns (string)',
    'function mintFee() external view returns (uint256)',
    'function redeemFee() external view returns (uint256)',
    'function BPS_DIVISOR() external view returns (uint256)',
    'function pendingCash() external view returns (uint256)',
    'function batchThreshold() external view returns (uint256)',
    'function batchTimeout() external view returns (uint256)',
    'function batchSlippageBps() external view returns (uint256)',
    'function tvlCap() external view returns (uint256)',
    'function paused() external view returns (bool)',
    'function shouldExecuteBatch() external view returns (bool)',
    'function needsRebalancing() external view returns (bool)',
    'function getMaxDeviation() external view returns (uint256)',
    'function getAssets() external view returns ((address token, uint256 targetWeight, address oracle)[])',
    'function getAssetCount() external view returns (uint256)',
    'function getRedeemRequest(uint256 requestId) external view returns ((address user, uint256 shares, uint256 timestamp, bool filled, bool cancelled, uint256 slippageBps))',

    // ─── User Write Functions ────────────────────────────────────────────────
    /**
     * deposit(uint256 usdcAmount) → uint256 shares
     * User deposits USDC and receives GL1 tokens instantly at current NAV.
     * Protocol fee (0.10%) is deducted before minting.
     */
    'function deposit(uint256 usdcAmount) external returns (uint256 shares)',

    /**
     * redeem(uint256 shares, uint256 _slippageBps) → uint256 requestId
     * Burns GL1 shares and creates an async redemption request.
     * slippageBps: solver margin tolerance (min 25 = 0.25%, max 500 = 5.00%)
     */
    'function redeem(uint256 shares, uint256 _slippageBps) external returns (uint256 requestId)',

    /**
     * cancelRedeemRequest(uint256 requestId)
     * Cancels an unfilled redemption after 30 minutes timeout.
     * Re-mints GL1 shares back to the user.
     */
    'function cancelRedeemRequest(uint256 requestId) external',

    // ─── Events ─────────────────────────────────────────────────────────────
    'event Deposited(address indexed user, uint256 usdcAmount, uint256 sharesMinted, uint256 feeAmount)',
    'event BatchReady(uint256 pendingAmount)',
    'event BatchSolved(address indexed solver, uint256 usdcAmount, uint256 assetValueDelivered)',
    'event RedeemRequested(uint256 indexed requestId, address indexed user, uint256 shares)',
    'event RedeemSolved(uint256 indexed requestId, address indexed solver, uint256 usdcPaidToUser)',
    'event RedeemCancelled(uint256 indexed requestId, address indexed user)',
    'event RebalanceExecuted(address indexed solver, uint256 valueIn, uint256 valueOut)',
] as const;

// ─── USDC ABI ───────────────────────────────────────────────────────────────────
export const USDC_ABI = [
    'function balanceOf(address owner) external view returns (uint256)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function transfer(address to, uint256 amount) external returns (bool)',
    'function transferFrom(address from, address to, uint256 amount) external returns (bool)',
    'function decimals() external view returns (uint8)',
    'function name() external view returns (string)',
    'function symbol() external view returns (string)',
    // Testnet faucet only — will revert on mainnet
    'function mint(address to, uint256 amount) external',
] as const;

// ─── Fee Constants (matching HyperVaultV2.sol) ──────────────────────────────────
export const FEES = {
    MINT_FEE_BPS: 10,          // 0.10%
    REDEEM_FEE_BPS: 10,        // 0.10%
    BPS_DENOMINATOR: 10000,
    MIN_SLIPPAGE_BPS: 25,      // 0.25% — minimum solver margin
    MAX_SLIPPAGE_BPS: 500,     // 5.00% — maximum solver margin
    DEFAULT_SLIPPAGE_BPS: 25,  // 0.25% — default for UI
};

// ─── Batch Constants ────────────────────────────────────────────────────────────
export const BATCH = {
    THRESHOLD_USDC: 40e6,         // $40 — launch test threshold
    TIMEOUT_SECONDS: 4 * 60 * 60, // 4 hours — max wait before force-trigger
    REFUND_TIMEOUT: 30 * 60,      // 30 minutes — user can cancel after this
};

// ─── Network ────────────────────────────────────────────────────────────────────
export const CHAIN_ID = 999; // HyperEVM Mainnet

// ─── Legacy (do not use) ────────────────────────────────────────────────────────
/** @deprecated Use FEES.BPS_DENOMINATOR instead */
export const BUFFER = {
    INITIAL_RATIO_BPS: 0,
    MIN_RATIO_BPS: 0,
    MAX_RATIO_BPS: 0,
};
