
import React from "react";
import { Link } from "react-router-dom";

function Dashboard() {
    // Dados provisórios para estruturar o Dashboard.
    // Mais tarde serão obtidos do Firestore.
    const statistics = [
        {
            label: "Projetos",
            value: "08",
            description: "Total de projetos",
        },
        {
            label: "Publicados",
            value: "05",
            description: "Visíveis no portefólio",
        },
        {
            label: "Rascunhos",
            value: "03",
            description: "Ainda por publicar",
        },
    ];

    const recentActivity = [
        {
            title: "Projeto atualizado",
            category: "Projetos",
            date: "Há 2 dias",
        },
        {
            title: "Experiência adicionada",
            category: "Experiências",
            date: "Há 4 dias",
        },
        {
            title: "Perfil editado",
            category: "Perfil",
            date: "Há 5 dias",
        },
    ];

    return (
        <div className="space-y-12">

            {/* Cabeçalho */}
            <section>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-400 mb-4">

                </p>

                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                    O teu espaço de trabalho.
                </h1>

                <p className="text-gray-500 mt-4 max-w-xl">
                    Acompanha o teu percurso, gere os teus conteúdos
                    e mantém o teu portefólio atualizado.
                </p>
            </section>

            {/* Indicadores */}
            <section>
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold">Visão geral</h2>
                    <span className="text-xs text-gray-400">
            Estado do portefólio
          </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {statistics.map((item) => (
                        <div
                            key={item.label}
                            className="border border-gray-200 rounded-lg p-6"
                        >
                            <p className="text-sm text-gray-500">{item.label}</p>

                            <p className="text-4xl font-semibold tracking-tight mt-4">
                                {item.value}
                            </p>

                            <p className="text-xs text-gray-400 mt-3">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Calendário e atividade */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Google Calendar */}
                <div className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                                Agenda
                            </p>
                            <h2 className="text-xl font-semibold">
                                O teu calendário.
                            </h2>
                        </div>

                        <span className="text-xs border border-gray-200 px-3 py-1 rounded-full text-gray-500">
              Google Calendar
            </span>
                    </div>

                    <div className="min-h-64 bg-gray-50 rounded-md flex flex-col items-center justify-center text-center p-6">
                        <div className="w-12 h-12 border border-gray-200 rounded-full flex items-center justify-center mb-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="3" y="4" width="18" height="17" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                        </div>

                        <h3 className="font-medium">
                            A tua agenda num só lugar.
                        </h3>

                        <p className="text-sm text-gray-500 mt-2 max-w-xs">
                            Aqui poderás consultar os teus próximos
                            eventos e compromissos através do Google Calendar.
                        </p>

                        <span className="mt-5 text-xs text-gray-400">
              Integração a desenvolver
            </span>
                    </div>
                </div>

                {/* Atividade recente */}
                <div className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">
                            Atividade recente.
                        </h2>

                        <span className="text-xs text-gray-400">
              Últimas atualizações
            </span>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {recentActivity.map((activity, index) => (
                            <div
                                key={index}
                                className="py-5 flex justify-between items-center gap-4"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {activity.title}
                                    </p>

                                    <p className="text-xs text-gray-400 mt-1">
                                        {activity.category}
                                    </p>
                                </div>

                                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {activity.date}
                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Acesso rápido */}
            <section>
                <h2 className="text-lg font-semibold mb-5">
                    Acesso rápido
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <Link
                        to="/cms/projetos"
                        className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors"
                    >
                        <p className="text-sm text-gray-400 mb-3">01 / Projetos</p>
                        <h3 className="text-lg font-semibold">
                            Gerir projetos ↗
                        </h3>
                        <p className="text-sm text-gray-500 mt-2">
                            Adiciona, edita e publica os teus projetos.
                        </p>
                    </Link>

                    <Link
                        to="/cms/perfil"
                        className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors"
                    >
                        <p className="text-sm text-gray-400 mb-3">02 / Perfil</p>
                        <h3 className="text-lg font-semibold">
                            Editar perfil ↗
                        </h3>
                        <p className="text-sm text-gray-500 mt-2">
                            Atualiza a informação sobre ti.
                        </p>
                    </Link>

                </div>
            </section>

        </div>
    );
}

export default Dashboard;
