import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

interface RouteParams {
    params: {
        id: string;
    };
}

// PUT mark prescription as dispensed
export async function PUT(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { id } = params;

        const response = await fetch(`${API_BASE_URL}/prescriptions/${id}/dispensed`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Mark prescription as dispensed API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function GET(): Promise<NextResponse> {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}