// src/paginas/Perfil.jsx (ou onde estiver este componente)
import React, { useEffect, useState } from "react";
import { db } from "../firebase/Firebaseconfig";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

// componentes
import MoradaForm from "./components/MoradaForm";
import FotoForm from "./components/FotoForm";
import MeusAnimais from "./components/Meus_Animais";
import BotaoAdicionaAnimal from "./components/BotaoAdicionaAnimal";
import CriarEvento from "./components/Botao_Evento";
import TotalCard from "./components/Cards_total";
import TotalEventosCard from "./components/Cards_totalEvento";

// supabase storage helper
import { getAssetUrl } from "../supabase/storage";

function Conta({ user }) {
  const [profile, setProfile] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const navigate = useNavigate();

  // Controlar estado da autenticação e redirecionar se necessário
  useEffect(() => {
    if (user === undefined) {
      setLoadingAuth(true);
      return;
    }

    if (!user) {
      setLoadingAuth(false);
      navigate("/login");
      return;
    }

    setLoadingAuth(false);
  }, [user, navigate]);

  // Buscar perfil do Firestore quando há utilizador autenticado
  useEffect(() => {
    async function fetchProfile() {
      if (!user) {
        setProfile(null);
        return;
      }

      setLoadingProfile(true);

      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        // default_profile.png dentro do bucket "app"
        const defaultPhoto = getAssetUrl("app/default_profile.png");

        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            nome: data.nome ?? user.displayName ?? "",
            email: data.email ?? user.email ?? "",
            morada: data.morada ?? "",
            // Prioridade:
            // 1. photoURL guardado no Firestore (Supabase)
            // 2. default_profile.png da app
            photoURL: data.photoURL ?? defaultPhoto,
          });
        } else {
          // Sem documento em "users/{uid}" ainda: usa dados básicos e default
          setProfile({
            nome: user.displayName ?? "",
            email: user.email ?? "",
            morada: "",
            photoURL: defaultPhoto,
          });
        }
      } catch (error) {
        console.error("Erro ao buscar perfil:", error);
        const defaultPhoto = getAssetUrl("app/default_profile.png");
        setProfile({
          nome: user.displayName ?? "",
          email: user.email ?? "",
          morada: "",
          photoURL: defaultPhoto,
        });
      } finally {
        setLoadingProfile(false);
      }
    }

    if (user) {
      fetchProfile();
    }
  }, [user]);

  // Enquanto a autenticação está a ser resolvida
  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Carregando perfil...
      </div>
    );
  }

  // Se já sabemos que não há utilizador
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Precisa de estar autenticado para ver o perfil.
      </div>
    );
  }

  // Enquanto ainda não carregou o documento do Firestore
  if (loadingProfile || profile === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Carregando perfil...
      </div>
    );
  }

  // A partir daqui temos user e profile disponível
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Secção do perfil do utilizador */}
        <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col md:flex-row items-center gap-6 mb-10">
          <div className="flex-shrink-0 flex flex-col items-center">
            <FotoForm user={user} setProfile={setProfile} profile={profile} />
          </div>

          <div className="flex-1 w-full">
            {/* Nome do utilizador */}
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              {profile.nome}
            </h2>

            {/* Email e Morada */}
            <div className="mb-2 text-gray-600 flex flex-col md:flex-row md:items-center gap-3">
              {/* Email */}
              <span>
                <i className="fas fa-envelope mr-2 text-green-500"></i>
                {profile.email}
              </span>

              <span className="hidden md:inline-block border-l border-green-500 h-4 mx-2"></span>

              {/* Morada */}
              <div className="flex items-center gap-2">
                <i className="fas fa-home text-green-500"></i>

                <div className="flex items-center gap-2">
                  <MoradaForm
                    user={user}
                    setProfile={setProfile}
                    moradaInicial={profile.morada}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cabeçalho dos animais */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl text-gray-800 mb-2 font-bold">
              Os meus animais
            </h1>
            <p className="text-gray-600">
              Gere o registo de saúde e os agendamentos dos teus animais
            </p>
          </div>
          <div className="flex gap-3 items-center">
            <BotaoAdicionaAnimal />
            <CriarEvento />
          </div>
        </div>

        {/* Cards de estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <TotalCard
            user={user}
            subcollection="animais"
            label="Total de animais registados"
            icon={<span className="text-2xl">🐾</span>}
            bgFrom="from-green-500"
            bgTo="to-green-600"
          />
          <TotalEventosCard user={user} />
        </div>

        {/* Lista de animais */}
        <MeusAnimais user={user} />
      </div>
    </div>
  );
}

export default Conta;
