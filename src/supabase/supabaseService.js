
import { createClient } from "@supabase/supabase-js";
import { auth } from "../firebase/Firebaseconfig.js";

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey =
    process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY ||
    process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        "Configuração Supabase incompleta. Define REACT_APP_SUPABASE_URL e " +
        "REACT_APP_SUPABASE_PUBLISHABLE_KEY (ou REACT_APP_SUPABASE_ANON_KEY) no .env."
    );
}

export const supabase = createClient(
    supabaseUrl,
    supabaseKey,
    {
        accessToken: async () => {
            const user = auth.currentUser;

            if (!user) {
                return null;
            }

            return await user.getIdToken();
        }
    }
);
