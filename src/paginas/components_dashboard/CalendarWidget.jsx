import React, { useEffect, useMemo, useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { getCalendarEvents } from "../../supabase/services/googleCalendar";

const WEEK_DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function getEventDate(event) {
  if (event.start.date) {
    const [year, month, day] = event.start.date.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  return new Date(event.start.dateTime);
}

function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

// Logótipo oficial multicolorido da Google
function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path fill="#FBBC05" d="M12.6 27.5a12 12 0 0 1 0-7V15H5.8a20 20 0 0 0 0 18Z" />
      <path
        fill="#EA4335"
        d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.2 11.4-8.2Z"
      />
    </svg>
  );
}

function CalendarWidget() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);

  const today = new Date();
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Autorização Google
  const login = useGoogleLogin({
    scope: "https://www.googleapis.com/auth/calendar.events.readonly",

    onSuccess: (response) => {
      setAccessToken(response.access_token);
      setEvents([]);
      setError("");
    },

    onError: () => {
      setError("Não foi possível ligar à tua conta Google.");
    },
  });

  // Carregar eventos do mês selecionado
  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;

    async function fetchEvents() {
      setLoading(true);
      setError("");

      const monthStart = new Date(year, month, 1);
      const monthEnd = new Date(year, month + 1, 1);

      try {
        const result = await getCalendarEvents(accessToken, monthStart, monthEnd);

        if (!cancelled) {
          setEvents(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.status === 401
              ? "A autorização Google expirou. Clica no ícone para voltar a ligar."
              : err.message || "Não foi possível carregar os eventos."
          );

          setEvents([]);

          if (err.status === 401) {
            setAccessToken(null);
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => {
      cancelled = true;
    };
  }, [accessToken, year, month, refreshKey]);

  // Gerar os dias do calendário
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const offset = (firstDay.getDay() + 6) % 7;
    const totalDays = Math.ceil((offset + lastDay.getDate()) / 7) * 7;

    return Array.from({ length: totalDays }, (_, index) => {
      const dayNumber = index - offset + 1;
      return new Date(year, month, dayNumber);
    });
  }, [year, month]);

  // Eventos do dia selecionado
  const selectedEvents = useMemo(() => {
    return events
      .filter((event) => {
        if (!event.start?.date && !event.start?.dateTime) {
          return false;
        }

        return isSameDay(getEventDate(event), selectedDate);
      })
      .sort((a, b) => getEventDate(a) - getEventDate(b));
  }, [events, selectedDate]);

  // Identificar os dias com eventos
  const eventDates = useMemo(() => {
    return new Set(
      events
        .filter((event) => event.start?.date || event.start?.dateTime)
        .map((event) => {
          const date = getEventDate(event);
          return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        })
    );
  }, [events]);

  // Mudar de mês
  const changeMonth = (amount) => {
    const newMonth = new Date(year, month + amount, 1);

    setCurrentMonth(newMonth);
    setSelectedDate(newMonth);
  };

  // Formatar hora do evento
  const formatEventTime = (event) => {
    if (event.start.date) {
      return "Todo o dia";
    }

    return new Date(event.start.dateTime).toLocaleTimeString("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Ação do ícone Google
  const handleGoogleClick = () => {
    if (accessToken) {
      setRefreshKey((previous) => previous + 1);
    } else {
      login();
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-6 bg-white">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-400">Calendário</p>
        </div>

        <div className="flex items-center gap-3">
          {accessToken && (
            <span
              className="w-2 h-2 rounded-full bg-green-500"
              title="Google Calendar ligado"
              aria-label="Google Calendar ligado"
            />
          )}

          <button
            type="button"
            onClick={handleGoogleClick}
            title={accessToken ? "Atualizar eventos do Google Calendar" : "Ligar Google Calendar"}
            aria-label={
              accessToken ? "Atualizar eventos do Google Calendar" : "Ligar Google Calendar"
            }
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
            ) : (
              <GoogleIcon />
            )}
          </button>
        </div>
      </div>

      {/* Navegação mensal */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-medium capitalize">
          {MONTHS[month]} {year}
        </h3>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Mês anterior"
            className="w-8 h-8 border border-gray-200 rounded-md hover:bg-gray-50"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Mês seguinte"
            className="w-8 h-8 border border-gray-200 rounded-md hover:bg-gray-50"
          >
            ›
          </button>
        </div>
      </div>

      {/* Dias da semana */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEK_DAYS.map((day) => (
          <div key={day} className="text-center text-xs text-gray-400 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Grelha do calendário */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((date, index) => {
          const isCurrentMonth = date.getMonth() === month;
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selectedDate);

          const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
          const hasEvents = eventDates.has(dateKey);

          return (
            <button
              type="button"
              key={index}
              onClick={() => setSelectedDate(date)}
              aria-label={date.toLocaleDateString("pt-PT")}
              aria-pressed={isSelected}
              className={`min-h-11 flex flex-col items-center justify-center rounded-md text-sm transition-colors ${
                !isCurrentMonth ? "text-gray-300" : "text-gray-700 hover:bg-gray-100"
              } ${isSelected ? "bg-gray-900 text-white hover:bg-gray-800" : ""}`}
            >
              <span className={isToday && !isSelected ? "font-bold" : ""}>{date.getDate()}</span>

              {hasEvents && (
                <span
                  className={`w-1 h-1 rounded-full mt-1 ${isSelected ? "bg-white" : "bg-blue-500"}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Eventos do dia selecionado */}
      <div className="border-t border-gray-100 mt-6 pt-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-sm capitalize">
            {selectedDate.toLocaleDateString("pt-PT", {
              day: "numeric",
              month: "long",
            })}
          </h3>

          {loading && <span className="text-xs text-gray-400">A atualizar...</span>}
        </div>

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        {!accessToken && !error && (
          <p className="text-xs text-gray-400 mb-3">Ligar o Google API para importar eventos.</p>
        )}

        {!loading && accessToken && !error && selectedEvents.length === 0 && (
          <p className="text-sm text-gray-400 py-3">Não existem eventos para este dia.</p>
        )}

        <div className="space-y-3">
          {selectedEvents.map((event) => (
            <div key={event.id} className="flex items-start gap-3">
              <div className="w-1 self-stretch rounded-full bg-blue-500" />

              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800">
                  {event.summary || "Evento sem título"}
                </p>

                <p className="text-xs text-gray-400 mt-1">{formatEventTime(event)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rodapé */}
      <div className="border-t border-gray-100 mt-5 pt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-400">
          {accessToken ? "Ligado ao Google Calendar" : ""}
        </span>

        <a
          href="https://calendar.google.com/calendar/u/0/r"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-gray-700 hover:text-black"
        >
          Abrir calendário ↗
        </a>
      </div>
    </div>
  );
}

export default CalendarWidget;
