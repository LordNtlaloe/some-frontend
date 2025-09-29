// @/app/api/appointments/upcoming/route.ts
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

// GET upcoming appointments
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        const { searchParams } = new URL(request.url);
        const days = searchParams.get('days') || '7';

        const response = await fetch(`${API_BASE_URL}/appointments/upcoming?days=${days}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get upcoming appointments API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}