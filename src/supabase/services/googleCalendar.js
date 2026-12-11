export async function getCalendarEvents(accessToken, startDate, endDate) {
  const params = new URLSearchParams({
    timeMin: startDate.toISOString(),
    timeMax: endDate.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "100",
  });

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    let errorMessage = "Erro ao consultar o Google Calendar.";

    try {
      const error = await response.json();
      errorMessage = error.error?.message || errorMessage;
    } catch {
      // Mantém a mensagem genérica se a resposta não for JSON.
    }

    const error = new Error(errorMessage);
    error.status = response.status;

    throw error;
  }

  const data = await response.json();

  return data.items || [];
}
