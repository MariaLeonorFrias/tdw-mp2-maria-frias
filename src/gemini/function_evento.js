import { db } from "../firebase/Firebaseconfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { initGoogleApi, signInCalendar, createGoogleEvent } from "../calendario/GoogleCalendarApi";


export async function criarEventoParaUser({
                                              user,
                                              titulo,
                                              animalNome,       // string simples (ex: "Bonnie")
                                              dataInicioISO,    // "2025-12-20T15:00"
                                              dataFimISO,       // "2025-12-20T15:30"
                                              descricao = ""
                                          }) {
    if (!user || !user.uid) {
        throw new Error("Utilizador não autenticado");
    }

    // 1) Guardar em Firestore ( na subcoleção "eventos" do user)
    // Se a subcoleção não existir, o Firestore cria-a automaticamente ao fazer addDoc.
    const eventoRef = await addDoc(
        collection(db, "users", user.uid, "eventos"), // ou "eventosChatVet" se quiseres separar
        {
            titulo,
            animalNome: animalNome || null,
            dataInicio: dataInicioISO,
            dataFim: dataFimISO,
            descricao: descricao || "",
            origem: "chatvet",       // para saberes que veio do ChatVet
            dataCriacao: serverTimestamp()
        }
    );

    // 2) Preparar objeto de evento para o Google Calendar
    const event = {
        summary: animalNome ? `${titulo} - ${animalNome}` : titulo,
        description: animalNome
            ? `Animal: ${animalNome}\nEvento: ${titulo}\n${descricao || "Sem descrição"}`
            : `Evento: ${titulo}\n${descricao || "Sem descrição"}`,
        start: {
            dateTime: `${dataInicioISO}:00`,
            timeZone: "Europe/Lisbon",
        },
        end: {
            dateTime: `${dataFimISO}:00`,
            timeZone: "Europe/Lisbon",
        },
    };

    // 3) Google Calendar
    await initGoogleApi();
    await signInCalendar();
    await createGoogleEvent(event);

    return {
        firestoreId: eventoRef.id,
    };
}
