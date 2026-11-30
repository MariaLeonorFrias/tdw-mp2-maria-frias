import React, { useState, useEffect } from "react";
import { db } from "../../firebase/Firebaseconfig";
import { doc, updateDoc } from "firebase/firestore";
import { geocodificarMorada } from '../../maps/geocoding';

function MoradaForm({ user, setProfile, moradaInicial }) {
    const [morada, setMorada] = useState(moradaInicial || "");
    const [editMode, setEditMode] = useState(!moradaInicial);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setMorada(moradaInicial || "");
    }, [moradaInicial]);

    // NO handleSubmit do MoradaForm.jsx (linhas ~20-35)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            console.log("🧪 TESTE Mapbox:", morada);
            const coords = await geocodificarMorada(morada);  // 👈 Mapbox!

            const docRef = doc(db, "users", user.uid);
            await updateDoc(docRef, {
                morada: morada.trim(),
                latitude: coords.latitude,
                longitude: coords.longitude
            });

            setProfile(prev => ({
                ...prev, morada: morada.trim(),
                latitude: coords.latitude,
                longitude: coords.longitude
            }));

            setEditMode(false);
            console.log("✅ MAPBOX FUNCIONOU:", coords);
        } catch (error) {
            console.error("❌ MAPBOX FALHOU:", error);
            alert("Erro: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setMorada(moradaInicial || "");
        setEditMode(false);
    };

    const handleEdit = () => {
        setEditMode(true);
        setMorada(moradaInicial || "");
    };

    if (!editMode && moradaInicial) {
        return (
            <div className="flex items-center gap-3">
                <span className="text-gray-700">{moradaInicial}</span>
                <button
                    onClick={handleEdit}
                    className="text-green-500 hover:text-green-700 text-sm font-medium px-2 py-1 rounded hover:bg-green-50 transition"
                    title="Editar morada"
                >
                    <i className="fas fa-edit"></i>
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
                type="text"
                value={morada}
                onChange={(e) => setMorada(e.target.value)}
                placeholder="Introduza a sua morada..."
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[250px]"
                disabled={loading}
            />
            <button
                type="submit"
                disabled={!morada.trim() || loading}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition"
            >
                {loading ? "..." : "Guardar"}
            </button>
            {editMode && (
                <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    disabled={loading}
                >
                    Cancelar
                </button>
            )}
        </form>
    );
}

export default MoradaForm;
