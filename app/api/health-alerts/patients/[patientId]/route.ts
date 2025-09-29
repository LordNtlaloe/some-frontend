import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

interface RouteParams {
    params: {
        patientId: string;
    };
}

// GET all health alerts for a specific patient
export async function GET(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { patientId } = params;
        const { searchParams } = new URL(request.url);

        // Build query string
        const queryParams = new URLSearchParams();
        if (searchParams.get('type')) queryParams.append('type', searchParams.get('type')!);
        if (searchParams.get('severity')) queryParams.append('severity', searchParams.get('severity')!);
        if (searchParams.get('isResolved')) queryParams.append('isResolved', searchParams.get('isResolved')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/health-alerts/patient/${patientId}${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get patient health alerts API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(): Promise<NextResponse> {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}