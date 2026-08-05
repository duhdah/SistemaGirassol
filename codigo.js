require('dotenv').config()

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.SUPABASEURL
const supabaseKey = import.meta.env.SUPABASEKEY
export const supabase = createClient(supabaseUrl, supabaseKey)

const { data, error } = await supabase.auth.signInWithPassword({
  email: import.meta.env.DM,
  password: import.meta.env.PASS,
})
if (error) {
  console.error('Erro no login:', error)
} else {
  console.log('Usuario logado:', data)
}

const { data: familias, error: errorFamilias } = await supabase
  .from('familia')
  .select('*')
  