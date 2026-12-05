// GitHub Actions: VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ortam değişkenlerini kullanır.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

window.SUPABASE_URL = supabaseUrl;
window.SUPABASE_ANON_KEY = supabaseAnonKey;
window.WHATSAPP_PHONE = "905537644585";

if (window.supabase && supabaseUrl && supabaseAnonKey) {
    window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseAnonKey);
}
