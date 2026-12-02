
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    createUserWithEmailAndPassword,
    updateProfile,
    signInWithPopup,
    GoogleAuthProvider
} from "firebase/auth";

import { auth } from "../firebase/Firebaseconfig.js";

function Registo() {
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [aRegistar, setARegistar] = useState(false);

    const navigate = useNavigate();

    // Registo com email e palavra-passe
    const handleRegisto = async (e) => {
        e.preventDefault();

        setErro("");
        setARegistar(true);

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                senha
            );

            await updateProfile(userCredential.user, {
                displayName: nome
            });

            console.log("Conta criada com sucesso!");

            // A conta foi criada.
            // O perfil profissional será preenchido posteriormente no CMS.
            await auth.signOut();

            navigate("/login");

        } catch (error) {
            console.error("Erro no registo:", error);

            if (error.code === "auth/email-already-in-use") {
                setErro("Este endereço de email já está registado.");
            } else if (error.code === "auth/weak-password") {
                setErro("A palavra-passe deve ter pelo menos 6 caracteres.");
            } else if (error.code === "auth/invalid-email") {
                setErro("O endereço de email não é válido.");
            } else {
                setErro("Não foi possível criar a conta. Tenta novamente.");
            }

        } finally {
            setARegistar(false);
        }
    };

    // Registo/autenticação com Google
    const handleGoogle = async () => {
        setErro("");
        setARegistar(true);

        try {
            const provider = new GoogleAuthProvider();

            await signInWithPopup(auth, provider);

            // O utilizador fica autenticado através do Firebase.
            navigate("/");

        } catch (error) {
            console.error("Erro na autenticação Google:", error);

            setErro("Não foi possível autenticar através do Google.");

        } finally {
            setARegistar(false);
        }
    };

    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50 py-20">

            <div className="bg-white p-10 rounded-3xl w-full max-w-md shadow-2xl border border-gray-100">

                <h2 className="text-3xl text-green-600 font-bold mb-2">
                    Criar conta
                </h2>

                <p className="text-gray-500 mb-6">
                    Cria a tua conta para começares a utilizar o Career Hub.
                </p>

                {erro && (
                    <div className="mb-4 text-red-500 text-sm">
                        {erro}
                    </div>
                )}

                <form className="space-y-4" onSubmit={handleRegisto}>

                    <input
                        type="text"
                        placeholder="Nome completo"
                        required
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="name"
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="email"
                    />

                    <input
                        type="password"
                        placeholder="Palavra-passe"
                        required
                        minLength={6}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="new-password"
                    />

                    <button
                        type="submit"
                        disabled={aRegistar}
                        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-full hover:shadow-xl transition-all disabled:opacity-50"
                    >
                        {aRegistar ? "A criar conta..." : "Criar conta"}
                    </button>

                </form>

                <div className="my-6 flex items-center justify-between">
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                    <span className="text-gray-400 text-sm">ou</span>
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                </div>

                <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={aRegistar}
                    className="w-full flex gap-3 items-center justify-center bg-white border py-3 rounded-full hover:shadow-xl transition-all font-semibold text-gray-700 disabled:opacity-50"
                >
                    <img
                        src="/imagens/google_icon-PNG.png"
                        alt="Google"
                        className="w-5 h-5"
                    />

                    Registar com Google
                </button>

                <div className="text-center mt-6">
                    <span className="text-gray-500">
                        Já tens conta?{" "}
                    </span>

                    <Link
                        to="/login"
                        className="text-green-600 font-semibold hover:underline"
                    >
                        Entrar
                    </Link>
                </div>

            </div>
        </section>
    );
}

export default Registo;
