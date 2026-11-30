import React from "react";
import { Link } from 'react-router-dom';
import { getAssetUrl } from '../supabase/storage';



function Homepage() {
    return (
        <div>
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-gray-50 via-white to-gray-100 py-20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8">
                        <h1 className="text-5xl lg:text-6xl text-gray-800 tracking-tight leading-tight font-bold">
                            <span className="text-4xl">Mantém o teu melhor amigo feliz</span> <br/>
                            <span className="text-green-500">InfoVET PORTUGAL</span><br/>
                        </h1>
                        <p className="text-lg text-gray-600 leading-relaxed max-w-lg">
                            Consulta todas as clínicas veterinárias, encontra serviços de urgência e obtém conselhos
                            práticos para cuidar dos teus animais de companhia
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link to="/chatvet"
                                  className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full hover:shadow-xl transition-all font-semibold">
                                Perguntar ao ChatVET
                            </Link>

                        </div>
                    </div>
                    <div className="relative">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl">


                            <img className="w-full h-[500px] object-cover"
                                 src={getAssetUrl('app/hero.jpg')}
                                 alt="Hero"


                                />
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl text-gray-800 mb-4 font-bold">Como funciona</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Usar o InfoVET Portugal é simples: explora, aprende e cuida
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {/* 01 - Encontra */}
                        <div
                            className="group relative bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 hover:shadow-xl transition-all border border-gray-100">
                            <div className="absolute top-6 right-6 text-6xl text-green-500 opacity-50 font-bold">01
                            </div>
                            <div
                                className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <i className="fas fa-map-marker-alt text-white text-2xl"></i>
                            </div>
                            <Link to="/mapa"
                                  className="text-2xl text-gray-800 mb-3 font-bold block hover:text-green-600 transition-colors">Encontra</Link>
                            <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                                Localiza rapidamente clínicas veterinárias próximas
                            </p>
                        </div>

                        {/* 02 - Pergunta */}
                        <div
                            className="group relative bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 hover:shadow-xl transition-all border border-gray-100">
                            <div className="absolute top-6 right-6 text-6xl text-green-500 opacity-50 font-bold">02
                            </div>
                            <div
                                className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <i className="fas fa-comments text-white text-2xl"></i>
                            </div>
                            <Link to="/chatvet"
                                  className="text-2xl text-gray-800 mb-3 font-bold block hover:text-blue-600 transition-colors">Pergunta</Link>
                            <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                                Respostas instantâneas às tuas dúvidas veterinárias
                            </p>
                        </div>

                        {/* 03 - Cuida */}
                        <div
                            className="group relative bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 hover:shadow-xl transition-all border border-gray-100">
                            <div className="absolute top-6 right-6 text-6xl text-green-500 opacity-50 font-bold">03
                            </div>
                            <div
                                className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <i className="fas fa-heart text-white text-2xl"></i>
                            </div>
                            <Link to="/conta"
                                  className="text-2xl text-gray-800 mb-3 font-bold block hover:text-pink-600 transition-colors">Cuida</Link>
                            <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                                Registo completo da saúde dos teus animais de estimação
                            </p>
                        </div>

                        {/* 04 - Explora (CORRIGIDO) */}
                        <div
                            className="group relative bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 hover:shadow-xl transition-all border border-gray-100">
                            <div className="absolute top-6 right-6 text-6xl text-green-500 opacity-50 font-bold">04
                            </div>
                            <div
                                className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                                <i className="fas fa-paw text-white text-2xl"></i>
                            </div>
                            <Link to="/animais"
                                  className="text-2xl text-gray-800 mb-3 font-bold block hover:text-orange-600 transition-colors">Explora</Link>
                            <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                                Descobre raças, factos e cuidados de animais
                            </p>
                        </div>
                    </div>
                </div>
            </section>


            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-red-500 to-green-600 text-white">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-4xl mb-6 font-bold">Encontra ajuda veterinária agora</h2>
                    <p className="text-xl mb-10 opacity-90">
                        Precisas de solução urgente? Consulta serviços de emergência e clínicas perto de ti.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/emergencias"
                              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-red-500 rounded-full hover:shadow-2xl transition-all font-semibold">
                            Serviço de Emergência
                        </Link>
                        <Link to="/mapa"
                              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white rounded-full hover:bg-white hover:text-green-500 transition-all font-semibold">
                            Encontra Clínicas
                        </Link>

                    </div>
                </div>
            </section>
        </div>
    );
}

export default Homepage;
