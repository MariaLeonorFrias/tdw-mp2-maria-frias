// src/paginas/components/FotoForm.jsx
import React, { useState, useRef } from "react";
import supabase from "../../supabase/supabaseClient";
import { db } from "../../firebase/Firebaseconfig";
import { doc, setDoc } from "firebase/firestore";

export default function FotoForm({ user, setProfile, profile }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(
    profile?.photoURL || "/imagens/icone_perfil.png"
  );
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user?.uid) return;

    setUploading(true);
    setPreview(URL.createObjectURL(file));

    try {
      // 1. SUPABASE STORAGE (ficheiro físico)
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.uid}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("perfis")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // 2. URL assinada da imagem
      const { data, error: urlError } = await supabase.storage
        .from("perfis")
        .createSignedUrl(filePath, 31536000); // 1 ano

      if (urlError) throw urlError;

      const publicUrl = data.signedUrl;

      // 3. Cria/atualiza documento em users/{uid}
      const userRef = doc(db, "users", user.uid);
      await setDoc(
        userRef,
        { photoURL: publicUrl },
        { merge: true } // cria se não existir, atualiza se existir
      );

      // 4. Atualiza estado local
      setProfile((prev) => ({ ...prev, photoURL: publicUrl }));
    } catch (error) {
      console.error("Erro a atualizar foto:", error);
      alert("Erro ao atualizar foto de perfil: " + error.message);
      setPreview(profile?.photoURL || "/imagens/icone_perfil.png");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative">
      <img
        src={preview}
        alt="Foto"
        className="w-28 h-28 rounded-full object-cover border-4 border-green-500 shadow-lg"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="absolute bottom-0 right-0 bg-green-500 text-white p-2 rounded-full shadow-md hover:bg-green-600 flex items-center justify-center w-10 h-10"
      >
        {uploading ? (
          <span className="text-sm">⏳</span>
        ) : (
          <i className="fas fa-edit text-sm"></i>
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
