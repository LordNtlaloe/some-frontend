import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://your-backend.onrender.com";

interface RouteParams {
    params: {
        id: string;
    };
}

// GET specific lab result
export async function GET(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { id } = params;

        const response = await fetch(`${API_BASE_URL}/lab-results/${id}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Get lab result API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// PUT update lab result
export async function PUT(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { id } = params;
        const body = await request.json();

        const response = await fetch(`${API_BASE_URL}/lab-results/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Update lab result API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// DELETE lab result
export async function DELETE(request: NextRequest, { params }: RouteParams): Promise<NextResponse> {
    try {
        const { id } = params;

        const response = await fetch(`${API_BASE_URL}/lab-results/${id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.ok ? 200 : response.status });
    } catch (error) {
        console.error("Delete lab result API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}