// @/app/api/appointments/route.ts
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// GET all appointments with filtering and pagination
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);

        // Build query string from search parameters
        const queryParams = new URLSearchParams();

        // Add all possible filter parameters
        const filters = ['patientId', 'staffId', 'status', 'type', 'startDate', 'endDate', 'page', 'limit'];
        filters.forEach(param => {
            const value = searchParams.get(param);
            if (value) queryParams.append(param, value);
        });

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/appointments${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get all appointments API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST create new appointment
export async function POST(request: NextRequest): Promise<NextResponse> {
    try {
        const body = await request.json();

        const response = await fetch(`${API_BASE_URL}/appointments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 201 : response.status });
    } catch (error) {
        console.error("Create appointment API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}