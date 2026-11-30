import React from "react";
import { Link } from "react-router-dom";
import { getAssetUrl } from "../supabase/storage";


function Navbar({ user, onLogout }) {
    return (
        <header className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div>
                            <img
                                src={getAssetUrl('app/favicon.png')}
                                alt="Logo InfoVET"
                                className="w-8 h-8 object-contain"
                            />
                        </div>
                        <div>
                            <span className="block text-gray-800 tracking-tight font-semibold">
                                InfoVET
                            </span>
                            <span className="block text-xs text-gray-500">
                                Portugal
                            </span>
                        </div>
                    </Link>

                    {/* Navegação principal */}
                    <nav className="hidden md:flex items-center gap-8">
                        <Link
                            to="/emergencias"
                            className="flex items-center gap-2 text-gray-800 hover:text-green-500 transition-all nav-link"
                        >
                            <i className="fas fa-notes-medical w-5 text-red-600"></i>
                            <span className="text-red-600 font-semibold">
                                SOS
                            </span>
                        </Link>

                        <Link
                            to="/mapa"
                            className="flex items-center gap-2 text-gray-800 hover:text-green-500 transition-all nav-link"
                        >
                            <i className="fas fa-map-marker-alt w-5"></i>
                            <span>Mapa</span>
                        </Link>

                        <Link
                            to="/animais"
                            className="flex items-center gap-2 text-gray-800 hover:text-green-500 transition-all nav-link"
                        >
                            <i className="fas fa-paw w-5"></i>
                            <span>Explorar</span>
                        </Link>

                        <Link
                            to="/chatvet"
                            className="flex items-center gap-2 text-gray-800 hover:text-green-500 transition-all nav-link"
                        >
                            <i className="fas fa-comments w-5"></i>
                            <span>ChatVET</span>
                        </Link>

                        {user ? (
                            <>
                                <Link
                                    to="/conta"
                                    className="flex items-center gap-2 text-gray-800 hover:text-green-500 transition-all nav-link cursor-pointer group"
                                >
                                    <i className="fas fa-paw w-5 text-green-500"></i>
                                    <span className="font-semibold text-green-500">
                                        {user.displayName}
                                    </span>
                                </Link>

                                <button
                                    onClick={onLogout}
                                    aria-label="Logout"
                                    className="text-green-500 hover:text-red-600 transition-colors"
                                    title="Logout"
                                >
                                    <i className="fas fa-sign-out-alt w-5"></i>
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full hover:shadow-lg transition-all"
                            >
                                Login/Registo
                            </Link>
                        )}
                    </nav>

                    {/* Botão mobile */}
                    <button className="md:hidden p-2 text-gray-800 hover:text-green-500">
                        <i className="fas fa-bars text-2xl"></i>
                    </button>
                </div>

                {/* Menu mobile */}
                <nav className="hidden md:hidden mt-4 pb-4 space-y-2 border-t border-gray-100 pt-4">
                    {user ? (
                        <Link
                            to="/conta"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all text-gray-800 nav-link-mobile cursor-pointer group"
                        >
                            <i className="fas fa-user w-5 group-hover:text-green-500"></i>
                            <span className="font-semibold text-green-500">{user.displayName}</span>
                        </Link>
                    ) : null}

                    <Link
                        to="/animais"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all text-gray-800 nav-link-mobile"
                    >
                        <i className="fas fa-paw w-5"></i>
                        <span>Explorar</span>
                    </Link>

                    <Link
                        to="/mapa"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all text-gray-800 nav-link-mobile"
                    >
                        <i className="fas fa-map-marker-alt w-5"></i>
                        <span>Mapa</span>
                    </Link>

                    <Link
                        to="/chatvet"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all text-gray-800 nav-link-mobile"
                    >
                        <i className="fas fa-comments w-5"></i>
                        <span>ChatVET</span>
                    </Link>

                    <Link
                        to="/emergencias"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all text-gray-800 nav-link-mobile"
                    >
                        <i className="fas fa-notes-medical w-5 text-red-600"></i>
                        <span className="text-red-600 font-semibold ">SOS</span>
                    </Link>

                    {user ? (
                        <button
                            onClick={onLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                            <i className="fas fa-sign-out-alt w-5"></i>
                            <span>Sair</span>
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full hover:shadow-lg transition-all text-center"
                        >
                            Login/Registo
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
