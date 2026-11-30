
import React from "react";
import { useNavigate } from "react-router-dom";

function CriarEvento() {
    const navigate = useNavigate();

    return (
        <button
            className="bg-blue-500 text-white px-6 py-3 rounded-full hover:bg-blue-600 transition-colors"
            onClick={() => navigate("/registo-evento")}
        >
            Criar Evento
        </button>
    );
}

export default CriarEvento;
