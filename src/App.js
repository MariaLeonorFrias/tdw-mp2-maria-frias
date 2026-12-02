import React, { Suspense, lazy, useEffect, useState } from "react";

import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase/Firebaseconfig";

const CMSLayout = lazy(() => import("./paginas/cms/CMSLayout"));
const Navbar = lazy(() => import("./paginas/Navbar.jsx"));
const Footer = lazy(() => import("./paginas/Footer.jsx"));
const Homepage = lazy(() => import("./paginas/Homepage.jsx"));
const Sobre = lazy(() => import("./paginas/Sobre.jsx"));
const Projetos = lazy(() => import("./paginas/Projetos.jsx"));
const Experiencias = lazy(() => import("./paginas/Experiencias.jsx"));
const ProjetosDetalhe = lazy(() => import("./paginas/paginas_secundarias/ProjetosDetalhe"));
const Login = lazy(() => import("./paginas/Login"));
const Registo = lazy(() => import("./paginas/Registo"));
const PerfilCMS = lazy(() => import("./paginas/cms/PerfilCMS"));
const ExperienciasCMS = lazy(() => import("./paginas/cms/ExperienciasCMS"));
const ProjetosCMS = lazy(() => import("./paginas/cms/ProjetosCMS"));
const HomepageCMS = lazy(() => import("./paginas/cms/HomepageCMS"));
const Dashboard = lazy(() => import("./paginas/cms/Dashboard"));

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
            return <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
                <h1 className="text-2xl font-semibold">Ocorreu um erro inesperado.</h1>
                <p className="text-gray-500">Podes tentar carregar a aplicação novamente.</p>
                <button className="text-[#879EB6] underline" onClick={() => window.location.reload()}>Tentar novamente</button>
            </div>;
        }
        return this.props.children;
    }
}

// Contas autorizadas a aceder ao CMS
const CMS_ALLOWED_UIDS = [
    "6suqFSh2SqPUMa79kWvkxNCIQ5G2"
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

// Estrutura de navegação pública e privada
function AppLayout({ user, isAuthorized, onLogout }) {
    const location = useLocation();
    const isCMS = location.pathname.startsWith("/cms");

    if (isCMS) {
        return <Outlet />;
    }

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
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setLoading(false);
        }, (error) => {
            console.error("Erro ao verificar autenticação:", error);
            setUser(null);
            setLoading(false);
        });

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
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>A carregar Career Hub...</p>
            </div>
        );
    }

    const isAuthorized =
        user && CMS_ALLOWED_UIDS.includes(user.uid);

    return (
        <AppErrorBoundary>
        <Router>
            <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center" role="status">A carregar página...</div>}>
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
                    <Route path="/experiencias" element={<Experiencias/>} />
                    <Route path="/portfolio/:slug" element={<ProjetosDetalhe/>} />
                    <Route path="/detalhe" element={<ProjetosDetalhe/>} />
                    <Route path="/detalhe/:slug" element={<ProjetosDetalhe/>} />





                    {/* Autenticação */}
                    <Route
                        path="/login"
                        element={
                            isAuthorized
                                ? <Navigate to="/cms" replace />
                                : <Login />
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
                                path="/cms/perfil"
                                element={<PerfilCMS />}
                            />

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
                                path="/cms"
                                element={<Dashboard />}
                            />
                        </Route>
                    </Route>

                    {/* Página não encontrada */}
                    <Route
                        path="*"
                        element={
                            <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
                                <h1 className="text-4xl font-semibold">
                                    404
                                </h1>
                                <p className="mt-3 text-gray-500">
                                    A página que procuras não existe.
                                </p>
                                <a
                                    href="/"
                                    className="mt-6 text-[#879EB6] hover:underline"
                                >
                                    Voltar à Homepage
                                </a>
                            </div>
                        }
                    />

                </Route>
            </Routes>
            </Suspense>
        </Router>
        </AppErrorBoundary>
    );
}

export default App;
