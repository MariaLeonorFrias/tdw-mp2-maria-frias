import { GoogleMap } from '@react-google-maps/api';
import { useState, useEffect } from 'react';
import { db } from "../firebase/Firebaseconfig";
import { doc, getDoc } from "firebase/firestore";

import MarcoUser from './components/MarcoUser';
import MarcosVET from './components/MarcosVET';
import MarcosSOS from './components/MarcosSOS';
import MarcoHome from './components/MarcoHome';


import { getClinicasPorBounds } from '../supabase/clinicasService';
import { getUrgenciasPorBounds } from '../supabase/emergencias_mapa';

const defaultCenter = {
    lat: 40.63343,
    lng: -8.63349,
};

function Mapa({ user }) {
    const [userLocation, setUserLocation] = useState(null);
    const [clinics, setClinics] = useState([]);
    const [urgencias, setUrgencias] = useState([]);
    const [map, setMap] = useState(null);
    const [profile, setProfile] = useState(null);
    const [userHome, setUserHome] = useState(null);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                },
                () => setUserLocation(defaultCenter)
            );
        } else setUserLocation(defaultCenter);
    }, []);

    // CARREGA PERFIL FIREBASE
    useEffect(() => {
        if (!user) return;

        const carregarPerfil = async () => {
            try {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setProfile({
                        morada: data.morada ?? "",
                        latitude: data.latitude ?? null,
                        longitude: data.longitude ?? null
                    });
                    console.log("🏠 Perfil carregado:", data.morada, data.latitude, data.longitude);
                } else {
                    console.log("👤 Sem perfil no Firebase");
                }
            } catch (error) {
                console.error("Erro perfil:", error);
            }
        };
        carregarPerfil();
    }, [user]);

    // CRIA MARKER CASA
    useEffect(() => {
        if (profile?.latitude && profile?.longitude) {
            setUserHome({
                lat: profile.latitude,
                lng: profile.longitude
            });
            console.log("🏠 Marker casa criado!");
        } else {
            setUserHome(null);
        }
    }, [profile]);

    // FUNÇÃO : CLÍNICAS + URGÊNCIAS
    const buscarServicosVisiveis = async (mapInstance) => {
        if (!mapInstance) return;
        const bounds = mapInstance.getBounds();
        if (!bounds) return;
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        const areaBounds = {
            north: ne.lat(), south: sw.lat(), east: ne.lng(), west: sw.lng()
        };

        // CLÍNICAS VERDES
        const clinicasEncontradas = await getClinicasPorBounds(areaBounds);
        setClinics(clinicasEncontradas);
        console.log(`🟢 ${clinicasEncontradas.length} clínicas encontradas`);

        // URGÊNCIAS VERMELHAS
        const urgenciasEncontradas = await getUrgenciasPorBounds(areaBounds);
        setUrgencias(urgenciasEncontradas);
        console.log(`🔴 ${urgenciasEncontradas.length} urgências encontradas`);
    };

    useEffect(() => {
        if (map && userLocation) buscarServicosVisiveis(map);
    }, [map, userLocation]);

    const quandoAcabaArrastar = () => { if (map) buscarServicosVisiveis(map); };
    const quandoZoomMuda = () => { if (map) buscarServicosVisiveis(map); };
    const quandoMapaCarrega = (mapInstance) => setMap(mapInstance);
    const quandoMapaFicaPronto = () => { if (map) buscarServicosVisiveis(map); };

    return (
        <div className="h-[85vh] flex relative">
            {/* Barra lateral - SÓ CLÍNICAS (por agora) */}
            <aside className="w-80 bg-white border-r border-gray-200 overflow-y-auto z-20">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-gray-800 font-bold text-xl">Clínicas veterinárias</h2>
                    <p className="text-sm text-gray-500">
                        Encontre a clínica ideal para o seu animal.
                    </p>
                </div>

                <div className="p-6 space-y-4">
                    {clinics.length === 0 ? (
                        <p className="text-gray-500">Nenhuma clínica encontrada nesta área.</p>
                    ) : (
                        clinics.map((clinica) => {
                            const nome = clinica.nome && clinica.nome.trim()
                                ? clinica.nome
                                : "Informação não divulgada";

                            const coordsText =
                                typeof clinica.latitude === "number" && typeof clinica.longitude === "number"
                                    ? `${clinica.latitude.toFixed(5)}, ${clinica.longitude.toFixed(5)}`
                                    : "Informação não divulgada";

                            const telefone = clinica.telefone && clinica.telefone.trim()
                                ? clinica.telefone
                                : null;

                            const classificacao =
                                typeof clinica.classificacao === "number"
                                    ? clinica.classificacao
                                    : null;

                            const rawWebsite = clinica.website && clinica.website.trim()
                                ? clinica.website.trim()
                                : null;

                            const website = rawWebsite
                                ? (rawWebsite.startsWith('http://') || rawWebsite.startsWith('https://')
                                    ? rawWebsite
                                    : `https://${rawWebsite}`)
                                : null;

                            return (
                                <div
                                    key={clinica.id}
                                    className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md cursor-pointer hover:border-green-500 transition-all"
                                >
                                    <h4 className="text-gray-900 font-semibold text-sm mb-1 line-clamp-2">
                                        {nome}
                                    </h4>
                                    <p className="text-xs text-gray-600 mb-1 flex items-start gap-1">
                                        <span role="img" aria-label="Localização" className="mt-0.5">📍</span>
                                        <span className="leading-snug">{coordsText}</span>
                                    </p>
                                    {classificacao !== null && (
                                        <p className="text-xs text-yellow-600 mb-2">
                                            ⭐ {classificacao.toFixed(1)} / 5
                                        </p>
                                    )}
                                    {telefone ? (
                                        <p className="text-xs text-gray-700 mb-1">
                                            Contactar: <span className="font-semibold">{telefone}</span>
                                        </p>
                                    ) : (
                                        <p className="text-[11px] text-gray-400 mb-1">
                                            Contacto não divulgado
                                        </p>
                                    )}
                                    {telefone && (
                                        <a
                                            href={`tel:${telefone}`}
                                            className="flex items-center justify-center gap-2 w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-xs font-semibold mt-1"
                                        >
                                            Ligar agora
                                        </a>
                                    )}
                                    {website && (
                                        <a
                                            href={website}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block w-full text-center mt-2 text-green-600 font-semibold hover:underline text-[11px]"
                                        >
                                            Visitar website
                                        </a>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </aside>

            {/* Mapa */}
            <main className="flex-1 relative z-10">
                <GoogleMap
                    mapContainerStyle={{width: '100%', height: '100%'}}
                    center={userLocation || defaultCenter}
                    zoom={15}
                    onIdle={quandoMapaFicaPronto}
                    onLoad={quandoMapaCarrega}
                    onDragEnd={quandoAcabaArrastar}
                    onZoomChanged={quandoZoomMuda}
                >
                    <MarcoUser location={userLocation}/>
                    {userHome && <MarcoHome location={userHome}/>}
                    <MarcosVET clinicas={clinics}/>
                    <MarcosSOS urgencias={urgencias}/> {/* 👈 NOVO: MARKERS VERMELHOS */}
                </GoogleMap>
            </main>
        </div>
    );
}

export default Mapa;

