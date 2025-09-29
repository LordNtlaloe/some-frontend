import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

interface RouteParams {
    params: {
        patientId: string;
    };
}

// GET all treatment patterns for a specific patient
export async function GET(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { patientId } = params;
        const { searchParams } = new URL(request.url);

        // Build query string
        const queryParams = new URLSearchParams();
        if (searchParams.get('patternType')) queryParams.append('patternType', searchParams.get('patternType')!);
        if (searchParams.get('isActive')) queryParams.append('isActive', searchParams.get('isActive')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/treatment-patterns/patient/${patientId}${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get patient treatment patterns API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(): Promise<NextResponse> {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}