import React, { useState, useMemo } from "react";
import AnimalFotoForm from "./componentsV3/AnimalFotoForm";
import { getAssetUrl } from "../../../supabase/storage";

function AnimalCard({ user, animal, onApagar }) {
    const [animalState, setAnimalState] = useState(animal);

    const {
        nome,
        idade,
        especie,
        raca,
        peso,
        observacoes,
        dataRegisto,
        fotoURL,
    } = animalState;

    const imageUrl = useMemo(() => {
        if (fotoURL) return fotoURL;

        const defaults = ["app/default_Animal1.png", "app/default_Animal2.png"];
        const random = Math.floor(Math.random() * 2);
        return getAssetUrl(defaults[random]);
    }, [fotoURL]);

    let dataFormatada = "";
    if (dataRegisto?.seconds) {
        dataFormatada = new Date(
            dataRegisto.seconds * 1000
        ).toLocaleDateString();
    }

    return (
        // Card com largura e altura controladas
        <div className="flex-none w-[300px]">
            <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition border border-gray-200">
                {/* IMAGEM COM ALTURA FIXA */}
                <div className="w-full h-40 relative">
                    <img
                        src={imageUrl}
                        alt={nome}
                        className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>

                    <div className="absolute bottom-3 right-3 z-10">
                        <AnimalFotoForm
                            user={user}
                            animal={animalState}
                            onFotoAtualizada={(novaUrl) =>
                                setAnimalState((prev) => ({ ...prev, fotoURL: novaUrl }))
                            }
                        />
                    </div>
                </div>

                {/* CONTEÚDO FLEX-1 PARA OCUPAR O RESTO */}
                <div className="flex-1 flex flex-col px-5 pb-5 pt-4">
                    {/* Nome */}
                    <h2 className="text-xl font-bold text-green-600 mb-3">
                        {nome}
                    </h2>

                    {/* Ficha médica como “body” que cresce */}
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-3 flex-1">
                        <h3 className="text-sm font-semibold text-gray-800 mb-2 uppercase tracking-wide">
                            Ficha Médica
                        </h3>

                        <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex justify-between border-b pb-1">
                                <span className="font-medium">Idade</span>
                                <span>{idade ? `${idade} anos` : "--"}</span>
                            </div>

                            <div className="flex justify-between border-b pb-1">
                                <span className="font-medium">Espécie</span>
                                <span>{especie || "--"}</span>
                            </div>

                            <div className="flex justify-between border-b pb-1">
                                <span className="font-medium">Raça</span>
                                <span>{raca || "--"}</span>
                            </div>

                            <div className="flex justify-between border-b pb-1">
                                <span className="font-medium">Peso</span>
                                <span>{peso ? `${peso} kg` : "--"}</span>
                            </div>

                            <div className="flex justify-between border-b pb-1">
                                <span className="font-medium">Registado em</span>
                                <span>{dataFormatada || "--"}</span>
                            </div>

                            {observacoes && (
                                <div className="pt-2">
                                    <span className="font-medium block">Observações</span>
                                    <span className="text-gray-600 block">
                    {observacoes}
                  </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Botões colados ao fundo com mt-auto */}
                    <div className="flex flex-col gap-2 mt-auto">
                        <button className="w-full py-2.5 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition font-semibold text-sm">
                            Criar evento
                        </button>
                        <button
                            onClick={onApagar}
                            className="
                w-full
                py-2.5
                bg-white
                text-green-600
                border-2 border-green-600
                rounded-xl
                shadow
                transition
                font-semibold
                text-sm
                hover:bg-red-700
                hover:text-white
                hover:border-red-700
              "
                        >
                            Apagar animal
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AnimalCard;
