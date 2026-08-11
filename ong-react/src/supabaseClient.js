import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ppdcmqsrmnphkxnumfau.supabase.co'
const supabaseKey = 'sb_publishable_CcqutO8a-jzwbrP3W7H6QA_Ezw9BOcV'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: sessionStorage,
    autoRefreshToken: true,
    persistSession: true
  }
})