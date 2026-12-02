
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const userUid = process.argv[2];

if (!serviceAccountPath) {
    throw new Error("Não foi definida a localização das credenciais Firebase.");
}

if (!userUid) {
    throw new Error("Não foi indicado o UID do utilizador.");
}

async function addSupabaseRole() {
    let app;

    try {
        const serviceAccount = require(serviceAccountPath);

        app = initializeApp({
            credential: cert(serviceAccount)
        });

        const auth = getAuth(app);

        // Consultar o utilizador existente
        const user = await auth.getUser(userUid);

        // Preservar as permissões já existentes
        const existingClaims = user.customClaims || {};

        // Acrescentar a permissão necessária ao Supabase
        await auth.setCustomUserClaims(userUid, {
            ...existingClaims,
            role: "authenticated"
        });

        // Confirmar a alteração
        const updatedUser = await auth.getUser(userUid);

        console.log("Configuração concluída com sucesso!");
        console.log("Role:", updatedUser.customClaims.role);

    } catch (error) {
        console.error("Erro ao atualizar o utilizador:", error.message);
        process.exitCode = 1;

    } finally {
        if (app) {
            await app.delete();
        }
    }
}

addSupabaseRole();
