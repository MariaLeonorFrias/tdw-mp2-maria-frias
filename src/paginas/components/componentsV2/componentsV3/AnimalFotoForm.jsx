// src/paginas/components/AnimalFotoForm.jsx
import React, { useState, useRef } from "react";
import supabase from "../../../../supabase/supabaseClient";
import { db } from "../../../../firebase/Firebaseconfig";
import { doc, updateDoc } from "firebase/firestore";

export default function AnimalFotoForm({ user, animal, onFotoAtualizada }) {
    const [uploading, setUploading] = useState(false);

    const fileInputRef = useRef(null);

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);

        try {
            // 1. SUPABASE STORAGE (foto física do animal)
            const fileExt = file.name.split(".").pop();
            const filePath = `${user.uid}/animais/${animal.id}/avatar.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from("perfis")
                .upload(filePath, file, { upsert: true }); // substitui se já existir

            if (uploadError) throw uploadError;

            // ✅ CORRETO (gera URL assinado que funciona sempre):
            const { data, error: urlError } = await supabase.storage
                .from("perfis")
                .createSignedUrl(filePath, 31536000); // 1 ano em segundos

            if (urlError) throw urlError;

            const publicUrl = data.signedUrl;
            // 3. ATUALIZA FIREBASE (campo fotoURL em users/{uid}/animais/{animalId})
            const animalRef = doc(db, "users", user.uid, "animais", animal.id);
            await updateDoc(animalRef, { fotoURL: publicUrl });

            // 4. Atualiza UI (estado no pai)
            if (onFotoAtualizada) {
                onFotoAtualizada(publicUrl);
            }
        } catch (error) {
            alert("Erro ao atualizar foto do animal: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="relative">
            {/* este componente é só o botão/trigger; a imagem principal fica no Animal_card */}
            <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-green-500 text-white p-2 rounded-full shadow-md hover:bg-green-600 flex items-center justify-center w-9 h-9"
                title="Editar foto do animal"
            >
                {uploading ? (
                    <span className="text-xs">⏳</span>
                ) : (
                    <i className="fas fa-edit text-xs"></i>
                )}
            </button>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
            />
        </div>
    );
}
