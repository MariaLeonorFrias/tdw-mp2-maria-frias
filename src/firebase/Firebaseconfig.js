// Firebaseconfig.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from 'firebase/firestore'
import { getStorage } from "firebase/storage";


const firebaseConfig = {
    apiKey: "AIzaSyC5gN2z7MoQXiNOv9Ykg-LMx7JbiwJAjLg",
    authDomain: "portefoliohub.firebaseapp.com",
    projectId: "portefoliohub",
    storageBucket: "portefoliohub.firebasestorage.app",
    messagingSenderId: "829928496308",
    appId: "1:829928496308:web:2bc659db2928ce52d10be1",
    measurementId: "G-4GL362N4KY"
};

const app = initializeApp(firebaseConfig);


// Exporte para uso em outros arquivos
export const auth = getAuth(app);
export const db = getFirestore(app)
export const storage = getStorage(app);
