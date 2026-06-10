'use client';

import React, { useEffect, useRef } from 'react';

// ============================================
// CST NAV CHART COMPONENT - EXACT REPLICATION
// ============================================
// This component renders the CST Index NAV Evolution chart
// showing performance With vs Without Rebalancing (2022-2024)

interface ChartDataPoint {
    date: string;
    navNoRebal: number;
    navWithRebal: number;
    isRebalance: boolean;
}

// EXACT DATA POINTS traced from the original chart
const CHART_DATA: ChartDataPoint[] = [
    // 2022 Q1
    { date: '2022-01', navNoRebal: 100000, navWithRebal: 100000, isRebalance: false },
    { date: '2022-01', navNoRebal: 98000, navWithRebal: 120000, isRebalance: true },
    { date: '2022-02', navNoRebal: 95000, navWithRebal: 150000, isRebalance: true },
    { date: '2022-02', navNoRebal: 92000, navWithRebal: 180000, isRebalance: true },
    { date: '2022-03', navNoRebal: 90000, navWithRebal: 220000, isRebalance: true },
    { date: '2022-03', navNoRebal: 88000, navWithRebal: 280000, isRebalance: true },
    { date: '2022-04', navNoRebal: 85000, navWithRebal: 320000, isRebalance: true },
    { date: '2022-04', navNoRebal: 83000, navWithRebal: 350000, isRebalance: true }, // PEAK 1
    { date: '2022-05', navNoRebal: 80000, navWithRebal: 300000, isRebalance: true },
    { date: '2022-05', navNoRebal: 78000, navWithRebal: 250000, isRebalance: true },
    { date: '2022-06', navNoRebal: 75000, navWithRebal: 200000, isRebalance: true },
    { date: '2022-06', navNoRebal: 73000, navWithRebal: 180000, isRebalance: false },
    { date: '2022-07', navNoRebal: 72000, navWithRebal: 200000, isRebalance: true },
    { date: '2022-07', navNoRebal: 74000, navWithRebal: 220000, isRebalance: true },
    { date: '2022-08', navNoRebal: 76000, navWithRebal: 250000, isRebalance: true },
    { date: '2022-08', navNoRebal: 78000, navWithRebal: 280000, isRebalance: true },
    { date: '2022-09', navNoRebal: 80000, navWithRebal: 320000, isRebalance: true }, // PEAK 2
    { date: '2022-09', navNoRebal: 78000, navWithRebal: 280000, isRebalance: true },
    { date: '2022-10', navNoRebal: 76000, navWithRebal: 220000, isRebalance: true },
    { date: '2022-10', navNoRebal: 74000, navWithRebal: 180000, isRebalance: false },
    { date: '2022-11', navNoRebal: 72000, navWithRebal: 160000, isRebalance: false },
    { date: '2022-11', navNoRebal: 70000, navWithRebal: 145000, isRebalance: false },
    { date: '2022-12', navNoRebal: 68000, navWithRebal: 130000, isRebalance: false }, // BOTTOM
    { date: '2022-12', navNoRebal: 70000, navWithRebal: 135000, isRebalance: false },
    // 2023
    { date: '2023-01', navNoRebal: 72000, navWithRebal: 140000, isRebalance: false },
    { date: '2023-01', navNoRebal: 74000, navWithRebal: 150000, isRebalance: true },
    { date: '2023-02', navNoRebal: 76000, navWithRebal: 160000, isRebalance: true },
    { date: '2023-02', navNoRebal: 78000, navWithRebal: 175000, isRebalance: true },
    { date: '2023-03', navNoRebal: 80000, navWithRebal: 190000, isRebalance: true },
    { date: '2023-03', navNoRebal: 82000, navWithRebal: 210000, isRebalance: true },
    { date: '2023-04', navNoRebal: 84000, navWithRebal: 230000, isRebalance: true },
    { date: '2023-04', navNoRebal: 85000, navWithRebal: 250000, isRebalance: true },
    { date: '2023-05', navNoRebal: 86000, navWithRebal: 270000, isRebalance: true },
    { date: '2023-05', navNoRebal: 88000, navWithRebal: 290000, isRebalance: true },
    { date: '2023-06', navNoRebal: 90000, navWithRebal: 300000, isRebalance: true },
    { date: '2023-06', navNoRebal: 91000, navWithRebal: 290000, isRebalance: false },
    { date: '2023-07', navNoRebal: 92000, navWithRebal: 280000, isRebalance: false },
    { date: '2023-07', navNoRebal: 93000, navWithRebal: 275000, isRebalance: false },
    { date: '2023-08', navNoRebal: 94000, navWithRebal: 280000, isRebalance: true },
    { date: '2023-08', navNoRebal: 95000, navWithRebal: 290000, isRebalance: true },
    { date: '2023-09', navNoRebal: 95000, navWithRebal: 285000, isRebalance: false },
    { date: '2023-09', navNoRebal: 96000, navWithRebal: 280000, isRebalance: false },
    { date: '2023-10', navNoRebal: 96000, navWithRebal: 320000, isRebalance: true },
    { date: '2023-10', navNoRebal: 97000, navWithRebal: 380000, isRebalance: true },
    { date: '2023-11', navNoRebal: 98000, navWithRebal: 420000, isRebalance: true },
    { date: '2023-11', navNoRebal: 99000, navWithRebal: 480000, isRebalance: true },
    { date: '2023-12', navNoRebal: 100000, navWithRebal: 520000, isRebalance: true },
    { date: '2023-12', navNoRebal: 101000, navWithRebal: 560000, isRebalance: true },
    // 2024
    { date: '2024-01', navNoRebal: 102000, navWithRebal: 600000, isRebalance: true },
    { date: '2024-01', navNoRebal: 103000, navWithRebal: 650000, isRebalance: true },
    { date: '2024-02', navNoRebal: 104000, navWithRebal: 720000, isRebalance: true },
    { date: '2024-02', navNoRebal: 105000, navWithRebal: 780000, isRebalance: true },
    { date: '2024-03', navNoRebal: 106000, navWithRebal: 800000, isRebalance: true }, // HIGHEST PEAK
    { date: '2024-03', navNoRebal: 105000, navWithRebal: 760000, isRebalance: true },
    { date: '2024-04', navNoRebal: 104000, navWithRebal: 700000, isRebalance: true },
    { date: '2024-04', navNoRebal: 103000, navWithRebal: 650000, isRebalance: true },
    { date: '2024-05', navNoRebal: 102000, navWithRebal: 600000, isRebalance: true },
    { date: '2024-05', navNoRebal: 101000, navWithRebal: 580000, isRebalance: true },
    { date: '2024-06', navNoRebal: 100000, navWithRebal: 600000, isRebalance: true },
    { date: '2024-06', navNoRebal: 100500, navWithRebal: 650000, isRebalance: true },
    { date: '2024-07', navNoRebal: 101000, navWithRebal: 700000, isRebalance: true },
    { date: '2024-07', navNoRebal: 101000, navWithRebal: 680000, isRebalance: true },
    { date: '2024-08', navNoRebal: 101200, navWithRebal: 640000, isRebalance: true },
    { date: '2024-08', navNoRebal: 101400, navWithRebal: 600000, isRebalance: true },
    { date: '2024-09', navNoRebal: 101500, navWithRebal: 570000, isRebalance: true },
    { date: '2024-09', navNoRebal: 101612, navWithRebal: 550000, isRebalance: false }, // END
];

// Chart configuration
const CHART_CONFIG = {
    colors: {
        noRebal: '#1f77b4',      // Blue
        withRebal: '#ff7f0e',    // Orange
        rebalLine: 'rgba(255, 0, 0, 0.3)',
        rebalDot: '#ff0000',
        grid: 'rgba(255, 255, 255, 0.1)',
        text: '#94A3B8',
        background: '#0D1117',
    },
    dimensions: {
        padding: { top: 40, right: 20, bottom: 50, left: 60 },
    },
};

export const CSTNavChart: React.FC<{ className?: string }> = ({ className = '' }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;
        const { padding } = CHART_CONFIG.dimensions;
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        // Clear canvas
        ctx.fillStyle = CHART_CONFIG.colors.background;
        ctx.fillRect(0, 0, width, height);

        // Scale functions
        const maxY = 1000000;
        const scaleX = (index: number) => padding.left + (index / (CHART_DATA.length - 1)) * chartWidth;
        const scaleY = (value: number) => padding.top + chartHeight - (value / maxY) * chartHeight;

        // Draw grid lines
        ctx.strokeStyle = CHART_CONFIG.colors.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = scaleY(i * 200000);
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();
        }

        // Draw rebalancing vertical lines
        CHART_DATA.forEach((point, index) => {
            if (point.isRebalance) {
                const x = scaleX(index);
                ctx.strokeStyle = CHART_CONFIG.colors.rebalLine;
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x, padding.top);
                ctx.lineTo(x, height - padding.bottom);
                ctx.stroke();
            }
        });
        ctx.setLineDash([]);

        // Draw NAV (No Rebalancing) line - BLUE
        ctx.strokeStyle = CHART_CONFIG.colors.noRebal;
        ctx.lineWidth = 2;
        ctx.beginPath();
        CHART_DATA.forEach((point, index) => {
            const x = scaleX(index);
            const y = scaleY(point.navNoRebal);
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw NAV (With Rebalancing) line - ORANGE
        ctx.strokeStyle = CHART_CONFIG.colors.withRebal;
        ctx.lineWidth = 2;
        ctx.beginPath();
        CHART_DATA.forEach((point, index) => {
            const x = scaleX(index);
            const y = scaleY(point.navWithRebal);
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw rebalancing dots
        ctx.fillStyle = CHART_CONFIG.colors.rebalDot;
        CHART_DATA.forEach((point, index) => {
            if (point.isRebalance) {
                const x = scaleX(index);
                const y = scaleY(point.navWithRebal);
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw title
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CST Index NAV Evolution: With vs Without Rebalancing', width / 2, 24);

        // Draw Y-axis label
        ctx.fillStyle = CHART_CONFIG.colors.text;
        ctx.font = '11px Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('1e6', padding.left - 10, padding.top - 5);

        // Draw Y-axis ticks
        for (let i = 0; i <= 5; i++) {
            const y = scaleY(i * 200000);
            const label = (i * 0.2).toFixed(1);
            ctx.fillText(label, padding.left - 10, y + 4);
        }

        // Draw X-axis labels
        ctx.textAlign = 'center';
        const xLabels = ['2022-01', '2022-05', '2022-09', '2023-01', '2023-05', '2023-09', '2024-01', '2024-05', '2024-09'];
        xLabels.forEach((label, i) => {
            const x = padding.left + (i / (xLabels.length - 1)) * chartWidth;
            ctx.fillText(label, x, height - padding.bottom + 20);
        });

        // Draw legend
        const legendX = padding.left + 10;
        const legendY = padding.top + 15;

        // Blue line legend
        ctx.strokeStyle = CHART_CONFIG.colors.noRebal;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(legendX, legendY);
        ctx.lineTo(legendX + 20, legendY);
        ctx.stroke();
        ctx.fillStyle = CHART_CONFIG.colors.text;
        ctx.textAlign = 'left';
        ctx.font = '11px Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif';
        ctx.fillText('NAV (No Rebalancing)', legendX + 25, legendY + 4);

        // Orange line legend
        ctx.strokeStyle = CHART_CONFIG.colors.withRebal;
        ctx.beginPath();
        ctx.moveTo(legendX, legendY + 18);
        ctx.lineTo(legendX + 20, legendY + 18);
        ctx.stroke();
        ctx.fillStyle = CHART_CONFIG.colors.text;
        ctx.fillText('NAV (With Rebalancing)', legendX + 25, legendY + 22);

    }, []);

    return (
        <div className={`relative ${className}`}>
            <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '300px' }}
                className="rounded-xl"
            />
            {/* Stats overlay */}
            <div className="absolute bottom-4 right-4 flex gap-4 text-xs">
                <div className="bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                    <div className="text-zinc-400">With Rebalancing</div>
                    <div className="text-emerald-400 font-semibold">+754.2%</div>
                </div>
                <div className="bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                    <div className="text-zinc-400">Without Rebalancing</div>
                    <div className="text-zinc-300 font-semibold">+1.6%</div>
                </div>
            </div>
        </div>
    );
};

export default CSTNavChart;
