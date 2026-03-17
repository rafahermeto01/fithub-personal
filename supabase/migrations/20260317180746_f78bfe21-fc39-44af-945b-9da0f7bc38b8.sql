
-- Add workout tracking fields to workout_sessions
ALTER TABLE public.workout_sessions
  ADD COLUMN workout_id UUID REFERENCES public.workouts(id) ON DELETE SET NULL,
  ADD COLUMN started_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN finished_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN duration_seconds INTEGER,
  ADD COLUMN difficulty_rating INTEGER CHECK (difficulty_rating BETWEEN 1 AND 5),
  ADD COLUMN feedback_text TEXT;

-- Allow students to insert their own sessions
CREATE POLICY "Students can insert own sessions"
ON public.workout_sessions FOR INSERT
WITH CHECK (auth.uid() = student_id);

-- Allow students to update their own sessions
CREATE POLICY "Students can update own sessions"
ON public.workout_sessions FOR UPDATE
USING (auth.uid() = student_id);
