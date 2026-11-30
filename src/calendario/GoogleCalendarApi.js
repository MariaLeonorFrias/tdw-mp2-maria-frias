/* global google */

import { loadGapi } from "./loadGapi";

const CLIENT_ID = "249337233924-8ukjr2h1or1f2v5hmov25dpo55vcpuok.apps.googleusercontent.com";
const API_KEY = "AIzaSyBk6GVB6E2u5voBCl1B-arVXNt0WMVtQUg";

const DISCOVERY_DOCS = [
    "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"
];

const SCOPES = "https://www.googleapis.com/auth/calendar.events";

let accessToken = null;

// ------------------------------------------------------
// 1) Inicializar gapi + client + calendar
// ------------------------------------------------------
export async function initGoogleApi() {
    console.log("➡ A carregar gapi...");

    await loadGapi();

    console.log("➡ A inicializar gapi client...");

    await window.gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: DISCOVERY_DOCS,
    });

    console.log("➡ A carregar calendar v3...");

    await window.gapi.client.load("calendar", "v3");

    console.log("✔ Google Calendar pronto!");
}

// ------------------------------------------------------
// 2) Login OAuth + guardar token
// ------------------------------------------------------
export async function signInCalendar() {
    console.log("➡ A pedir token OAuth...");

    return new Promise((resolve, reject) => {
        const tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPES,
            callback: (response) => {
                if (response.error) {
                    reject(response);
                    return;
                }

                accessToken = response.access_token;
                window.gapi.client.setToken({ access_token: accessToken });

                console.log("✔ Token OAuth recebido");
                resolve();
            }
        });

        tokenClient.requestAccessToken();
    });
}

// ------------------------------------------------------
// 3) Criar evento no Google Calendar
// ------------------------------------------------------
export async function createGoogleEvent(event) {
    console.log("➡ A criar evento...");

    try {
        const res = await window.gapi.client.calendar.events.insert({
            calendarId: "primary",
            resource: event,
        });

        console.log("✔ Evento criado:", res);
        return res;
    } catch (error) {
        console.error("🔥 ERRO AO CRIAR EVENTO (DETALHES):", error);
        throw error;
    }
}
