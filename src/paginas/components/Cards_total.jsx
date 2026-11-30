import React, { useEffect, useState } from "react";
import { db } from "../../firebase/Firebaseconfig";
import { collection, getDocs } from "firebase/firestore";

function TotalCard({
                      user,
                      subcollection,          // "animais" ou "eventos"
                      label,                  // texto de baixo
                      icon,                   // nó React (emoji ou <i>…)
                      bgFrom, bgTo            // cores do quadrado do ícone
                  }) {
    const [total, setTotal] = useState(0);

    useEffect(() => {
        async function fetchTotal() {
            if (!user) return;
            try {
                const ref = collection(db, "users", user.uid, subcollection);
                const snapshot = await getDocs(ref);
                setTotal(snapshot.size);
            } catch (e) {
                console.error(`Erro ao buscar ${subcollection}:`, e);
                setTotal(0);
            }
        }
        fetchTotal();
    }, [user, subcollection]);

    return (
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
            <div className="flex items-center gap-4">
                <div className={`w-14 h-14 bg-gradient-to-br ${bgFrom} ${bgTo} rounded-xl flex items-center justify-center`}>
                    {icon}
                </div>
                <div>
                    <p className="text-sm text-gray-500">
                        {label}
                    </p>
                    <p className="text-3xl text-gray-800 font-bold">
                        {total}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default TotalCard;
