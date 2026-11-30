import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "../firebase/Firebaseconfig.js";
import { geocodificarMorada } from '../maps/geocoding';

function Registo() {
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [morada, setMorada] = useState("");
    const [erro, setErro] = useState("");
    const [erroMorada, setErroMorada] = useState("");

    const navigate = useNavigate();

    //vaLIDAÇÃO DA MORADA- rua x+ cidade
    const moradaValida = (texto) => {
        if (!texto) return false;
        const trimmed = texto.trim();
        if (trimmed.length < 8) return false;
        const partes = trimmed.split(/\s+/);
        if (partes.length < 2) return false; // pelo menos 2 palavras
        return true;
    };

    const handleRegisto = async (e) => {
        e.preventDefault();
        setErro("");
        setErroMorada("");

        try {

            if (morada && !moradaValida(morada)) {
                setErroMorada("O campo deve ter rua + cidade, ex: 'Rua X, Aveiro'.");
                return;
            }
            const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
            await updateProfile(userCredential.user, { displayName: nome });

            let coords = { latitude: null, longitude: null };
            if (morada.trim()) {
                try {
                    coords = await geocodificarMorada(morada.trim());
                    console.log("✅ Registo: Morada geocodificada!");
                } catch (geoError) {
                    console.warn("⚠️ Geocoding falhou:", geoError.message);
                }
            }

            await setDoc(doc(db, "users", userCredential.user.uid), {
                nome,
                email,
                morada: morada.trim() || "",
                latitude: coords.latitude,
                longitude: coords.longitude,
                photoURL: userCredential.user.photoURL || ""
            });

            console.log("🎉 Registo COMPLETO:", { morada: morada.trim(), ...coords });
            navigate("/");
        } catch (error) {
            setErro("Erro ao registar: " + error.message);  // 👈 Usado!
        }
    };

    const handleGoogle = async () => {  // 👈 Usado no JSX
        try {
            await signInWithPopup(auth, new GoogleAuthProvider());
            navigate("/");
        } catch (error) {
            setErro("Não foi possível registar pelo Google.");
        }
    };

    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50 py-20">
            <div className="bg-white p-10 rounded-3xl w-full max-w-md shadow-2xl border border-gray-100">
                <h2 className="text-3xl text-green-600 font-bold mb-6">Criar conta</h2>

                {/* ERRO usado aqui 👈 */}
                {erro && <div className="mb-4 text-red-500">{erro}</div>}

                {/* FORM usado aqui 👈 */}
                <form className="space-y-4" onSubmit={handleRegisto}>
                    <input
                        type="text"
                        placeholder="Nome"
                        required
                        value={nome}
                        onChange={e => setNome(e.target.value)}  // 👈 Usado!
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="name"
                    />
                    <input
                        type="email"
                        placeholder="E-mail"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}  // 👈 Usado!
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
                        autoComplete="new-password"
                    />
                    <input
                        type="text"
                        placeholder="Morada (opcional)"
                        value={morada}
                        onChange={e => setMorada(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                    />
                    {erroMorada && (
                        <p className="text-sm text-red-500 mt-1">
                            {erroMorada}
                        </p>
                    )}
                    <button type="submit" className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-full hover:shadow-xl transition-all">
                        Registar
                    </button>
                </form>

                <div className="my-6 flex items-center justify-between">
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                    <span className="text-gray-400 text-sm">ou</span>
                    <span className="block h-px bg-gray-200 w-2/5"></span>
                </div>

                {/* handleGoogle usado aqui 👈 */}
                <button onClick={handleGoogle} className="w-full flex gap-3 items-center justify-center bg-white border py-3 rounded-full hover:shadow-xl transition-all font-semibold text-gray-700">
                    <img src="/imagens/google_icon-PNG.png" alt="Google" className="w-5 h-5" /> Registar com Google
                </button>

                {/* Link usado aqui 👈 */}
                <div className="text-center mt-6">
                    <span className="text-gray-500">Já tens conta? </span>
                    <Link to="/login" className="text-green-600 font-semibold hover:underline">Entrar</Link>
                </div>
            </div>
        </section>
    );
}

export default Registo;
