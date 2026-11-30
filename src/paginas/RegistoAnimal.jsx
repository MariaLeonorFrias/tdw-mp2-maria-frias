import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { db } from "../firebase/Firebaseconfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// O 'user' deve ser passado como prop do App.js ao navegar para esta rota!
function RegistoAnimal({ user }) {
    const [nome, setNome] = useState("");
    const [idade, setIdade] = useState("");
    const [especie, setEspecie] = useState("");
    const [raca, setRaca] = useState("");
    const [peso, setPeso] = useState("");
    const [observacoes, setObservacoes] = useState("");
    const [erro, setErro] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // Função para registar animal na Firebase
    const handleRegistoAnimal = async (e) => {
        e.preventDefault();
        setErro("");
        setLoading(true);

        try {
            // **Garantir que user está autenticado**
            if (!user || !user.uid) {
                setErro("Utilizador não autenticado.");
                setLoading(false);
                return;
            }

            // Linha crucial: cada animal é guardado na subcoleção de animais do utilizador
            await addDoc(
                collection(db, "users", user.uid, "animais"),
                {
                    nome,
                    idade,
                    especie,
                    raca,
                    peso,
                    observacoes,
                    dataRegisto: serverTimestamp()
                }
            );

            // Limpa formulário e redireciona para perfil
            setNome("");
            setIdade("");
            setEspecie("");
            setRaca("");
            setPeso("");
            setObservacoes("");
            setErro("");
            navigate("/conta");

        } catch (error) {
            setErro("Erro ao registar animal.");
        } finally {
            setLoading(false);
        }
    };

    // JSX esteticamente igual ao Registo.jsx
    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50 py-20">
            <div className="bg-white p-10 rounded-3xl w-full max-w-md shadow-2xl border border-gray-100">
                <h2 className="text-3xl text-green-600 font-bold mb-6">Registar Animal</h2>

                {erro && <div className="mb-4 text-red-500">{erro}</div>}

                <form className="space-y-4" onSubmit={handleRegistoAnimal}>

                    <input
                        type="text"
                        placeholder="Nome do animal"
                        required
                        value={nome}
                        onChange={e => setNome(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        autoComplete="name"
                    />

                    <input
                        type="number"
                        placeholder="Idade"
                        value={idade}
                        onChange={e => setIdade(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        min="0"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Espécie (ex: Cão, Gato...)"
                        value={especie}
                        onChange={e => setEspecie(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Raça"
                        value={raca}
                        onChange={e => setRaca(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                    />

                    <input
                        type="number"
                        placeholder="Peso (kg)"
                        value={peso}
                        onChange={e => setPeso(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        min="0"
                        step="0.01"
                    />


                    <textarea
                        placeholder="Observações"
                        value={observacoes}
                        onChange={e => setObservacoes(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50"
                        maxLength={250}
                    />

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-full hover:shadow-xl transition-all"
                        disabled={loading}
                    >
                        {loading ? "A registar..." : "Registar"}
                    </button>
                </form>

                {/* Link para voltar ao perfil */}
                <div className="text-center mt-6">
                    <span className="text-gray-500">Voltar ao </span>
                    <Link to="/conta" className="text-green-600 font-semibold hover:underline">Perfil</Link>
                </div>
            </div>
        </section>
    );
}

export default RegistoAnimal;
