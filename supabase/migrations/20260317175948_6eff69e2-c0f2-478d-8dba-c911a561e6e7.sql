
-- Routines table (e.g., Rotina A, B, C per student)
CREATE TABLE public.routines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trainers manage their routines" ON public.routines
  FOR ALL USING (auth.uid() = trainer_id);

CREATE POLICY "Students view their routines" ON public.routines
  FOR SELECT USING (auth.uid() = student_id);

CREATE TRIGGER update_routines_updated_at
  BEFORE UPDATE ON public.routines
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Workouts table (e.g., Treino 1 - Peito/Tríceps inside a routine)
CREATE TABLE public.workouts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  routine_id UUID NOT NULL REFERENCES public.routines(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trainers manage their workouts" ON public.workouts
  FOR ALL USING (auth.uid() = trainer_id);

CREATE POLICY "Students view their workouts" ON public.workouts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.routines r
      WHERE r.id = routine_id AND r.student_id = auth.uid()
    )
  );

CREATE TRIGGER update_workouts_updated_at
  BEFORE UPDATE ON public.workouts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Exercises table
CREATE TABLE public.exercises (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sets INTEGER NOT NULL DEFAULT 3,
  reps TEXT NOT NULL DEFAULT '12',
  load_kg NUMERIC(6,2),
  rest_seconds INTEGER NOT NULL DEFAULT 60,
  notes TEXT,
  video_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trainers manage their exercises" ON public.exercises
  FOR ALL USING (auth.uid() = trainer_id);

CREATE POLICY "Students view their exercises" ON public.exercises
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.workouts w
      JOIN public.routines r ON r.id = w.routine_id
      WHERE w.id = workout_id AND r.student_id = auth.uid()
    )
  );

CREATE TRIGGER update_exercises_updated_at
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Exercise logs (student tracking per set)
CREATE TABLE public.exercise_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  load_kg NUMERIC(6,2),
  reps_done INTEGER,
  completed BOOLEAN NOT NULL DEFAULT false,
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage their logs" ON public.exercise_logs
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Trainers view their students logs" ON public.exercise_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.exercises e
      WHERE e.id = exercise_id AND e.trainer_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX idx_routines_trainer ON public.routines(trainer_id);
CREATE INDEX idx_routines_student ON public.routines(student_id);
CREATE INDEX idx_workouts_routine ON public.workouts(routine_id);
CREATE INDEX idx_exercises_workout ON public.exercises(workout_id);
CREATE INDEX idx_exercise_logs_exercise ON public.exercise_logs(exercise_id);
CREATE INDEX idx_exercise_logs_student ON public.exercise_logs(student_id);
