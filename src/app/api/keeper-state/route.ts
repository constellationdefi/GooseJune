import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

export async function GET(request: NextRequest) {
    try {
        // Path to keeper-bot's dashboard state file (sibling directory)
        const stateFilePath = path.resolve(process.cwd(), '../keeper-bot/dashboard-state.json');

        if (!fs.existsSync(stateFilePath)) {
            return NextResponse.json({
                error: 'Keeper bot state not available. Is the keeper running?',
                lastUpdate: null,
                poolState: null,
                hyperliquid: { accountValue: 0 },
                recentActions: [],
                status: 'Keeper Not Running'
            });
        }

        const data = fs.readFileSync(stateFilePath, 'utf-8');
        return NextResponse.json(JSON.parse(data));
    } catch (error: any) {
        return NextResponse.json({
            error: error.message,
            lastUpdate: null,
            poolState: null,
            hyperliquid: { accountValue: 0 },
            recentActions: [],
            status: 'Error'
        }, { status: 500 });
    }
}
