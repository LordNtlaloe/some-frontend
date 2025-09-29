import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

// GET all audit logs with filtering and pagination
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);

        // Build query string from search parameters
        const queryParams = new URLSearchParams();

        if (searchParams.get('action')) queryParams.append('action', searchParams.get('action')!);
        if (searchParams.get('userId')) queryParams.append('userId', searchParams.get('userId')!);
        if (searchParams.get('resource')) queryParams.append('resource', searchParams.get('resource')!);
        if (searchParams.get('resourceId')) queryParams.append('resourceId', searchParams.get('resourceId')!);
        if (searchParams.get('startDate')) queryParams.append('startDate', searchParams.get('startDate')!);
        if (searchParams.get('endDate')) queryParams.append('endDate', searchParams.get('endDate')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/audits${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get audit logs API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST create new audit log
export async function POST(request: NextRequest): Promise<NextResponse> {
    try {
        const body = await request.json();

        const response = await fetch(`${API_BASE_URL}/audits`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 201 : response.status });
    } catch (error) {
        console.error("Create audit log API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}