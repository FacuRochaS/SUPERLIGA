CREATE TABLE IF NOT EXISTS pokemon_pool (
  id BIGSERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  sprite_url TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Elite', 'Titular', 'Soporte', 'Semilla'))
);

CREATE TABLE IF NOT EXISTS inventarios (
  id BIGSERIAL PRIMARY KEY,
  id_usuario UUID REFERENCES profiles(id) ON DELETE CASCADE,
  id_pokemon BIGINT REFERENCES pokemon_pool(id) ON DELETE CASCADE,
  estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'tradeado')),
  UNIQUE(id_usuario, id_pokemon)
);

ALTER TABLE inventarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Inventarios select all" ON inventarios FOR SELECT TO authenticated USING (true);
CREATE POLICY "Inventarios insert own" ON inventarios FOR INSERT TO authenticated WITH CHECK (auth.uid() = id_usuario);
CREATE POLICY "Inventarios update own" ON inventarios FOR UPDATE TO authenticated USING (auth.uid() = id_usuario);
