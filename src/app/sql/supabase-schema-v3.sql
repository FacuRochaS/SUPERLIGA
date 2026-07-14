CREATE TABLE IF NOT EXISTS trade_requests (
  id BIGSERIAL PRIMARY KEY,
  solicitante_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receptor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  pokemon_ofrecido_id BIGINT NOT NULL REFERENCES pokemon_pool(id) ON DELETE CASCADE,
  pokemon_solicitado_id BIGINT NOT NULL REFERENCES pokemon_pool(id) ON DELETE CASCADE,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aceptado', 'rechazado', 'cancelado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE trade_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trade select own" ON trade_requests FOR SELECT TO authenticated
  USING (auth.uid() = solicitante_id OR auth.uid() = receptor_id);

CREATE POLICY "Trade insert own" ON trade_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = solicitante_id);

CREATE POLICY "Trade update own" ON trade_requests FOR UPDATE TO authenticated
  USING (auth.uid() = solicitante_id OR auth.uid() = receptor_id);

CREATE OR REPLACE FUNCTION intercambiar_pokemon(
  p_trade_id BIGINT,
  p_solicitante_id UUID,
  p_receptor_id UUID,
  p_pokemon_ofrecido_id BIGINT,
  p_pokemon_solicitado_id BIGINT
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE inventarios
  SET id_usuario = p_receptor_id
  WHERE id_usuario = p_solicitante_id AND id_pokemon = p_pokemon_ofrecido_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pokemon ofrecido no encontrado en inventario del solicitante';
  END IF;

  UPDATE inventarios
  SET id_usuario = p_solicitante_id
  WHERE id_usuario = p_receptor_id AND id_pokemon = p_pokemon_solicitado_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pokemon solicitado no encontrado en inventario del receptor';
  END IF;

  UPDATE trade_requests SET estado = 'aceptado' WHERE id = p_trade_id;

  RETURN TRUE;
END;
$$;
