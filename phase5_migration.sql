-- Run this script in the Supabase SQL Editor to add the extra_services column

ALTER TABLE public.bookings 
ADD COLUMN IF NOT EXISTS extra_services JSONB DEFAULT '[]'::jsonb;
