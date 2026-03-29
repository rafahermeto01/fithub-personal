-- RODAR NO SUPABASE SQL EDITOR
-- Arquivo: ADMIN_SQL.sql
-- Gerado para o projeto FitHub Personal
-- Execute cada bloco em ordem no Supabase SQL Editor

-- ============================================================
-- 1. ADICIONAR COLUNA blocked NA TABELA profiles (se não existir)
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS blocked BOOLEAN DEFAULT false NOT NULL;

-- ============================================================
-- 2. ADICIONAR SUPORTE AO ROLE 'admin' NA TABELA profiles
-- ============================================================
-- Remove constraint antiga (se existir) e recria com admin incluso
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('trainer', 'student', 'admin'));

-- ============================================================
-- 3. DEFINIR O USUÁRIO ADMIN PELO EMAIL
-- ============================================================
-- Substitua o email abaixo pelo email do administrador, se necessário
UPDATE public.profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'rafahermeto@hotmail.com'
  LIMIT 1
);

-- ============================================================
-- 4. RLS — ADMIN PODE LER TODOS OS PERFIS (SELECT)
-- ============================================================
DROP POLICY IF EXISTS "admin_read_all_profiles" ON public.profiles;
CREATE POLICY "admin_read_all_profiles"
  ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================
-- 5. RLS — ADMIN PODE ATUALIZAR O CAMPO blocked (UPDATE)
-- ============================================================
DROP POLICY IF EXISTS "admin_update_blocked" ON public.profiles;
CREATE POLICY "admin_update_blocked"
  ON public.profiles
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles admin_profile
      WHERE admin_profile.id = auth.uid() AND admin_profile.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles admin_profile
      WHERE admin_profile.id = auth.uid() AND admin_profile.role = 'admin'
    )
  );

-- ============================================================
-- 6. RLS — ADMIN PODE LER TODAS AS OUTRAS TABELAS RELEVANTES
-- ============================================================

-- exercise_library
DROP POLICY IF EXISTS "admin_read_exercise_library" ON public.exercise_library;
CREATE POLICY "admin_read_exercise_library"
  ON public.exercise_library
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- workouts
DROP POLICY IF EXISTS "admin_read_workouts" ON public.workouts;
CREATE POLICY "admin_read_workouts"
  ON public.workouts
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- 7. FUNÇÃO RPC admin_get_users() — RETORNA USUÁRIOS COM EMAIL
--    (SECURITY DEFINER para acessar auth.users)
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_get_users()
RETURNS TABLE (
  id           UUID,
  full_name    TEXT,
  role         TEXT,
  created_at   TIMESTAMP WITH TIME ZONE,
  updated_at   TIMESTAMP WITH TIME ZONE,
  blocked      BOOLEAN,
  email        TEXT,
  trainer_id   UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar que o chamador é admin
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem executar esta função.';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    p.role,
    p.created_at,
    p.updated_at,
    p.blocked,
    au.email::TEXT,
    p.trainer_id
  FROM public.profiles p
  LEFT JOIN auth.users au ON p.id = au.id;
END;
$$;

-- ============================================================
-- VERIFICAÇÃO (opcional — rode para confirmar)
-- ============================================================
-- SELECT column_name, data_type FROM information_schema.columns
--   WHERE table_name = 'profiles' AND column_name = 'blocked';
--
-- SELECT rolname FROM pg_roles WHERE rolname = 'admin';
--
-- SELECT * FROM public.profiles WHERE role = 'admin';
