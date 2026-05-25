import { createClient } from '@supabase/supabase-js';

// This client bypasses RLS and should ONLY be used in Server Components or Server Actions
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
