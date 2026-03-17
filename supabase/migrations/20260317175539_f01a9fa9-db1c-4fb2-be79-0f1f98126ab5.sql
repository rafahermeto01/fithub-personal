
-- Add status to profiles
ALTER TABLE public.profiles ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'));
ALTER TABLE public.profiles ADD COLUMN last_workout_at TIMESTAMP WITH TIME ZONE;

-- Create workout_sessions table for tracking
CREATE TABLE public.workout_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;

-- Trainers see sessions of their students
CREATE POLICY "Trainers can view their students sessions"
ON public.workout_sessions FOR SELECT
USING (auth.uid() = trainer_id);

-- Students see their own sessions
CREATE POLICY "Students can view own sessions"
ON public.workout_sessions FOR SELECT
USING (auth.uid() = student_id);

-- Trainers can insert sessions for their students
CREATE POLICY "Trainers can insert sessions"
ON public.workout_sessions FOR INSERT
WITH CHECK (auth.uid() = trainer_id);

-- Function to generate unique 6-char invite code
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    new_code := upper(substr(md5(random()::text), 1, 6));
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE invite_code = new_code) INTO code_exists;
    EXIT WHEN NOT code_exists;
  END LOOP;
  RETURN new_code;
END;
$$;
