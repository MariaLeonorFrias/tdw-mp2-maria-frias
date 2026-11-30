// chatvet.jsx
import React, { useState, useRef, useEffect } from "react";
import { chatVet } from "../gemini/gemini";
import { Link } from "react-router-dom";

import { criarEventoParaUser } from "../gemini/function_evento";
import { sugerirUrgenciasProximas } from "../gemini/function_urgencias";
import { sugerirClinicasProximas } from "../gemini/function_clinicas";

function Chatvet({ user }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      content:
          "Olá! Sou o ChatVet, o teu assistente virtual de informação veterinária. Posso ajudar com questões gerais sobre cuidados, sintomas ou bem‑estar dos animais. Em que posso ajudar hoje?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [initialBreedQuery, setInitialBreedQuery] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (!messagesEndRef.current) return;
    messagesEndRef.current.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  };

  // Scroll automático quando mensagens ou loading mudam
  useEffect(() => {
    const id = setTimeout(() => {
      scrollToBottom();
    }, 0);
    return () => clearTimeout(id);
  }, [messages, isLoading]);

  // ler parâmetro ?raca= da URL e auto-perguntar ao ChatVet
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const breedQuery = urlParams.get("raca");

    if (breedQuery) {
      setInitialBreedQuery(breedQuery);

      // auto-pergunta ao ChatVet
      setTimeout(() => {
        handleQuickQuestion(`Fala-me sobre ${breedQuery}`);
      }, 500);

      // limpar o parâmetro da URL depois de 2s (melhor UX)
      setTimeout(() => {
        window.history.replaceState({}, document.title, "/chatvet");
      }, 2000);
    }
  }, []);

  // localização do browser
  useEffect(() => {
    if (!navigator.geolocation) {
      setUserLocation(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          setUserLocation(null);
        }
    );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue("");

    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const chatHistory = messages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: typeof m.content === "string" ? m.content : "" }],
      }));

      const result = await chatVet(userMessage, chatHistory);

      // 1) FUNCTION CALLS
      if (result.type === "function_call") {
        // 1.1) evento calendar
        if (result.name === "criar_evento_calendar") {
          if (!user) {
            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Para criar eventos no calendário, tens de estar autenticado na tua conta InfoVET.",
              },
            ]);
          } else {
            const {
              titulo,
              animalNome,
              dataInicioISO,
              dataFimISO,
              descricao,
            } = result.args || {};

            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Iniciei o processo de marcação do teu evento no calendário. Só um momento enquanto confirmo tudo.",
              },
            ]);

            await criarEventoParaUser({
              user,
              titulo: titulo || "Evento veterinário",
              animalNome: animalNome || null,
              dataInicioISO,
              dataFimISO,
              descricao: descricao || "",
            });

            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content: `O evento "${
                    titulo || "Evento veterinário"
                }${
                    animalNome ? " para " + animalNome : ""
                }" foi criado no teu Google Calendar e registado na tua conta InfoVET.`,
              },
            ]);
          }
        }

        // 1.2) urgências próximas
        else if (result.name === "sugerir_urgencias_proximas") {
          if (
              !userLocation ||
              typeof userLocation.lat !== "number" ||
              typeof userLocation.lng !== "number"
          ) {
            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Para te sugerir serviços de urgência perto de ti, preciso de ter acesso à tua localização (permite a localização no browser ou usa o mapa do InfoVET).",
              },
            ]);
          } else {
            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Vou procurar serviços de urgência veterinária perto de ti. Um momento...",
              },
            ]);

            try {
              const urgencias = await sugerirUrgenciasProximas({
                latitude: userLocation.lat,
                longitude: userLocation.lng,
              });

              if (!urgencias || urgencias.length === 0) {
                setMessages((prev) => [
                  ...prev,
                  {
                    role: "bot",
                    content: (
                        <>
                          <p>
                            Neste momento não encontrei serviços de urgência
                            registados perto dessa localização. Em caso de
                            emergência, tenta contactar o teu veterinário habitual
                            ou linhas de apoio de urgência na tua área.
                          </p>
                          <p className="mt-2">
                            Podes também usar o InfoVET para te ajudar:
                          </p>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>
                              Abrir o{" "}
                              <Link
                                  to="/mapa"
                                  className="text-green-700 underline font-semibold"
                              >
                                mapa de clínicas
                              </Link>
                              .
                            </li>
                            <li>
                              Ver a secção de{" "}
                              <Link
                                  to="/emergencias"
                                  className="text-red-600 underline font-semibold"
                              >
                                serviços de emergência
                              </Link>
                              .
                            </li>
                          </ul>
                        </>
                    ),
                  },
                ]);
              } else {
                const textoLista = urgencias
                    .map((u, idx) => {
                      const base = `${idx + 1}. ${u.nome}`;
                      if (u.telefone) {
                        return `${base} – telefone: ${u.telefone}`;
                      }
                      return base;
                    })
                    .join("\n");

                setMessages((prev) => [
                  ...prev,
                  {
                    role: "bot",
                    content: `Encontrei alguns serviços de urgência veterinária perto de ti:\n\n${textoLista}\n\nRecomendo que contactes um destes serviços o mais rapidamente possível se a situação for grave. Podes também abrir o mapa do InfoVET para veres estas urgências em detalhe.`,
                  },
                ]);
              }
            } catch (err) {
              console.error("Erro a sugerir urgências:", err);
              setMessages((prev) => [
                ...prev,
                {
                  role: "bot",
                  content:
                      "Ocorreu um erro ao procurar serviços de urgência. Tenta novamente ou consulta diretamente a página de Mapa/Emergências do InfoVET.",
                },
              ]);
            }
          }
        }

        // 1.3) clínicas próximas
        else if (result.name === "sugerir_clinicas_proximas") {
          if (
              !userLocation ||
              typeof userLocation.lat !== "number" ||
              typeof userLocation.lng !== "number"
          ) {
            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Para te sugerir clínicas veterinárias perto de ti, preciso de ter acesso à tua localização (permite a localização no browser ou usa o mapa do InfoVET).",
              },
            ]);
          } else {
            setMessages((prev) => [
              ...prev,
              {
                role: "bot",
                content:
                    "Vou procurar clínicas veterinárias perto de ti para consultas ou cuidados não urgentes. Um momento...",
              },
            ]);

            try {
              const clinicas = await sugerirClinicasProximas({
                latitude: userLocation.lat,
                longitude: userLocation.lng,
              });

              if (!clinicas || clinicas.length === 0) {
                setMessages((prev) => [
                  ...prev,
                  {
                    role: "bot",
                    content:
                        "Não encontrei clínicas veterinárias registadas perto dessa localização. Podes tentar ampliar a área no mapa do InfoVET.",
                  },
                ]);
              } else {
                const textoLista = clinicas
                    .map((c, idx) => {
                      const base = `${idx + 1}. ${c.nome}`;
                      if (c.telefone) {
                        return `${base} – telefone: ${c.telefone}`;
                      }
                      return base;
                    })
                    .join("\n");

                setMessages((prev) => [
                  ...prev,
                  {
                    role: "bot",
                    content: `Encontrei algumas clínicas veterinárias perto de ti:\n\n${textoLista}\n\nPodes usar o mapa do InfoVET para ver estas clínicas em detalhe e, se quiseres, marcar uma consulta ou vacina.`,
                  },
                ]);
              }
            } catch (err) {
              console.error("Erro a sugerir clínicas:", err);
              setMessages((prev) => [
                ...prev,
                {
                  role: "bot",
                  content:
                      "Ocorreu um erro ao procurar clínicas veterinárias. Tenta novamente ou consulta diretamente o mapa do InfoVET.",
                },
              ]);
            }
          }
        }

        // 1.4) function desconhecida
        else {
          setMessages((prev) => [
            ...prev,
            {
              role: "bot",
              content:
                  "Não consegui processar este pedido automático. Tenta explicar novamente o que precisas.",
            },
          ]);
        }
      }

      // 2) texto normal
      else if (result.type === "text") {
        setMessages((prev) => [...prev, { role: "bot", content: result.text }]);
      }

      // 3) fallback
      else {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            content:
                "Desculpa, não consegui perceber bem o teu pedido. Podes tentar explicar de outra forma?",
          },
        ]);
      }
    } catch (error) {
      console.error("Erro no ChatVet:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          content:
              "Desculpa, ocorreu um erro ao processar o teu pedido. Tenta novamente mais tarde.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInputValue(question);
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleSubmit(fakeEvent);
    }, 0);
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
        <div className="max-w-5xl mx-auto px-6 py-12">
          {/* Aviso */}
          <div className="bg-gradient-to-r from-red-100 to-red-100 border-2 border-red-200 rounded-2xl p-6 mb-4 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="fas fa-exclamation-circle text-red-600 text-2xl"></i>
              </div>
              <div>
                <h3 className="text-gray-800 mb-2 font-bold">Aviso Importante</h3>
                <p className="text-gray-700 leading-relaxed">
                  O ChatVet tem apenas fins informativos e não substitui o
                  veterinário. Em caso de urgência ou dúvidas específicas sobre
                  saúde, contacta sempre um profissional veterinário qualificado.
                </p>
              </div>
            </div>
          </div>

          {/* Banner raça inicial (vindo do carrossel) */}
          {initialBreedQuery && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-200 rounded-xl flex items-center justify-center">
                    <i className="fas fa-paw text-blue-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-800">
                      Raça selecionada:{" "}
                      <span className="font-bold">{initialBreedQuery}</span>
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      A perguntar ao ChatVet sobre esta raça...
                    </p>
                  </div>
                </div>
              </div>
          )}

          {/* Área de mensagens */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div
                id="chat-messages"
                className="h-[500px] overflow-y-auto p-8 space-y-6 bg-gradient-to-b from-gray-50/30 to-white"
            >
              {messages.map((message, index) => (
                  <div
                      key={index}
                      className={`flex ${
                          message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                  >
                    <div className="flex gap-4 max-w-[85%]">
                      {message.role === "bot" && (
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-green-500 to-green-600">
                            <i className="fas fa-robot text-white text-xl"></i>
                          </div>
                      )}
                      <div
                          className={`flex-1 ${
                              message.role === "user" ? "order-2" : "order-1"
                          }`}
                      >
                        <div
                            className={`rounded-2xl px-6 py-4 shadow-sm ${
                                message.role === "user"
                                    ? "bg-gradient-to-r from-green-500 to-green-500 text-white"
                                    : "bg-gradient-to-r from-green-50 to-green-50 border-2 border-green-200 text-gray-800"
                            }`}
                        >
                          <div className="leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </div>
                        </div>
                      </div>
                      {message.role === "user" && (
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-r from-green-500 to-green-600 order-1">
                            <i className="fas fa-paw text-white text-xl"></i>
                          </div>
                      )}
                    </div>
                  </div>
              ))}

              {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex gap-4 max-w-[85%]">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-pink-500 to-pink-600 animate-pulse">
                        <i className="fas fa-robot text-white text-xl"></i>
                      </div>
                      <div className="flex-1">
                        <div className="rounded-2xl px-6 py-4 shadow-sm bg-white text-gray-800 border border-gray-100 animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 p-6 bg-white">
              <form onSubmit={handleSubmit} className="flex gap-3">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Pergunta sobre cuidados, sintomas ou dúvidas... "
                    className="flex-1 px-6 py-4 bg-green-50 border-2 border-green-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !inputValue.trim()}
                    className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl hover:shadow-lg transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-paper-plane"></i>
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            </div>
          </div>

          {/* Perguntas rápidas */}
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <i className="fas fa-sparkles text-green-500"></i>
              <p className="text-gray-800 font-semibold">Perguntas frequentes:</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                "Quando devo vacinar o meu animal?",
                "Como sei se o meu cão está doente?",
                "O que fazer se o meu gato parar de comer?",
                "Quais os sinais de dor em animais?",
                "Que alimentos são perigosos para cães e gatos?",
                "Como prevenir pulgas e carraças?",
              ].map((question, index) => (
                  <button
                      key={index}
                      onClick={() => handleQuickQuestion(question)}
                      className="px-5 py-3 bg-white text-gray-700 rounded-xl hover:bg-gradient-to-br hover:from-green-500 hover:to-green-600 hover:text-white transition-all border border-gray-200 hover:border-transparent hover:shadow-lg text-left"
                      disabled={isLoading}
                  >
                    {question}
                  </button>
              ))}
            </div>
          </div>
        </div>
      </div>
  );
}

export default Chatvet;
