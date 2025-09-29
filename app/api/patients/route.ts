import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// GET all patients with search and pagination
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);

        // Build query string from search parameters
        const queryParams = new URLSearchParams();

        if (searchParams.get('search')) queryParams.append('search', searchParams.get('search')!);
        if (searchParams.get('page')) queryParams.append('page', searchParams.get('page')!);
        if (searchParams.get('limit')) queryParams.append('limit', searchParams.get('limit')!);

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/patients${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get all patients API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST create new patient


// POST create new patient
export async function POST(request: NextRequest): Promise<NextResponse> {
    try {
        const body = await request.json();

        console.log('Creating patient with data:', body);

        const response = await fetch(`${API_BASE_URL}/patients`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            throw new Error(`Backend returned ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return NextResponse.json(data, { status: 201 });

    } catch (error) {
        console.error("Create patient API error:", error);
        return NextResponse.json(
            { error: "Failed to create patient in backend" },
            { status: 502 }
        );
    }
}