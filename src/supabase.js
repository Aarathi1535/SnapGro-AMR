import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fscaferpclhusquxkbso.supabase.co'
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzY2FmZXJwY2xodXNxdXhrYnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI4MTc3NDcsImV4cCI6MjA1ODM5Mzc0N30.5DUrME2WxVxts2GWfk7bxTPjyQ7CJShVGoKLDwPodvo"
export const supabase = createClient(supabaseUrl, supabaseKey)

console.log("SUPABASE KEY:", import.meta.env.VITE_SUPABASE_KEY);