
import React from "react";
import { Link } from "react-router-dom";

function Dashboard() {
  // Dados provisórios — serão ligados ao Supabase posteriormente.
  const statistics = [
    {
      label: "Projetos",
      value: "08",
      description: "Total de projetos",
      icon: "▧",
    },
    {
      label: "Publicados",
      value: "05",
      description: "Visíveis no portefólio",
      icon: "↗",
    },
    {
      label: "Experiências",
      value: "04",
      description: "Registos adicionados",
      icon: "◷",
    },
  ];

  const recentActivity = [
    {
      title: "Projeto atualizado",
      category: "Projetos",
      date: "Há 2 dias",
      icon: "▧",
    },
    {
      title: "Experiência adicionada",
      category: "Experiências",
      date: "Há 4 dias",
      icon: "◷",
    },
    {
      title: "Informação do perfil editada",
      category: "Sobre",
      date: "Há 5 dias",
      icon: "○",
    },
  ];

  const quickLinks = [
    {
      number: "01",
      title: "Gerir projetos",
      description: "Adiciona, edita e organiza os teus projetos.",
      path: "/cms/projetos",
      icon: "↗",
    },
    {
      number: "02",
      title: "Atualizar experiências",
      description: "Mantém o teu percurso profissional atualizado.",
      path: "/cms/experiencias",
      icon: "↗",
    },
    {
      number: "03",
      title: "Editar apresentação",
      description: "Atualiza a informação do teu perfil público.",
      path: "/cms/perfil",
      icon: "↗",
    },
  ];

  return (
      <div className="space-y-10">

        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gray-400 mb-4">
              Career Hub / Área pessoal
            </p>

            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gray-900">
              Dashboard<span className="text-gray-300">.</span>
            </h1>

            <p className="text-gray-500 mt-4 max-w-xl leading-relaxed">
              Bem-vinda ao teu espaço de gestão. Acompanha o teu percurso,
              organiza os teus conteúdos e mantém o teu portefólio atualizado.
            </p>
          </div>

          <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 border border-gray-200 rounded-md px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition-colors"
          >
            Ver portefólio público
            <span>↗</span>
          </Link>
        </header>

        {/* PERFIL */}
        <section className="border border-gray-200 rounded-xl p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">

            {/* Fotografia */}
            <div className="w-20 h-20 shrink-0 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
              <span className="text-3xl text-gray-400">○</span>
            </div>

            {/* Informação */}
            <div className="flex-1">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                O teu perfil
              </p>

              <h2 className="text-xl font-semibold text-gray-900">
                A tua apresentação profissional
              </h2>

              <p className="text-sm text-gray-500 mt-2 max-w-2xl leading-relaxed">
                Gere a tua apresentação, formação, competências e restantes
                informações que aparecem no teu portefólio público.
              </p>
            </div>

            {/* Ação */}
            <Link
                to="/cms/perfil"
                className="shrink-0 inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black transition-colors"
            >
              Editar perfil
              <span>↗</span>
            </Link>
          </div>
        </section>

        {/* VISÃO GERAL */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                Visão geral
              </p>
              <h2 className="text-xl font-semibold">
                O teu portefólio
              </h2>
            </div>

            <span className="text-xs text-gray-400">
            Indicadores gerais
          </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statistics.map((item) => (
                <div
                    key={item.label}
                    className="border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{item.label}</p>
                    <span className="text-gray-400 text-lg">{item.icon}</span>
                  </div>

                  <p className="text-4xl font-semibold tracking-tight mt-5 text-gray-900">
                    {item.value}
                  </p>

                  <p className="text-xs text-gray-400 mt-3">
                    {item.description}
                  </p>
                </div>
            ))}
          </div>
        </section>

        {/* ORGANIZAÇÃO */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* CALENDÁRIO */}
          <div className="border border-gray-200 rounded-xl p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                  Organização
                </p>
                <h2 className="text-xl font-semibold">
                  O teu calendário
                </h2>
              </div>

              <span className="text-xs border border-gray-200 px-3 py-1.5 rounded-full text-gray-500">
              Google Calendar
            </span>
            </div>

            <div className="min-h-64 bg-gray-50 rounded-lg flex flex-col items-center justify-center text-center p-8">
              <div className="w-12 h-12 border border-gray-200 rounded-full flex items-center justify-center mb-5 bg-white">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-gray-400"
                >
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>

              <h3 className="font-medium text-gray-800">
                A tua agenda num só lugar.
              </h3>

              <p className="text-sm text-gray-500 mt-2 max-w-xs leading-relaxed">
                Consulta os teus próximos eventos, reuniões e compromissos
                através da integração com o Google Calendar.
              </p>

              <span className="mt-5 text-xs text-gray-400">
              Integração a desenvolver
            </span>
            </div>
          </div>

          {/* ATIVIDADE RECENTE */}
          <div className="border border-gray-200 rounded-xl p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                  Histórico
                </p>
                <h2 className="text-xl font-semibold">
                  Atividade recente
                </h2>
              </div>

              <span className="text-xs text-gray-400">
              Últimas atualizações
            </span>
            </div>

            <div className="divide-y divide-gray-100">
              {recentActivity.map((activity, index) => (
                  <div
                      key={index}
                      className="py-5 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500">
                      {activity.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">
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

            <p className="text-xs text-gray-400 mt-5">
              O histórico será atualizado automaticamente.
            </p>
          </div>
        </section>

        {/* ACESSO RÁPIDO */}
        <section>
          <div className="mb-5">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
              Atalhos
            </p>
            <h2 className="text-xl font-semibold">
              Continua o teu trabalho
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickLinks.map((item) => (
                <Link
                    key={item.number}
                    to={item.path}
                    className="group border border-gray-200 rounded-xl p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-center mb-8">
                <span className="text-xs text-gray-400">
                  {item.number}
                </span>

                    <span className="text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all">
                  {item.icon}
                </span>
                  </div>

                  <h3 className="font-semibold text-gray-900">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </Link>
            ))}
          </div>
        </section>

      </div>
  );
}

export default Dashboard;
