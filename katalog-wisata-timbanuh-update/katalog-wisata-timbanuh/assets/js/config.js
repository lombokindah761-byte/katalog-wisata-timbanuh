// Isi menggunakan Project URL dan anon/publishable key Supabase Anda.
export const SUPABASE_URL = 'https://ruutnsxyreqshqsuobcv.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_n6d4WQzY-E4q6mZPLS_1Lg_cy8c5WQW';
export const STORAGE_BUCKET = 'destination-images';
export const isConfigured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR_') && !SUPABASE_KEY.includes('YOUR_');