import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ppdcmqsrmnphkxnumfau.supabase.co'
const supabaseKey = 'sb_publishable_CcqutO8a-jzwbrP3W7H6QA_Ezw9BOcV'
export const supabase = createClient(supabaseUrl, supabaseKey)

const { data, error } = await supabase.auth.signInWithPassword({
  email: 'aongalimentar@gmail.com',
  password: 'Girassol1404',
})
if (error) {
  console.error('Erro no login:', error)
} else {
  console.log('Usuario logado:', data)
}

const { data: familias, error: errorFamilias } = await supabase
  .from('familia')
  .select('*')
  