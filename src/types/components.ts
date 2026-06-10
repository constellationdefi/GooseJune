import { ReactNode, MouseEvent } from 'react';
import { LucideIcon } from 'lucide-react';

// View types
export type ViewType = 'landing' | 'protocol' | 'app' | 'points';

// Component Props
export interface FadeInProps {
    children: ReactNode;
    delay?: number;
}

export interface CountUpProps {
    value: string | number;
    suffix?: string;
    prefix?: string;
}

export interface BreadcrumbsProps {
    view: ViewType;
    setView: (view: ViewType) => void;
}

export interface TooltipProps {
    children: ReactNode;
    content: ReactNode;
}

export interface TabButtonProps {
    id: string;
    label: string;
    icon?: LucideIcon;
    active: boolean;
    onClick: (id: string) => void;
}

export interface CopyButtonProps {
    text: string;
    label?: string;
}

export interface SpotlightCardProps {
    children: ReactNode;
    className?: string;
    borderBeam?: boolean;
}

export interface MagneticButtonProps {
    children: ReactNode;
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
    className?: string;
}

export interface FlowPacketProps {
    y: number;
    delay: number;
}

export interface ToastProps {
    message: string;
    txHash?: string;
}

export interface EnhancedBackgroundProps {
    activeSection: boolean;
}

// Star particle type
export interface Star {
    x: number;
    y: number;
    baseSize: number;
    alpha: number;
    driftX: number;
    driftY: number;
    twinkleSpeed: number;
    twinklePhase: number;
    connectable: boolean;
    depth: number;
    color: string;
}

// Burst particle type
export interface BurstParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

// Ripple type
export interface Ripple {
    x: number;
    y: number;
    id: number;
}

// Landing section props
export interface LandingHeroProps {
    onLaunchApp: () => void;
    tvl: string;
    stats: {
        l1cPrice: string;
        holders: number;
    };
}

// Protocol section props
export interface PoolHealthProps {
    tvl: string;
    totalSupply: number;
}

// DApp props
export interface DAppProps {
    isMinting: boolean;
    inputAmount: string;
    setInputAmount: (val: string) => void;
    outputAmount: string;
    onMint: () => void;
    onRedeem: () => void;
    isMintMode: boolean;
    setIsMintMode: (mode: boolean) => void;
    userBalanceUSDC: number;
    userBalanceGL1: number;
    feePercent: number;
    isConnected: boolean;
    needsApproval: boolean;
    onApprove: () => void;
    isApproving: boolean;
    onFaucet?: () => void;
    isFauceting?: boolean;
}
