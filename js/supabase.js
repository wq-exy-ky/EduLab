
const SUPABASE_URL = "https://gjkuggtmaclggmfjnckb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wH3dy-hnZ25UNWn4CeRbFQ_EgCqYory";

const cleanSupabaseUrl = SUPABASE_URL.trim().replace(/\/$/, "");

if (cleanSupabaseUrl.endsWith("/rest/v1")) {
    throw new Error("SUPABASE_URL este incorect: elimină /rest/v1. Folosește doar adresa proiectului, de forma https://....supabase.co");
}
if (!window.supabase) {
    throw new Error("Biblioteca Supabase nu a fost încărcată. Verifică scriptul CDN din HTML.");
}
if (SUPABASE_URL.includes("PASTE_") || SUPABASE_PUBLISHABLE_KEY.includes("PASTE_")) {
    throw new Error("Completează Project URL și Publishable key în js/supabase.js.");
}

const supabaseClient = window.supabase.createClient(
    cleanSupabaseUrl,
    SUPABASE_PUBLISHABLE_KEY.trim()
);
