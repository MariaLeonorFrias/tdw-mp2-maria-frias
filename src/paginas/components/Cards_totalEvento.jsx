import React, { useEffect, useState } from "react";
import { db } from "../../firebase/Firebaseconfig";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

function TotalEventosCard({ user }) {
    const [total, setTotal] = useState(0);

    useEffect(() => {
        async function fetchAndCleanEventos() {
            if (!user) return;

            try {
                const eventosRef = collection(db, "users", user.uid, "eventos");
                const snapshot = await getDocs(eventosRef);

                const agora = new Date().toISOString(); // ex: "2025-12-06T18:27:00.000Z"

                let futuros = 0;
                const deletes = [];

                snapshot.docs.forEach((eventoDoc) => {
                    const data = eventoDoc.data();
                    const dataInicio = data.dataInicio; // string ISO: "2025-12-10T10:00:00"
                    const dataFim = data.dataFim || data.dataInicio; // fallback

                    // se não há datas, ignora da contagem
                    if (!dataInicio) return;

                    // se já passou (usa dataFim se existir)
                    const limite = dataFim || dataInicio;
                    if (limite < agora) {
                        // marcar para apagar
                        deletes.push(
                            deleteDoc(
                                doc(db, "users", user.uid, "eventos", eventoDoc.id)
                            )
                        );
                    } else {
                        // evento futuro
                        futuros += 1;
                    }
                });

                // executar deletes em paralelo (sem bloquear a UI)
                if (deletes.length > 0) {
                    Promise.all(deletes).catch((err) =>
                        console.error("Erro ao apagar eventos antigos:", err)
                    );
                }

                setTotal(futuros);
            } catch (e) {
                console.error("Erro ao buscar/limpar eventos:", e);
                setTotal(0);
            }
        }

        fetchAndCleanEventos();
    }, [user]);

    return (
        <button
            type="button"
            onClick={() =>
                window.open("https://calendar.google.com/calendar/u/0/r", "_blank")
            }
            className="w-full text-left bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all duration-200 cursor-pointer"
        >
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-calendar text-white text-2xl"></i>
                </div>

                {/* coluna principal do conteúdo */}
                <div className="flex-1 flex flex-col">
                    <p className="text-sm text-gray-500">
                        Próximos eventos
                    </p>
                    <p className="text-3xl text-gray-800 font-bold">
                        {total}
                    </p>

                    {/* linha de baixo alinhada à direita */}
                    <div className="-mt-3 flex justify-end">
          <span className="text-xs text-blue-500 underline">
            Abrir
          </span>
                    </div>
                </div>
            </div>
        </button>
    );

}

export default TotalEventosCard;
