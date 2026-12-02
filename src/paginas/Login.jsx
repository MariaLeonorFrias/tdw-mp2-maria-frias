import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase/Firebaseconfig.js";

function Login() {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const navigate = useNavigate();

    // Login por email/senha
    const handleLogin = async (e) => {
        e.preventDefault();
        setErro("");
        try {
            await signInWithEmailAndPassword(auth, email, senha);
            navigate("/cms"); // Redireciona para a página da conta
        } catch (error) {
            setErro("Credenciais inválidas ou erro de conexão.");
        }
    };

    // Login via Google
    const handleGoogle = async () => {
        try {
            await signInWithPopup(auth, new GoogleAuthProvider());
            navigate("/cms");// Redireciona para a página da conta
        } catch (error) {
            setErro("Não foi possível autenticar pelo Google.");
        }
    };

    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50 py-20">
            <div className="bg-white p-10 rounded-3xl w-full max-w-md shadow-2xl border border-gray-100">
                <h2 className="text-3xl text-green-600 font-bold mb-6">Entrar na sua conta</h2>
                {/* Exibir erro, quando houver */}
                {erro && <div className="mb-4 text-red-500">{erro}</div>}

                <form className="space-y-4" onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="E-mail"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="email"
                    />
                    <input
                        type="password"
                        placeholder="Senha"
                        required
                        value={senha}
                        onChange={e => setSenha(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="current-password"
                    />
                    <button type="submit" className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-full hover:shadow-xl transition-all">Entrar</button>
                </form>

                {/* Linha separadora com "ou" */}
                <div className="my-6 flex items-center justify-between">
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                    <span className="text-gray-400 text-sm">ou</span>
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                </div>

                {/* Botão para login via Google */}
                <button onClick={handleGoogle} className="w-full flex gap-3 items-center justify-center bg-white border py-3 rounded-full hover:shadow-xl transition-all font-semibold text-gray-700">
                    <img src="/imagens/google_icon-PNG.png" alt="Google" className="w-5 h-5" /> Entrar com Google
                </button>

                {/* Link para página de Registo */}
                <div className="text-center mt-6">
                    <span className="text-gray-500">Não tens conta? </span>
                    <Link to="/registo" className="text-green-600 font-semibold hover:underline">Registar</Link>
                </div>
            </div>
        </section>
    );
}

export default Login;
