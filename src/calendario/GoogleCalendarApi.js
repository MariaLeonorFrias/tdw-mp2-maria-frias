/* global google */

import { loadGapi } from "./loadGapi";

const CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;

const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"];

const SCOPES = "https://www.googleapis.com/auth/calendar.events.readonly";

let accessToken = null;

// 1. Inicializar Google API
export async function initGoogleApi() {
  await loadGapi();

  await window.gapi.client.init({
    apiKey: API_KEY,
    discoveryDocs: DISCOVERY_DOCS,
  });

  await window.gapi.client.load("calendar", "v3");

  console.log("Google Calendar pronto!");
}

console.log("Google Calendar Client ID:", CLIENT_ID);git status


// 2. Autenticação Google
export async function signInCalendar() {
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

        window.gapi.client.setToken({
          access_token: accessToken,
        });

        console.log("Google Calendar ligado!");
        resolve();
      },
    });

    tokenClient.requestAccessToken();
  });
}

// 3. Consultar eventos
export async function getGoogleEvents(timeMin, timeMax) {
  if (!accessToken) {
    throw new Error("É necessário ligar primeiro o Google Calendar.");
  }

  const response = await window.gapi.client.calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 100,
  });

  return response.result.items || [];
}
