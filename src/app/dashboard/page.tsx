'use client';

import { useEffect, useState } from 'react';

interface SolverState {
    lastUpdate: string;
    poolState: {
        tvl: number;
        nav: number;
        supply: number;
        buffer: number;
        batchQueue: number;
        solvency: number;
        paused: boolean;
        treasury: { btc: number; eth: number; sol: number; hype: number; total: number };
        solverBalance: number;
    } | null;
    hyperliquid: { accountValue: number };
    recentActions: { time: string; action: string; details: string }[];
    status: string;
    error?: string;
}

export default function Dashboard() {
    const [state, setState] = useState<SolverState | null>(null);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const fetchState = async () => {
        try {
            const res = await fetch('/api/keeper-state');
            const data = await res.json();
            setState(data);
        } catch (err) {
            setState({
                lastUpdate: '',
                poolState: null,
                hyperliquid: { accountValue: 0 },
                recentActions: [],
                status: 'Failed to connect to API',
                error: 'Network error'
            });
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchState();
        const interval = setInterval(fetchState, 3000); // Refresh every 3 seconds
        return () => clearInterval(interval);
    }, []);

    const pool = state?.poolState;

    return (
        <div style={{
            padding: '20px',
            fontFamily: 'Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif',
            backgroundColor: '#fff',
            minHeight: '100vh',
            color: '#000'
        }}>
            <h1 style={{ marginBottom: '10px' }}>🤖 Atomic Solver Dashboard</h1>
            <p style={{ color: '#666', marginBottom: '5px' }}>
                Last Update: {mounted && state?.lastUpdate ? new Date(state.lastUpdate).toLocaleString() : 'Loading...'}
            </p>
            <p style={{
                marginBottom: '20px',
                color: state?.status === 'Running' ? 'green' : state?.status === 'PAUSED' ? 'red' : 'orange',
                fontWeight: 'bold'
            }}>
                Status: {state?.status || 'Unknown'}
            </p>

            {loading && <p>Loading data from Atomic Solver...</p>}
            {state?.error && <p style={{ color: 'red' }}>⚠️ {state.error}</p>}

            {/* Pool State Table */}
            <h2 style={{ marginTop: '20px', marginBottom: '10px' }}>Pool State (On-Chain)</h2>
            <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: '600px' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f0f0f0' }}>
                        <th style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'left' }}>Metric</th>
                        <th style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>Value</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>TVL</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.tvl?.toLocaleString() || '-'}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>NAV (Price per GL1)</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.nav?.toFixed(4) || '-'}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>GL1 Supply</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            {pool?.supply?.toLocaleString() || '-'} GL1
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Buffer</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.buffer?.toLocaleString() || '-'}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Batch Queue</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.batchQueue?.toLocaleString() || '-'}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Solvency</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            {pool?.solvency?.toFixed(2) || '-'}%
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Atomic Solver USDC Balance</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.solverBalance?.toLocaleString() || '-'}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Hyperliquid State */}
            <h2 style={{ marginTop: '30px', marginBottom: '10px' }}>Hyperliquid (Off-Chain)</h2>
            <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: '600px' }}>
                <tbody>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Account Value</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>
                            ${state?.hyperliquid?.accountValue?.toFixed(2) || '-'}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ border: '1px solid #ccc', padding: '8px' }}>Treasury (On-Chain Report)</td>
                        <td style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'right' }}>
                            ${pool?.treasury?.total?.toLocaleString() || '-'}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Recent Actions */}
            <h2 style={{ marginTop: '30px', marginBottom: '10px' }}>Recent Solver Actions</h2>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f0f0f0' }}>
                        <th style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'left' }}>Time</th>
                        <th style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'left' }}>Action</th>
                        <th style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'left' }}>Details</th>
                    </tr>
                </thead>
                <tbody>
                    {(!state?.recentActions || state.recentActions.length === 0) ? (
                        <tr>
                            <td colSpan={3} style={{ border: '1px solid #ccc', padding: '8px', textAlign: 'center' }}>
                                No actions yet
                            </td>
                        </tr>
                    ) : (
                        state.recentActions.slice(0, 20).map((action, i) => (
                            <tr key={i} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                                <td style={{ border: '1px solid #ccc', padding: '8px', fontSize: '12px' }}>
                                    {mounted ? new Date(action.time).toLocaleTimeString() : action.time}
                                </td>
                                <td style={{
                                    border: '1px solid #ccc',
                                    padding: '8px',
                                    fontWeight: 'bold',
                                    color: action.action.includes('BATCH') ? 'blue' :
                                        action.action.includes('ORDER') ? 'green' :
                                            action.action.includes('BRIDGE') ? 'purple' : 'black'
                                }}>
                                    {action.action}
                                </td>
                                <td style={{ border: '1px solid #ccc', padding: '8px' }}>{action.details}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <p style={{ marginTop: '30px', color: '#999', fontSize: '12px' }}>
                Auto-refresh: 3s | Data source: Atomic Solver (dashboard-state.json)
            </p>
        </div>
    );
}
