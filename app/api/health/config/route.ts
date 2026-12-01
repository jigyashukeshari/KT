import { NextRequest, NextResponse } from 'next/server';
import config from '@/lib/config';

export async function GET(request: NextRequest) {
    try {
        // const config = {
        //     appName: 'Keshari Travels',
        //     version: '1.0.0',
        //     environment: process.env.NODE_ENV || 'development',
        //     apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000',
        // };
        const configToShow = {
            appName: 'Keshari Travels',
            version: config.app.version,
            environment: config.app.env,
            apiBaseUrl: config.app.apiUrl,
            cors: config.cors,
        }

        const configData = configToShow

        return NextResponse.json(configData, { status: 200 });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to fetch config', errorMessage: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}