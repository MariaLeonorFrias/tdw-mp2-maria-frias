import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import CalendarWidget from "../components_dashboard/CalendarWidget";
import { getUserLibrary } from "../../supabase/services/livrosService";

function Dashboard() {
  const [libraryItems, setLibraryItems] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [libraryError, setLibraryError] = useState("");

  useEffect(() => {
    let active = true;

    const loadLibrary = async () => {
      try {
        const items = await getUserLibrary();

        if (active) {
          setLibraryItems(items || []);
        }
      } catch (error) {
        if (active) {
          setLibraryError("Não foi possível carregar a biblioteca.");
        }
      } finally {
        if (active) {
          setLoadingLibrary(false);
        }
      }
    };

    loadLibrary();

    return () => {
      active = false;
    };
  }, []);

  const favoriteBooks = libraryItems.filter((book) => book.is_favorite);

  const quickLinks = [
    {
      number: "01",
      title: "Projetos",
      description: "Os teus trabalhos e projetos de portefólio.",
      path: "/cms/projetos",
      color: "#CE5B5E",
      background: "#FCEDEC",
    },
    {
      number: "02",
      title: "Experiências",
      description: "O teu percurso académico e profissional.",
      path: "/cms/experiencias",
      color: "#879EB6",
      background: "#EDF1F5",
    },
    {
      number: "03",
      title: "Biblioteca",
      description: "Livros, referências e fontes de inspiração.",
      path: "/cms/biblioteca",
      color: "#92934B",
      background: "#F3F3E8",
    },
  ];

  return (
    <GoogleOAuthProvider clientId="249337233924-8ukjr2h1or1f2v5hmov25dpo55vcpuok.apps.googleusercontent.com">
      <main className="w-full max-w-[1440px] mx-auto space-y-9 md:space-y-11 pb-12 text-[#2B1F19]">
        {/* HEADER */}
        <header className="relative min-h-[280px] md:min-h-[320px] overflow-hidden rounded-[24px] bg-[#2B1F19] p-7 md:p-10 lg:p-12 flex flex-col justify-between">
          <div className="absolute -right-20 -top-32 w-[390px] h-[390px] rounded-full border border-[#FFCB8F]/20 pointer-events-none" />
          <div className="absolute -right-5 -top-16 w-[280px] h-[280px] rounded-full border border-[#CE5B5E]/40 pointer-events-none" />
          <div className="absolute right-[12%] bottom-[-170px] w-[330px] h-[330px] rounded-full bg-[#CE5B5E]/10 pointer-events-none" />

          <div className="absolute right-[18%] top-[25%] w-3 h-3 rounded-full bg-[#FFCB8F] opacity-80" />
          <div className="absolute right-[10%] bottom-[25%] w-2 h-2 rounded-full bg-[#CE5B5E]" />

          {/* Topo */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#CE5B5E]" />
              <span className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-[#D9B9A6] font-medium">
                Espaço pessoal
              </span>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-xs md:text-sm text-white hover:bg-white/10 transition-colors"
            >
              Ver portefólio público
              <span className="text-[#FFCB8F]">↗</span>
            </Link>
          </div>

          {/* Título */}
          <div className="relative z-10 mt-14 max-w-2xl">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-[#FFCB8F] mb-4">
              Gestão de portefólio e formação
            </p>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-tight">
              A minha área
              <span className="text-[#CE5B5E]">.</span>
            </h1>

            <p className="text-sm md:text-base text-[#D5C6BD] mt-4 max-w-lg leading-relaxed">
              Organiza o teu percurso, acompanha os teus projetos e mantém num só lugar aquilo que
              te inspira.
            </p>
          </div>
        </header>

        {/* CALENDÁRIO + BIBLIOTECA */}
        <section>
          <div className="mb-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#CE5B5E] font-semibold mb-2">
              Organização pessoal
            </p>

            <h2 className="text-2xl md:text-[28px] font-semibold tracking-tight">
              O teu espaço de trabalho
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(290px,0.8fr)] gap-5 lg:gap-6 items-stretch">
            {/* CALENDÁRIO */}
            <div className="min-w-0">
              <div className="h-full rounded-[20px] border border-[#EDE7E1] bg-white p-3 md:p-5 shadow-sm">
                <div className="flex items-center justify-between px-2 pt-1 mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#2B1F19]">Calendário</h3>
                    <p className="text-xs text-[#9A8B80] mt-1">Os teus compromissos e eventos.</p>
                  </div>

                  <span className="w-9 h-9 rounded-full bg-[#FCEDEC] flex items-center justify-center text-[#CE5B5E] text-lg">
                    ◷
                  </span>
                </div>

                <CalendarWidget />
              </div>
            </div>

            {/* BIBLIOTECA */}
            <div className="min-w-0">
              <div className="h-full flex flex-col rounded-[20px] border border-[#EDE7E1] bg-[#FFF9F2] p-6 md:p-7 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#92934B] font-semibold mb-2">
                      Inspiração & conhecimento
                    </p>

                    <h3 className="text-xl font-semibold text-[#2B1F19]">A minha biblioteca</h3>

                    <p className="text-sm text-[#897B72] mt-2 leading-relaxed">
                      Livros e referências que guardo para a minha aprendizagem.
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-full bg-[#F3E5D5] flex items-center justify-center shrink-0">
                    <span className="text-xl text-[#CE5B5E]">⌑</span>
                  </div>
                </div>

                {/* CONTADORES */}
                <div className="grid grid-cols-2 gap-4 mt-8 mb-7">
                  <div className="rounded-xl bg-white/80 p-4">
                    <p className="text-3xl font-semibold text-[#2B1F19]">
                      {loadingLibrary ? "—" : libraryItems.length}
                    </p>
                    <p className="text-xs text-[#9A8B80] mt-1">Livros guardados</p>
                  </div>

                  <div className="rounded-xl bg-[#FCEDEC] p-4">
                    <p className="text-3xl font-semibold text-[#CE5B5E]">
                      {loadingLibrary ? "—" : favoriteBooks.length}
                    </p>
                    <p className="text-xs text-[#9A8B80] mt-1">Favoritos</p>
                  </div>
                </div>

                {/* FAVORITOS */}
                <div className="flex-1">
                  <p className="text-xs font-medium text-[#897B72] mb-4">Os teus favoritos</p>

                  {loadingLibrary ? (
                    <div className="h-28 flex items-center justify-center text-sm text-[#9A8B80]">
                      A carregar biblioteca...
                    </div>
                  ) : libraryError ? (
                    <p className="text-xs text-[#CE5B5E] py-5">{libraryError}</p>
                  ) : favoriteBooks.length > 0 ? (
                    <div className="flex flex-wrap items-start gap-3">
                      {favoriteBooks.slice(0, 4).map((book) => (
                        <div
                          key={book.id}
                          className="w-[58px] h-[86px] md:w-[64px] md:h-[96px] rounded-lg overflow-hidden bg-white shadow-sm border border-[#EDE7E1]"
                          title={book.title}
                        >
                          {book.thumbnail ? (
                            <img
                              src={book.thumbnail}
                              alt={`Capa de ${book.title}`}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#B6A99F] text-[10px] text-center p-1">
                              Sem capa
                            </div>
                          )}
                        </div>
                      ))}

                      {favoriteBooks.length > 4 && (
                        <div className="w-[58px] h-[86px] md:w-[64px] md:h-[96px] rounded-lg bg-[#F3E5D5] flex items-center justify-center">
                          <span className="text-sm font-semibold text-[#CE5B5E]">
                            +{favoriteBooks.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-6 px-4 rounded-xl bg-white/80 border border-dashed border-[#E6D9CC] text-center">
                      <span className="text-2xl text-[#CE5B5E]">♡</span>
                      <p className="text-sm text-[#6F5C50] mt-2">
                        Ainda não tens livros favoritos.
                      </p>
                      <p className="text-xs text-[#A99B91] mt-1">
                        Guarda os teus livros preferidos na biblioteca.
                      </p>
                    </div>
                  )}
                </div>

                {/* LINK PARA A BIBLIOTECA */}
                <Link
                  to="/cms/biblioteca"
                  className="flex items-center justify-between border-t border-[#E6D9CC] mt-7 pt-5 text-sm font-semibold text-[#2B1F19] hover:text-[#CE5B5E] transition-colors group"
                >
                  Consultar biblioteca
                  <span className="group-hover:translate-x-1 transition-transform text-[#CE5B5E]">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ATALHOS */}
        <section>
          <div className="mb-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#CE5B5E] font-semibold mb-2">
              Gestão do percurso
            </p>

            <h2 className="text-2xl md:text-[28px] font-semibold tracking-tight">
              Continua o teu trabalho
            </h2>

            <p className="text-sm text-[#897B72] mt-2">
              Acede rapidamente às diferentes áreas do teu espaço.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickLinks.map((item) => (
              <Link
                key={item.number}
                to={item.path}
                className="group min-w-0 flex items-center gap-4 rounded-[18px] border border-[#EDE7E1] bg-white p-5 md:p-6 hover:border-[#D9C9BD] hover:shadow-md hover:-translate-y-1 transition-all duration-200"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold"
                  style={{
                    backgroundColor: item.background,
                    color: item.color,
                  }}
                >
                  {item.number}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-[#2B1F19]">{item.title}</h3>

                  <p className="text-xs text-[#9A8B80] mt-1 leading-relaxed">{item.description}</p>
                </div>

                <span
                  className="text-lg group-hover:translate-x-1 transition-transform shrink-0"
                  style={{ color: item.color }}
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </GoogleOAuthProvider>
  );
}

export default Dashboard;
