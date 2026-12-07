
import React, { Suspense, lazy, useEffect, useState } from "react";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase/Firebaseconfig";
import LoadingScreen from "./paginas/componentes_gerais/LoadingScreen";

// Componentes carregados dinamicamente
const CMSLayout = lazy(() => import("./paginas/cms/CMSLayout"));
const Navbar = lazy(() => import("./paginas/Navbar.jsx"));
const Footer = lazy(() => import("./paginas/Footer.jsx"));

const Homepage = lazy(() => import("./paginas/Homepage.jsx"));
const Sobre = lazy(() => import("./paginas/Sobre.jsx"));
const Projetos = lazy(() => import("./paginas/Projetos.jsx"));
const Experiencias = lazy(() => import("./paginas/Experiencias.jsx"));

const ProjetosDetalhe = lazy(() =>
    import("./paginas/paginas_secundarias/ProjetosDetalhe")
);

const Login = lazy(() => import("./paginas/Login"));
const Registo = lazy(() => import("./paginas/Registo"));

const SobreCMS = lazy(() => import("./paginas/cms/SobreCMS"));
const ExperienciasCMS = lazy(() =>
    import("./paginas/cms/ExperienciasCMS")
);
const ProjetosCMS = lazy(() => import("./paginas/cms/ProjetosCMS"));
const HomepageCMS = lazy(() => import("./paginas/cms/HomepageCMS"));
const Dashboard = lazy(() => import("./paginas/cms/Dashboard"));
const LivrosHub = lazy(() => import("./paginas/cms/LivrosHub"));
const PerfilCMS = lazy(() => import("./paginas/cms/PerfilCMS"));

const Pagina404 = lazy(() => import("./paginas/Pagina404"));

// Repor o scroll no início sempre que muda de página
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Capturar erros inesperados da aplicação
class AppErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Erro inesperado na aplicação:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
          <div
              role="alert"
              className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center"
          >
            <h1 className="text-2xl font-semibold">
              Ocorreu um erro inesperado.
            </h1>

            <p className="text-gray-500">
              Podes tentar carregar a aplicação novamente.
            </p>

            <button
                className="text-[#879EB6] underline"
                onClick={() => window.location.reload()}
            >
              Tentar novamente
            </button>
          </div>
      );
    }

    return this.props.children;
  }
}

// Contas autorizadas a aceder ao CMS
const CMS_ALLOWED_UIDS = [
  "6suqFSh2SqPUMa79kWvkxNCIQ5G2", // Conta principal
  "HF1LKvgVHnO4umFiwfcSwafvGir2", // Conta de demonstração
];

// Verificar autorização para entrar no CMS
function ProtectedRoute({ user }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAuthorized = CMS_ALLOWED_UIDS.includes(user.uid);

  if (!isAuthorized) {
    return <Navigate to="/acesso-negado" replace />;
  }

  return <Outlet />;
}

// Estrutura de navegação pública, privada e autenticação
function AppLayout({ user, isAuthorized, onLogout }) {
  const location = useLocation();

  const isCMS = location.pathname.startsWith("/cms");

  const isAuthPage =
      location.pathname === "/login" ||
      location.pathname === "/registo";

  // CMS, Login e Registo não apresentam Navbar nem Footer públicos
  if (isCMS || isAuthPage) {
    return <Outlet />;
  }

  // Restantes páginas públicas apresentam Navbar e Footer
  return (
      <>
        <Navbar
            user={user}
            isAuthorized={isAuthorized}
            onLogout={onLogout}
        />

        <main>
          <Outlet />
        </main>

        <Footer />
      </>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar estado da autenticação Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
        auth,
        (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        },
        (error) => {
          console.error("Erro ao verificar autenticação:", error);
          setUser(null);
          setLoading(false);
        }
    );

    return () => unsubscribe();
  }, []);

  // Terminar sessão
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      alert("Erro ao terminar sessão: " + error.message);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const isAuthorized =
      user && CMS_ALLOWED_UIDS.includes(user.uid);

  return (
      <AppErrorBoundary>
        <Router>
          <ScrollToTop />

          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route
                  element={
                    <AppLayout
                        user={user}
                        isAuthorized={isAuthorized}
                        onLogout={handleLogout}
                    />
                  }
              >
                {/* Páginas públicas */}
                <Route path="/" element={<Homepage />} />
                <Route path="/projetos" element={<Projetos />} />
                <Route path="/sobre" element={<Sobre />} />
                <Route
                    path="/experiencias"
                    element={<Experiencias />}
                />

                {/* Detalhes dos projetos */}
                <Route
                    path="/portfolio/:slug"
                    element={<ProjetosDetalhe />}
                />
                <Route
                    path="/detalhe"
                    element={<ProjetosDetalhe />}
                />
                <Route
                    path="/detalhe/:slug"
                    element={<ProjetosDetalhe />}
                />

                {/* Autenticação */}
                <Route
                    path="/login"
                    element={
                      isAuthorized ? (
                          <Navigate to="/cms" replace />
                      ) : (
                          <Login />
                      )
                    }
                />

                <Route
                    path="/registo"
                    element={<Registo />}
                />

                {/* Acesso não autorizado */}
                <Route
                    path="/acesso-negado"
                    element={<Navigate to="/" replace />}
                />

                {/* Área privada */}
                <Route element={<ProtectedRoute user={user} />}>
                  <Route
                      element={
                        <CMSLayout
                            onLogout={handleLogout}
                            user={user}
                        />
                      }
                  >
                    <Route
                        path="/cms/experiencias"
                        element={<ExperienciasCMS />}
                    />

                    <Route
                        path="/cms/projetos"
                        element={<ProjetosCMS />}
                    />

                    <Route
                        path="/cms/homepage"
                        element={<HomepageCMS />}
                    />

                    <Route
                        path="/cms/livros"
                        element={<LivrosHub />}
                    />

                    <Route
                        path="/cms/sobre"
                        element={<SobreCMS />}
                    />

                    <Route
                        path="/cms"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/cms/biblioteca"
                        element={<PerfilCMS />}
                    />
                  </Route>
                </Route>

                {/* Página não encontrada */}
                <Route path="*" element={<Pagina404 />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </AppErrorBoundary>
  );
}

export default App;
