-- Create enum types for survey options
CREATE TYPE sleep_schedule AS ENUM ('early_bird', 'night_owl', 'flexible');
CREATE TYPE cleanliness_level AS ENUM ('very_tidy', 'moderately_tidy', 'relaxed');
CREATE TYPE study_preference AS ENUM ('in_room', 'library', 'common_areas', 'mixed');
CREATE TYPE social_preference AS ENUM ('very_quiet', 'moderate', 'social', 'very_social');
CREATE TYPE substance_preference AS ENUM ('no_smoking_drinking', 'occasional', 'regular', 'prefer_not_say');
CREATE TYPE room_change_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'rejected');

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  student_id TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  year_of_study INTEGER NOT NULL,
  phone TEXT,
  bio TEXT,
  photo_url TEXT,
  is_warden BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compatibility survey responses
CREATE TABLE IF NOT EXISTS public.survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  sleep_schedule sleep_schedule NOT NULL,
  cleanliness cleanliness_level NOT NULL,
  study_habits study_preference NOT NULL,
  social_preference social_preference NOT NULL,
  substances substance_preference NOT NULL,
  hobbies TEXT[] DEFAULT '{}',
  additional_notes TEXT,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Roommate requests
CREATE TABLE IF NOT EXISTS public.roommate_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  status request_status DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(sender_id, receiver_id)
);

-- Room allocations
CREATE TABLE IF NOT EXISTS public.room_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL UNIQUE,
  hostel_block TEXT NOT NULL,
  room_number TEXT NOT NULL,
  allocated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  allocation_year INTEGER NOT NULL,
  semester TEXT NOT NULL
);

-- Room change requests
CREATE TABLE IF NOT EXISTS public.room_change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL,
  current_allocation_id UUID,
  reason TEXT NOT NULL,
  status room_change_status DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roommate_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_change_requests ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Survey policies
CREATE POLICY "Users can view all surveys" ON public.survey_responses FOR SELECT USING (true);
CREATE POLICY "Users can insert own survey" ON public.survey_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own survey" ON public.survey_responses FOR UPDATE USING (auth.uid() = user_id);

-- Roommate request policies
CREATE POLICY "Users can view requests they're involved in" ON public.roommate_requests 
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send requests" ON public.roommate_requests 
  FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update requests they received" ON public.roommate_requests 
  FOR UPDATE USING (auth.uid() = receiver_id);

-- Room allocation policies
CREATE POLICY "Users can view all allocations" ON public.room_allocations FOR SELECT USING (true);
CREATE POLICY "Wardens can manage allocations" ON public.room_allocations 
  FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND is_warden = true));

-- Room change request policies
CREATE POLICY "Users can view own change requests" ON public.room_change_requests 
  FOR SELECT USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND is_warden = true));
CREATE POLICY "Users can create own change requests" ON public.room_change_requests 
  FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Wardens can update change requests" ON public.room_change_requests 
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND is_warden = true));

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profiles
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();