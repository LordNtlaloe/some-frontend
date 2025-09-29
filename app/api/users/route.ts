import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// GET all users with filtering and pagination
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);

        // Build query string from search parameters
        const queryParams = new URLSearchParams();

        if (searchParams.get('role')) queryParams.append('role', searchParams.get('role')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/users${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get all users API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(): Promise<NextResponse> {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}