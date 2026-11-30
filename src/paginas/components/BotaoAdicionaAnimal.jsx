import React from "react";
import { useNavigate } from "react-router-dom";

function BotaoAdicionaAnimal() {
    const navigate = useNavigate();

    return (
        <button
            className="bg-green-500 text-white px-6 py-3 rounded-full hover:bg-green-600 transition-colors"
            onClick={() => navigate("/registoanimal")}
        >
            Adicionar Animal
        </button>
    );
}
export default BotaoAdicionaAnimal;
