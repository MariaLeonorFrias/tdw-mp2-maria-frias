import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { db } from "../firebase/Firebaseconfig";

import SucessoEvento from "./components/SucessoEvento";
import { collection, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import {
    initGoogleApi,
    signInCalendar,
    createGoogleEvent
} from "../calendario/GoogleCalendarApi";

function RegistoEvento({ user }) {
    // ESTADOS NOVOS (data + hora separadas)
    const [animalId, setAnimalId] = useState("");
    const [titulo, setTitulo] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [horaInicio, setHoraInicio] = useState("10:00");
    const [dataFim, setDataFim] = useState("");
    const [horaFim, setHoraFim] = useState("11:00");
    const [descricao, setDescricao] = useState("");
    const [animais, setAnimais] = useState([]);

    const [erro, setErro] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingAnimais, setLoadingAnimais] = useState(true);

    const navigate = useNavigate();

    //sucesso da operação
    const [sucessoOpen, setSucessoOpen] = useState(false);

    // Carregar animais (IGUAL)
    useEffect(() => {
        if (!user) return;
        async function fetchAnimais() {
            try {
                const ref = collection(db, "users", user.uid, "animais");
                const snap = await getDocs(ref);
                setAnimais(snap.docs.map(doc => ({
                    id: doc.id,
                    nome: doc.data().nome
                })));
            } catch (err) {
                console.error("Erro ao carregar animais:", err);
                setErro("Erro ao carregar animais.");
            } finally {
                setLoadingAnimais(false);
            }
        }
        fetchAnimais();
    }, [user]);

    // Submit (LÓGICA ATUALIZADA PARA DATA+HORA)
    const handleRegistoEvento = async (e) => {
        e.preventDefault();
        setErro("");
        setLoading(true);

        try {
            if (!user || !user.uid) throw new Error("Utilizador não autenticado");
            const animalSelecionado = animais.find(a => a.id === animalId);
            if (!animalSelecionado) throw new Error("Por favor, selecione um animal");

            // ✅ COMBINAR DATA + HORA
            const dataInicioCompleta = `${dataInicio}T${horaInicio}`;
            const dataFimCompleta = `${dataFim}T${horaFim}`;

            console.log("📅 Datas:", { dataInicioCompleta, dataFimCompleta });

            // FIREBASE
            await addDoc(collection(db, "users", user.uid, "eventos"), {
                animalId,
                animalNome: animalSelecionado.nome,
                titulo,
                dataInicio: dataInicioCompleta,
                dataFim: dataFimCompleta,
                descricao: descricao || "",
                dataCriacao: serverTimestamp()
            });

            // GOOGLE
            await initGoogleApi();
            await signInCalendar();

            const event = {
                summary: `${titulo} - ${animalSelecionado.nome}`,
                description: `Animal: ${animalSelecionado.nome}\nEvento: ${titulo}\n${descricao || "Sem descrição"}`,
                start: {
                    dateTime: `${dataInicioCompleta}:00`,
                    timeZone: "Europe/Lisbon",
                },
                end: {
                    dateTime: `${dataFimCompleta}:00`,
                    timeZone: "Europe/Lisbon",
                },
            };

            await createGoogleEvent(event);

            setSucessoOpen(true);
            setTimeout(() => {
                setSucessoOpen(false);
                navigate("/conta");
            }, 10000); // 3 segundos



        } catch (error) {
            console.error(" ERRO FINAL:", error);
            setErro("Erro ao criar evento: " + (error.message || "Erro desconhecido"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50 py-20">
            <div className="bg-white p-10 rounded-3xl w-full max-w-md shadow-2xl border border-gray-100">
                {/* CABEÇALHO CENTRALIZADO + ESPAÇO */}
                <div className="text-center mb-2 py-6">
                    <h2 className="text-3xl text-blue-600 font-bold mb-4"> Registar Evento</h2>
                    <p className="text-gray-600 max-w-xs mx-auto leading-relaxed">
                        Crie eventos dos seus animais
                    </p>
                </div>

                {erro && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700">{erro}</div>}


                {erro && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700">{erro}</div>}
                <SucessoEvento
                    isOpen={sucessoOpen}
                    onClose={() => {
                        setSucessoOpen(false);
                        navigate("/conta");
                    }}
                />

                <form className="space-y-4" onSubmit={handleRegistoEvento}>
                    {/* ANIMAL (ESTILO ANTIGO) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Animal *</label>
                        {loadingAnimais ? (
                            <p className="text-gray-500">Carregando animais...</p>
                        ) : (
                            <select
                                value={animalId}
                                onChange={e => setAnimalId(e.target.value)}
                                required
                                className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Selecione um animal</option>
                                {animais.map(animal => (
                                    <option key={animal.id} value={animal.id}>
                                         {animal.nome}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* TÍTULO (ESTILO ANTIGO) */}
                    <input
                        type="text"
                        placeholder="Título do evento (ex: Desparasitação, Vacina...)"
                        required
                        value={titulo}
                        onChange={e => setTitulo(e.target.value)}
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                        disabled={loading}
                    />

                    {/* DATA + HORA (ESTILO NOVO - SEPARADO) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1"> Data de Início *</label>
                            <input
                                type="date"
                                value={dataInicio}
                                onChange={e => setDataInicio(e.target.value)}
                                required
                                className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1"> Hora Início *</label>
                            <input
                                type="time"
                                value={horaInicio}
                                onChange={e => setHoraInicio(e.target.value)}
                                required
                                className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1"> Data Fim *</label>
                            <input
                                type="date"
                                value={dataFim}
                                onChange={e => setDataFim(e.target.value)}
                                required
                                className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1"> Hora Fim *</label>
                            <input
                                type="time"
                                value={horaFim}
                                onChange={e => setHoraFim(e.target.value)}
                                required
                                className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* DESCRIÇÃO (ESTILO ANTIGO) */}
                    <textarea
                        placeholder="Descrição (opcional)"
                        value={descricao}
                        onChange={e => setDescricao(e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
                        maxLength={250}
                        disabled={loading}
                    />

                    {/* BOTÃO (ESTILO ANTIGO) */}
                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 rounded-full hover:shadow-xl transition-all disabled:opacity-50"
                        disabled={loading || !animalId || !dataInicio || !horaInicio || !dataFim || !horaFim}
                    >
                        {loading ? "⏳ A registar..." : " Criar Evento"}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <span className="text-gray-500">Voltar ao </span>
                    <Link to="/conta" className="text-blue-600 font-semibold hover:underline">Perfil</Link>
                </div>
            </div>
        </section>
    );
}

export default RegistoEvento;
