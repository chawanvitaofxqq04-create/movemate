-- Phase 1: Supabase Database Schema & RLS Policies for LalaMatch

-- 1. Create Enum Types
CREATE TYPE vehicle_type AS ENUM ('flatbed_truck', 'curtain_side_truck', 'tanker_truck', 'rail_freight', 'bulk_carrier');
CREATE TYPE booking_status AS ENUM ('pending', 'accepted', 'in_transit', 'completed', 'cancelled');
CREATE TYPE user_role AS ENUM ('customer', 'driver');

-- 2. Create Profiles Table (Extended from auth.users)
-- This assumes you are using Supabase Auth
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Bookings Table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    pickup_address TEXT NOT NULL,
    dropoff_address TEXT NOT NULL,
    vehicle_type vehicle_type NOT NULL,
    distance_km NUMERIC NOT NULL CHECK (distance_km > 0),
    price NUMERIC NOT NULL CHECK (price >= 0),
    status booking_status DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Set updated_at trigger for profiles
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_bookings_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 4. Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Profiles
-- Users can view their own profile.
CREATE POLICY "Users can view own profile" 
ON profiles FOR SELECT 
USING (auth.uid() = id);

-- Drivers might need to see customer profiles for their accepted bookings
-- Customers might need to see driver profiles for their accepted bookings
CREATE POLICY "Users can view profiles of their booking counterparts"
ON profiles FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM bookings
        WHERE (bookings.customer_id = auth.uid() AND bookings.driver_id = profiles.id)
           OR (bookings.driver_id = auth.uid() AND bookings.customer_id = profiles.id)
    )
);

-- Users can update their own profile.
CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

-- Insert policy for profiles (often handled via trigger on auth.users creation, but allowing manual insert here)
CREATE POLICY "Users can insert own profile" 
ON profiles FOR INSERT 
WITH CHECK (auth.uid() = id);


-- 6. RLS Policies for Bookings
-- Customers can insert bookings if customer_id matches their own id
CREATE POLICY "Customers can insert bookings"
ON bookings FOR INSERT
WITH CHECK (auth.uid() = customer_id);

-- Customers can view their own bookings
CREATE POLICY "Customers can view own bookings"
ON bookings FOR SELECT
USING (auth.uid() = customer_id);

-- Drivers can view ALL pending bookings (Live Job Board)
CREATE POLICY "Drivers can view pending bookings"
ON bookings FOR SELECT
USING (status = 'pending');

-- Drivers can view their own accepted/in-progress bookings
CREATE POLICY "Drivers can view own accepted bookings"
ON bookings FOR SELECT
USING (auth.uid() = driver_id);

-- Customers can update their own bookings ONLY if status is still 'pending'
CREATE POLICY "Customers can update own pending bookings"
ON bookings FOR UPDATE
USING (auth.uid() = customer_id AND status = 'pending')
WITH CHECK (auth.uid() = customer_id AND status = 'pending');

-- Drivers can accept pending bookings (Update status to 'accepted' and set driver_id)
CREATE POLICY "Drivers can accept pending bookings"
ON bookings FOR UPDATE
USING (status = 'pending')
WITH CHECK (
    status = 'accepted' AND 
    driver_id = auth.uid()
);

-- Drivers can update status of their own bookings (in_transit, completed)
CREATE POLICY "Drivers can update own booking status"
ON bookings FOR UPDATE
USING (auth.uid() = driver_id)
WITH CHECK (auth.uid() = driver_id);
