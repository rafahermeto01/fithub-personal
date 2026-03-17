
-- Anamnesis templates (trainer defines questions)
CREATE TABLE public.anamnesis_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Anamnese Padrão',
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.anamnesis_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trainers manage own templates" ON public.anamnesis_templates FOR ALL USING (auth.uid() = trainer_id);
CREATE TRIGGER update_anamnesis_templates_updated_at BEFORE UPDATE ON public.anamnesis_templates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Anamnesis responses (sent to student, student fills)
CREATE TABLE public.anamnesis_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  template_id UUID NOT NULL REFERENCES public.anamnesis_templates(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.anamnesis_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trainers manage responses for their students" ON public.anamnesis_responses FOR ALL USING (auth.uid() = trainer_id);
CREATE POLICY "Students view and update own responses" ON public.anamnesis_responses FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students can update own responses" ON public.anamnesis_responses FOR UPDATE USING (auth.uid() = student_id);
CREATE TRIGGER update_anamnesis_responses_updated_at BEFORE UPDATE ON public.anamnesis_responses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Physical assessments
CREATE TABLE public.physical_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,2),
  height_cm NUMERIC(5,1),
  body_fat_pct NUMERIC(4,1),
  arm_cm NUMERIC(4,1),
  chest_cm NUMERIC(5,1),
  waist_cm NUMERIC(5,1),
  hip_cm NUMERIC(5,1),
  thigh_cm NUMERIC(4,1),
  calf_cm NUMERIC(4,1),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.physical_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trainers manage assessments" ON public.physical_assessments FOR ALL USING (auth.uid() = trainer_id);
CREATE POLICY "Students view own assessments" ON public.physical_assessments FOR SELECT USING (auth.uid() = student_id);
CREATE TRIGGER update_physical_assessments_updated_at BEFORE UPDATE ON public.physical_assessments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Progress photos
CREATE TABLE public.progress_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID NOT NULL REFERENCES public.physical_assessments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  photo_type TEXT NOT NULL CHECK (photo_type IN ('front', 'side', 'back')),
  storage_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.progress_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trainers manage photos" ON public.progress_photos FOR ALL USING (auth.uid() = trainer_id);
CREATE POLICY "Students view own photos" ON public.progress_photos FOR SELECT USING (auth.uid() = student_id);

-- Storage bucket for progress photos
INSERT INTO storage.buckets (id, name, public) VALUES ('progress-photos', 'progress-photos', true);

CREATE POLICY "Trainers can upload progress photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'progress-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view progress photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'progress-photos');

CREATE POLICY "Trainers can delete progress photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'progress-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Indexes
CREATE INDEX idx_anamnesis_responses_student ON public.anamnesis_responses(student_id);
CREATE INDEX idx_physical_assessments_student ON public.physical_assessments(student_id);
CREATE INDEX idx_progress_photos_assessment ON public.progress_photos(assessment_id);
