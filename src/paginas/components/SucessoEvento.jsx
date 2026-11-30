import React from 'react';

const SucessoEvento = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Card Sucesso */}
            <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full mx-4 transform animate-in zoom-in-95 duration-300">
                <div className="p-8 text-center">
                    {/* Ícone Check */}
                    <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <h3 className="text-2xl font-bold text-gray-800 mb-3">
                        Evento Criado com Sucesso!
                    </h3>


                    <div className="pt-4">
                        <button
                            onClick={onClose}
                            className="text-green-600 hover:text-green-700 font-semibold hover:underline transition-all duration-200 text-sm tracking-wide"
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SucessoEvento;
