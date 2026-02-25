-- Run this in your Supabase SQL Editor to align the Auth System with the existing schema

-- 1. Ensure the existing profiles table has the required columns
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student';

-- 2. Create or replace the function to handle new user signups
-- Note: Using xp_points to match the existing schema
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, xp_points, level)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    'student', -- Default role
    0,         -- Default XP Points
    1          -- Default Level
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Ensure the trigger is set up correctly
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable RLS on profiles if not already enabled
-- ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles if they don't exist
-- DO $$ 
-- BEGIN
--     IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public profiles are viewable by everyone.') THEN
--         CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
--     END IF;
--     IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own profile.') THEN
--         CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);
--     END IF;
-- END $$;
