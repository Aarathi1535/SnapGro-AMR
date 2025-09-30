import 'react-native-url-polyfill/auto';
import {createClient} from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fscaferpclhusquxkbso.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzY2FmZXJwY2xodXNxdXhrYnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI4MTc3NDcsImV4cCI6MjA1ODM5Mzc0N30.5DUrME2WxVxts2GWfk7bxTPjyQ7CJShVGoKLDwPodvo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);