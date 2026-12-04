
const GOOGLE_CALENDAR_API =
    "https://www.googleapis.com/calendar/v3";

export async function getCalendarEvents(accessToken, startDate, endDate) {
    if (!accessToken) {
        throw new Error("Não existe autorização para consultar o calendário.");
    }

    const params = new URLSearchParams({
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        singleEvents: "true",
        orderBy: "startTime",
        maxResults: "250",
    });

    const response = await fetch(
        `${GOOGLE_CALENDAR_API}/calendars/primary/events?${params}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        throw new Error(
            error.error?.message ||
            "Não foi possível carregar os eventos do Google Calendar."
        );
    }

    const data = await response.json();

    return data.items || [];
}
