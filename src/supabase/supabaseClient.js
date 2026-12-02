import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://rygqelgzkmtjvtccafvq.supabase.co";
const supabaseKey = "sb_publishable_n7s_0pDfFr4ye42PNz3J2w_I7FSvnkX";
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
