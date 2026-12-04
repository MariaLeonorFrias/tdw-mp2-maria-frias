
import React from "react";
import { Link, NavLink } from "react-router-dom";

function CMSNavbar({ onLogout, user, isOpen, onToggle }) {
  const portfolioNavigation = [
    { label: "Homepage", path: "/cms/homepage" },
    { label: "Sobre", path: "/cms/sobre" },
    { label: "Projetos", path: "/cms/projetos" },
    { label: "Experiências", path: "/cms/experiencias" },



  ];

  const resourcesNavigation = [
    { label: "Learning Hub", path: "/cms/livros" },
  ];

  const navLinkClass = ({ isActive }) =>
      `block px-3 py-2.5 text-sm rounded-sm transition-colors ${
          isActive
              ? "bg-gray-100 text-black font-semibold"
              : "text-gray-500 hover:text-black hover:bg-gray-50"
      }`;

  return (
      <>
        {isOpen ? (
            <div className="w-64 shrink-0">
              <aside className="fixed inset-y-0 left-0 z-30 w-64 h-screen border-r border-gray-200 flex flex-col bg-white">

                {/* Identidade */}
                <div className="px-6 py-8">
                  <div className="flex items-center justify-between">
                    <Link
                        to="/cms"
                        className="text-2xl font-bold tracking-tight"
                    >
                      Career Hub<span className="text-gray-400">.</span>
                    </Link>

                    <button
                        onClick={onToggle}
                        aria-label="Fechar menu"
                        className="text-gray-400 hover:text-black transition-colors"
                    >
                      <span className="text-xl">×</span>
                    </button>
                  </div>
                </div>

                {/* Navegação */}
                <nav className="px-4 flex-1 overflow-y-auto">

                  {/* Dashboard */}
                  <div className="mb-7">
                    <NavLink
                        to="/cms"
                        end
                        className={navLinkClass}
                    >
                      Dashboard
                    </NavLink>
                  </div>

                  {/* Gestão de Portefólio */}
                  <div className="mb-7">
                    <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                      Gestão de Portefólio
                    </p>

                    <div className="flex flex-col gap-1">
                      {portfolioNavigation.map((item) => (
                          <NavLink
                              key={item.path}
                              to={item.path}
                              className={navLinkClass}
                          >
                            {item.label}
                          </NavLink>
                      ))}
                    </div>
                  </div>

                  {/* Recursos */}
                  <div>
                    <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                      Recursos
                    </p>

                    <div className="flex flex-col gap-1">
                      {resourcesNavigation.map((item) => (
                          <NavLink
                              key={item.path}
                              to={item.path}
                              className={navLinkClass}
                          >
                            {item.label}
                          </NavLink>
                      ))}
                    </div>
                  </div>
                </nav>

                {/* Perfil e logout */}
                <div className="px-6 py-6 border-t border-gray-200">

                  <div className="flex flex-col items-center text-center mb-5">
                    <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
                      {user?.photoURL ? (
                          <NavLink
                              to="/cms/biblioteca"
                              aria-label="Abrir perfil"
                              title="Perfil"
                              className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-gray-300 transition-all cursor-pointer"
                          >
                            {user?.photoURL ? (
                                <img
                                    src={user.photoURL}
                                    alt="Fotografia de perfil"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-gray-400 text-2xl">○</span>
                            )}
                          </NavLink>
                      ) : (
                          <span className="text-gray-400 text-2xl">○</span>
                      )}
                    </div>

                    <p className="text-sm font-medium mt-3">
                      {user?.displayName || "Maria Leonor Frias"}
                    </p>
                  </div>

                  <Link
                      to="/"
                      className="block w-full border border-gray-200 rounded-md py-2.5 text-center text-sm text-gray-600 hover:bg-gray-50 hover:text-black transition-colors"
                  >
                    Ver portefólio
                  </Link>

                  <button
                      type="button"
                      onClick={onLogout}
                      className="w-full mt-2 py-2 text-sm text-gray-500 hover:text-black transition-colors"
                  >
                    Terminar sessão
                  </button>
                </div>
              </aside>
            </div>
        ) : (
            <button
                onClick={onToggle}
                aria-label="Abrir menu"
                className="fixed top-6 left-6 z-30 p-2 text-gray-500 hover:text-black"
            >
              <span className="text-xl">☰</span>
            </button>
        )}
      </>
  );
}

export default CMSNavbar;
