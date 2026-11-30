import React, { useState, useEffect } from "react";
import { LoadScript } from "@react-google-maps/api";

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';


import { onAuthStateChanged } from "firebase/auth";
import { signOut } from "firebase/auth";
import { auth } from "./firebase/Firebaseconfig";




import Navbar from "./paginas/Navbar.jsx";
import Footer from "./paginas/Footer.jsx";
import Homepage from "./paginas/Homepage.jsx";
import Chatvet from "./paginas/Chatvet.jsx";
import Conta from "./paginas/Perfil.jsx";
import Login from "./paginas/Login";
import Registo from "./paginas/Registo";
import RegistoAnimal from "./paginas/RegistoAnimal";
import RegistoEvento from "./paginas/RegistoEvento";
import Mapa from './paginas/Mapa';

import Emergencias from "./paginas/Emergencias";
import AnimalInfo from "./paginas/Animals_info";

import { getAssetUrl } from './supabase/storage';




function App() {

//estado do user
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);
//espera que a firebase carregue os dados para construir
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-red-50 to-green-50 flex items-center justify-center p-8">
                <div className="text-center space-y-8">
                    {/* Logo + Patinhas */}
                    <div className="flex items-center justify-center gap-4 mb-8">
                        <div className="relative">
                            <img
                                src={getAssetUrl('app/favicon.png')}
                                alt="InfoVET"
                                className="w-20 h-20 object-contain animate-bounce"
                            />
                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-400 rounded-full animate-ping"></div>
                            <div className="absolute -bottom-2 -left-2 w-5 h-5 bg-red-400 rounded-full animate-ping" style={{animationDelay: '0.2s'}}></div>
                        </div>
                    </div>

                    {/* Texto */}
                    <div className="space-y-2">
                        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 via-red-600 to-green-600 bg-clip-text text-transparent">
                            InfoVET
                        </h1>
                        <p className="text-xl text-gray-500 font-medium">A preparar as tuas consultas...</p>
                    </div>

                    {/* Barra de loading */}
                    <div className="w-64 mx-auto bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div className="bg-gradient-to-r from-green-400 to-red-500 h-3 rounded-full animate-pulse" style={{width: '60%'}}></div>
                    </div>

                    {/* Patinhas a correr */}
                    <div className="flex gap-1 justify-center">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                        <div className="w-3 h-3 bg-red-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                </div>
            </div>
        );
    }




//função LOGOUT -LIMPA O ESTADO CRIADO

    const handleLogout = () => {
        signOut(auth)
            .then(() => {
// Opcional: limpa estado local se necessário
                setUser(null);


            })
            .catch((error) => {
                alert("Erro ao fazer logout: " + error.message);
            });
    };


    return (
        <LoadScript googleMapsApiKey="AIzaSyBvpwzgHLaF-J-xbbeAeNqhpcOnyBHA8z4">
            <Router>
                <Navbar user={user} onLogout={handleLogout} />
                <Routes>
                    <Route path="/" element={<Homepage />} />
                    <Route path="/chatvet" element={<Chatvet user={user} />} />
                    <Route path="/mapa" element={<Mapa user={user} />} />
                    <Route path="/conta" element={<Conta user={user} />} />
                    <Route path="/emergencias" element={<Emergencias />} />
                    <Route path="/login" element={user ? null : <Login />} />
                    <Route path="/registo" element={<Registo />} />
                    <Route path="/animais" element={<AnimalInfo />} />
                    <Route path="/registoanimal" element={<RegistoAnimal user={user} />} />
                    <Route path="/registo-evento" element={<RegistoEvento user={user} />} />
                </Routes>
                <Footer />
            </Router>
        </LoadScript>
    );
}



export default App;