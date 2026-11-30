import React from "react";

function Footer() {
    return (
        <footer className="bg-gray-800 text-white">
            <div className="border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"></div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
                                <span className="text-2xl">🐾</span>
                            </div>
                            <div>
                                <span className="block tracking-tight font-semibold">VETINFO</span>
                                <span className="block text-xs text-gray-400">Portugal</span>
                            </div>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed mb-4">
                            Plataforma para apoio, localização e informação veterinária em todo o país.
                        </p>
                        <div className="flex gap-3">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noreferrer"
                                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-500 transition-all"
                            >
                                <i className="fab fa-facebook-f"></i>
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer"
                                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-500 transition-all"
                            >
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noreferrer"
                                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-500 transition-all"
                            >
                                <i className="fab fa-linkedin-in"></i>
                            </a>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Serviços disponíveis:</h4>
                        <ul className="space-y-3">
                            <li className="text-gray-400 text-sm">Mapa para localizar clínicas</li>
                            <li className="text-gray-400 text-sm">Serviços de Emergências</li>
                            <li className="text-gray-400 text-sm">Fale com o nosso ChatVET</li>
                            <li className="text-gray-400 text-sm">Guarde info sobre os seus animais</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Contacte-nos</h4>
                        <div className="space-y-4">
                            <a
                                href="mailto:info@vetinfo.pt"
                                className="flex items-center gap-2 text-gray-400 hover:text-green-500 transition-colors text-sm"
                            >
                                <i className="fas fa-envelope"></i>
                                <span>info@vetinfo.pt</span>
                            </a>
                            <a
                                href="tel:+351210000000"
                                className="flex items-center gap-2 text-gray-400 hover:text-green-500 transition-colors text-sm"
                            >
                                <i className="fas fa-phone"></i>
                                <span>+351 000 000 000</span>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-700">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-gray-400 text-sm text-center">
                            © 2025 VETINFO Portugal.
                        </p>
                        <div className="flex gap-6">
                            <a
                                href="/privacy"
                                className="text-gray-400 hover:text-green-500 transition-colors text-sm"
                            >
                                Privacy Policy
                            </a>
                            <a
                                href="/terms"
                                className="text-gray-400 hover:text-green-500 transition-colors text-sm"
                            >
                                Terms of Service
                            </a>
                            <a
                                href="/cookies"
                                className="text-gray-400 hover:text-green-500 transition-colors text-sm"
                            >
                                Cookie Policy
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
