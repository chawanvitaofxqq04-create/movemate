import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://inkrbvigqzdvtfsebtfk.supabase.co',
  'sb_publishable_CAH1PWU21gTLslFKoh7XRw_kPdYUzqL'
);

async function check() {
  const { data: profiles } = await supabase.from('profiles').select('id, full_name');
  const { data: bookings } = await supabase.from('bookings').select('id, customer_id');

  console.log('--- Profiles ---');
  console.log(profiles);
  
  console.log('--- Bookings ---');
  console.log(bookings);
}

check();
