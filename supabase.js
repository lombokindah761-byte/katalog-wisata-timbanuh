import {SUPABASE_URL,SUPABASE_KEY,isConfigured} from './config.js';
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
export const supabase = isConfigured ? createClient(SUPABASE_URL,SUPABASE_KEY) : null;
export function setupMessage(){return 'Supabase belum dikonfigurasi. Ikuti README.md untuk setup.'}
