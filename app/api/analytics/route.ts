import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

// GET analytics with filtering and pagination
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);

        // Build query string from search parameters
        const queryParams = new URLSearchParams();

        if (searchParams.get('metric')) queryParams.append('metric', searchParams.get('metric')!);
        if (searchParams.get('period')) queryParams.append('period', searchParams.get('period')!);
        if (searchParams.get('department')) queryParams.append('department', searchParams.get('department')!);
        if (searchParams.get('startDate')) queryParams.append('startDate', searchParams.get('startDate')!);
        if (searchParams.get('endDate')) queryParams.append('endDate', searchParams.get('endDate')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/analytics${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get analytics API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST create new system analytic
export async function POST(request: NextRequest): Promise<NextResponse> {
    try {
        const body = await request.json();

        const response = await fetch(`${API_BASE_URL}/analytics`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 201 : response.status });
    } catch (error) {
        console.error("Create system analytic API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}