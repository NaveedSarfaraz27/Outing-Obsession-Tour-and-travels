-- =====================================================================
-- OUTING OBSESSION TOUR AND TRAVELS — SUPABASE SCHEMA MIGRATION SCRIPT
-- =====================================================================
-- This script provisions the Postgres databases, links foreign relationships, 
-- and configures row-level security (RLS) rules on Supabase.

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. PACKAGES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Family', 'Adventure', 'Honeymoon', 'Pilgrimage')),
    duration VARCHAR(100) NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    highlight TEXT,
    overview TEXT,
    best_time VARCHAR(255) DEFAULT 'April to October',
    pickup_point VARCHAR(255) DEFAULT 'Srinagar International Airport (SXR)',
    group_size VARCHAR(100) DEFAULT '2-8 Pax',
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 2. ITINERARY DAYS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.itinerary_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL CHECK (day_number > 0),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_day_per_package UNIQUE (package_id, day_number)
);

-- ==========================================
-- 3. INCLUSIONS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.inclusions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 4. EXCLUSIONS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.exclusions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 5. BOOKINGS / ENQUIRIES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_id UUID REFERENCES public.packages(id) ON DELETE SET NULL,
    package_title VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    adults INTEGER NOT NULL CHECK (adults > 0),
    children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
    pickup_location VARCHAR(255) NOT NULL,
    budget_range VARCHAR(100) NOT NULL,
    notes TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'enquiry' CHECK (status IN ('enquiry', 'pending_payment', 'confirmed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 6. ADMIN ACCOUNT SETTINGS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.admin_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert starting admin credentials if table empty (Default password: admin_password_123)
-- (bcrypt hash representation of admin_password_123 matches: $2b$10$Ua60yW9zMvGsk7J.qV2M9.hZpB3K8bO61Yor7SlyH5jMst7N0q6M2)
INSERT INTO public.admin_settings (email, password_hash)
VALUES ('admin@outingobsession.com', '$2b$10$Ua60yW9zMvGsk7J.qV2M9.hZpB3K8bO61Yor7SlyH5jMst7N0q6M2')
ON CONFLICT (email) DO NOTHING;


-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Turn on RLS for safety control
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inclusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exclusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- 1. PACKAGES POLICIES
CREATE POLICY "Allow public select packages" ON public.packages
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow admin edit packages" ON public.packages
    FOR ALL TO authenticated USING (true);

-- 2. ITINERARY DAYS POLICIES
CREATE POLICY "Allow public select itinerary_days" ON public.itinerary_days
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow admin edit itinerary_days" ON public.itinerary_days
    FOR ALL TO authenticated USING (true);

-- 3. INCLUSIONS POLICIES
CREATE POLICY "Allow public select inclusions" ON public.inclusions
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow admin edit inclusions" ON public.inclusions
    FOR ALL TO authenticated USING (true);

-- 4. EXCLUSIONS POLICIES
CREATE POLICY "Allow public select exclusions" ON public.exclusions
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow admin edit exclusions" ON public.exclusions
    FOR ALL TO authenticated USING (true);

-- 5. BOOKINGS ENQUIRIES POLICIES
CREATE POLICY "Allow public insert travel bookings" ON public.bookings
    FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow admin select and edit bookings" ON public.bookings
    FOR ALL TO authenticated USING (true);

-- 6. ADMIN SETTINGS POLICIES (Authenticated Admins only)
CREATE POLICY "Allow administrators absolute control" ON public.admin_settings
    FOR ALL TO authenticated USING (true);
