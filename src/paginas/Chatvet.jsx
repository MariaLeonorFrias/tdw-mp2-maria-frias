import React, { useState, useRef, useEffect } from "react";

function Chat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Olá! Sou o teu assistente virtual. Ainda estou a ser preparado, mas em breve poderei ajudar-te. 😊",
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Scroll automático para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Enviar mensagem
  const handleSubmit = (e) => {
    e.preventDefault();

    const userMessage = inputValue.trim();

    if (!userMessage || isLoading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setInputValue("");
    setIsLoading(true);

    // Resposta temporária enquanto não existe ligação a uma IA
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "A ligação ao assistente de IA ainda não está configurada. Esta funcionalidade poderá ser ativada futuramente.",
        },
      ]);

      setIsLoading(false);
    }, 800);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Cabeçalho */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Assistente virtual</h1>

          <p className="text-gray-500 mt-2">Um espaço de conversa e apoio inteligente.</p>
        </div>

        {/* Aviso de disponibilidade */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-3">
            <i className="fas fa-info-circle text-blue-600 text-xl"></i>

            <p className="text-sm text-blue-800">
              O assistente ainda não está ligado a um serviço de inteligência artificial. Esta
              funcionalidade poderá ser configurada futuramente.
            </p>
          </div>
        </div>

        {/* Área do chatbot */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          {/* Mensagens */}
          <div className="h-[500px] overflow-y-auto p-6 sm:p-8 space-y-6 bg-gradient-to-b from-gray-50/30 to-white">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="flex gap-3 max-w-[85%]">
                  {/* Ícone do assistente */}
                  {message.role === "assistant" && (
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-green-600">
                      <i className="fas fa-robot text-white"></i>
                    </div>
                  )}

                  {/* Conteúdo da mensagem */}
                  <div
                    className={`rounded-2xl px-5 py-4 shadow-sm ${
                      message.role === "user"
                        ? "bg-green-600 text-white"
                        : "bg-green-50 border border-green-100 text-gray-800"
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Ícone do utilizador */}
                  {message.role === "user" && (
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-200">
                      <i className="fas fa-user text-gray-600"></i>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Indicador de resposta */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-600">
                    <i className="fas fa-robot text-white"></i>
                  </div>

                  <div className="bg-green-50 border border-green-100 rounded-2xl px-5 py-4">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:150ms]"></span>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:300ms]"></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>{" "}
          {/* Campo de escrita */}
          <div className="border-t border-gray-200 p-4 sm:p-6 bg-white">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Escreve a tua mensagem..."
                className="flex-1 min-w-0 px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                disabled={isLoading}
              />

              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="px-5 sm:px-7 py-4 bg-green-600 text-white rounded-2xl hover:bg-green-700 transition-all font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Enviar mensagem"
              >
                <i className="fas fa-paper-plane"></i>
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;
