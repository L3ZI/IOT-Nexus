export async function GET() {
    try {
        const res = await fetch(
            "http://127.0.0.1:8000/sensor/history",
            {
                cache: "no-store"
            }
        );

        if (!res.ok) {
            return Response.json(
                { error: `External API returned ${res.status}` },
                { status: res.status }
            );
        }

        const data = await res.json();
        return Response.json(data);
    } catch (error) {
        console.error("Error fetching sensor data:", error);
        return Response.json(
            { error: "Failed to fetch sensor data" },
            { status: 500 }
        );
    }
}
