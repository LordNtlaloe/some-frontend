// @/app/api/appointments/[id]/reminder/route.ts
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

// POST send appointment reminder
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
): Promise<NextResponse> {
    try {
        const { id } = params;

        const response = await fetch(`${API_BASE_URL}/appointments/${id}/reminder`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Send appointment reminder API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}