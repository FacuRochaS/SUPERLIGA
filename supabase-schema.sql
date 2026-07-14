-- ============================================================
-- Esquema de Base de Datos — Superliga Pokémon (Supabase/PostgreSQL)
-- ============================================================

-- 1. TABLA profiles (vinculada a auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  nickname TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABLA app_state (control del administrador)
CREATE TABLE app_state (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  current_phase TEXT NOT NULL DEFAULT 'Inscripción',
  market_open BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar fila inicial
INSERT INTO app_state (current_phase, market_open) VALUES ('Inscripción', false);


-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;

-- profiles: SELECT — cualquier usuario autenticado puede ver el roster
CREATE POLICY "profiles_select_authenticated"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- profiles: INSERT — el usuario solo puede insertar su propio perfil
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- profiles: UPDATE — el usuario solo puede modificar su propio perfil
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- app_state: SELECT — cualquier usuario autenticado puede leer
CREATE POLICY "app_state_select_authenticated"
  ON app_state FOR SELECT
  TO authenticated
  USING (true);

-- NOTA: app_state solo se modifica desde el panel de Supabase (service_role)
-- No se crean políticas de INSERT/UPDATE para usuarios anónimos/authenticated.


-- ============================================================
-- ÍNDICES (opcionales, para rendimiento)
-- ============================================================
CREATE INDEX idx_profiles_nickname ON profiles (nickname);
