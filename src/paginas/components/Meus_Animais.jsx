import React, { useEffect, useState } from "react";
import { db } from "../../firebase/Firebaseconfig";
import { collection, getDocs, doc, deleteDoc } from "firebase/firestore";
import AnimalCard from "./componentsV2/Animal_card";

function MeusAnimais({ user }) {
    const [animais, setAnimais] = useState([]);

    useEffect(() => {
        async function fetchAnimais() {
            if (!user) return;
            const ref = collection(db, "users", user.uid, "animais");
            const snap = await getDocs(ref);
            setAnimais(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }
        fetchAnimais();
    }, [user]);

    async function apagarAnimal(id) {
        if (!user || !id) return;
        await deleteDoc(doc(db, "users", user.uid, "animais", id));
        setAnimais(prev => prev.filter(animal => animal.id !== id));
    }

    return (
        <div>
            <div className="flex flex-wrap gap-6">
                {animais.map((animal) => (
                    <AnimalCard
                        key={animal.id}
                        user={user}
                        animal={animal}
                        onApagar={() => apagarAnimal(animal.id)}
                    />
                ))}
            </div>
        </div>
    );
}

export default MeusAnimais;
