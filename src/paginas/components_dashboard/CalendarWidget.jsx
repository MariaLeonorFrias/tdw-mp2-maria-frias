
import React, { useEffect, useMemo, useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { getCalendarEvents } from "../../supabase/services/googleCalendar";

const WEEK_DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const MONTHS = [
    "janeiro", "fevereiro", "março", "abril",
    "maio", "junho", "julho", "agosto",
    "setembro", "outubro", "novembro", "dezembro",
];

// Converte a data de início de um evento para uma data local.
// Os eventos de dia inteiro vêm no formato YYYY-MM-DD.
function getEventDate(event) {
    if (event.start.date) {
        const [year, month, day] = event.start.date.split("-").map(Number);
        return new Date(year, month - 1, day);
    }

    return new Date(event.start.dateTime);
}

function CalendarWidget() {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState(new Date());

    const today = new Date();

    // Guardar ano e mês em variáveis simples
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // Autenticação Google
    const login = useGoogleLogin({
        scope: "https://www.googleapis.com/auth/calendar.readonly",

        onSuccess: (response) => {
            setAccessToken(response.access_token);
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
                const result = await getCalendarEvents(
                    accessToken,
                    monthStart,
                    monthEnd
                );

                if (!cancelled) {
                    setEvents(result);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message ||
                        "Não foi possível carregar os eventos do calendário."
                    );
                    setEvents([]);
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
    }, [accessToken, year, month]);

    // Gerar os dias apresentados no calendário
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

    // Comparar duas datas
    const isSameDay = (dateA, dateB) =>
        dateA.getFullYear() === dateB.getFullYear() &&
        dateA.getMonth() === dateB.getMonth() &&
        dateA.getDate() === dateB.getDate();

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

    // Identificar os dias que têm eventos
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

    const googleCalendarUrl = "https://calendar.google.com/calendar/u/0/r";

    return (
        <div className="border border-gray-200 rounded-xl p-6 bg-white">

            {/* Cabeçalho */}
            <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                    <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                        Organização
                    </p>

                    <h2 className="text-xl font-semibold text-gray-900">
                        O teu calendário
                    </h2>
                </div>

                <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-500 hover:text-black transition-colors whitespace-nowrap"
                >
                    Google Calendar ↗
                </a>
            </div>

            {/* Estado inicial: ligar conta Google */}
            {!accessToken ? (
                <div className="min-h-64 bg-gray-50 rounded-lg flex flex-col items-center justify-center text-center p-8">
                    <div className="w-12 h-12 border border-gray-200 rounded-full bg-white flex items-center justify-center mb-5">
                        <span className="text-xl text-gray-400">▦</span>
                    </div>

                    <h3 className="font-medium text-gray-800">
                        A tua agenda num só lugar.
                    </h3>

                    <p className="text-sm text-gray-500 mt-2 max-w-xs leading-relaxed">
                        Liga a tua conta Google para consultares os teus próximos eventos.
                    </p>

                    <button
                        onClick={() => login()}
                        className="mt-6 px-5 py-3 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-700 transition-colors"
                    >
                        Ligar Google Calendar
                    </button>

                    {error && (
                        <p className="text-sm text-red-500 mt-4">{error}</p>
                    )}
                </div>
            ) : (
                <>
                    {/* Navegação mensal */}
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-lg font-medium capitalize">
                            {MONTHS[month]} {year}
                        </h3>

                        <div className="flex gap-2">
                            <button
                                onClick={() => changeMonth(-1)}
                                aria-label="Mês anterior"
                                className="w-8 h-8 border border-gray-200 rounded-md hover:bg-gray-50"
                            >
                                ‹
                            </button>

                            <button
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
                            <div
                                key={day}
                                className="text-center text-xs text-gray-400 py-2"
                            >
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
                                    key={index}
                                    onClick={() => setSelectedDate(date)}
                                    aria-label={date.toLocaleDateString("pt-PT")}
                                    className={`min-h-11 flex flex-col items-center justify-center rounded-md text-sm transition-colors ${
                                        !isCurrentMonth
                                            ? "text-gray-300"
                                            : "text-gray-700 hover:bg-gray-100"
                                    } ${
                                        isSelected
                                            ? "bg-gray-900 text-white hover:bg-gray-800"
                                            : ""
                                    }`}
                                >
                  <span className={isToday && !isSelected ? "font-bold" : ""}>
                    {date.getDate()}
                  </span>

                                    {hasEvents && (
                                        <span
                                            className={`w-1 h-1 rounded-full mt-1 ${
                                                isSelected ? "bg-white" : "bg-blue-500"
                                            }`}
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

                            {loading && (
                                <span className="text-xs text-gray-400">
                  A atualizar...
                </span>
                            )}
                        </div>

                        {error && (
                            <p className="text-sm text-red-500">{error}</p>
                        )}

                        {!loading && !error && selectedEvents.length === 0 && (
                            <p className="text-sm text-gray-400 py-3">
                                Não existem eventos para este dia.
                            </p>
                        )}

                        <div className="space-y-3">
                            {selectedEvents.map((event) => (
                                <div
                                    key={event.id}
                                    className="flex items-start gap-3"
                                >
                                    <div className="w-1 self-stretch rounded-full bg-blue-500" />

                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-800">
                                            {event.summary || "Evento sem título"}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {formatEventTime(event)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Rodapé */}
                    <div className="border-t border-gray-100 mt-5 pt-4 flex items-center justify-between gap-3">
            <span className="text-xs text-gray-400">
              Ligado ao Google Calendar
            </span>

                        <a
                            href={googleCalendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-gray-700 hover:text-black"
                        >
                            Abrir calendário ↗
                        </a>
                    </div>
                </>
            )}
        </div>
    );
}

export default CalendarWidget;
