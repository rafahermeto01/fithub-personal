// Shared types for workout system
export interface Routine {
  id: string;
  trainer_id: string;
  student_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Workout {
  id: string;
  routine_id: string;
  trainer_id: string;
  name: string;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  workout_id: string;
  trainer_id: string;
  name: string;
  sets: number;
  reps: string;
  load_kg: number | null;
  rest_seconds: number;
  notes: string | null;
  video_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ExerciseLog {
  id: string;
  exercise_id: string;
  student_id: string;
  set_number: number;
  load_kg: number | null;
  reps_done: number | null;
  completed: boolean;
  logged_at: string;
  created_at: string;
}
