import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';

interface PokemonPoolItem {
  id: number;
  name: string;
  tier: string;
}

@Injectable({ providedIn: 'root' })
export class TournamentService {
  constructor(private auth: AuthService) {}

  async ejecutarSorteoInicial(): Promise<number> {
    const sb = this.auth.supabase;

    const { count } = await sb.from('inventarios').select('*', { count: 'exact', head: true });
    if (count && count > 0) {
      throw new Error('El sorteo inicial ya fue ejecutado');
    }

    const { data: pokemons, error: pokeError } = await sb
      .from('pokemon_pool')
      .select('id, name, tier');
    if (pokeError || !pokemons) throw new Error('Error al obtener pokemon_pool');

    const tiers: Record<string, PokemonPoolItem[]> = { Elite: [], Titular: [], Soporte: [], Semilla: [] };
    for (const p of pokemons) {
      if (tiers[p.tier]) tiers[p.tier].push(p);
    }

    const tierConfig: Record<string, number> = { Elite: 3, Titular: 7, Soporte: 10, Semilla: 10 };

    for (const [tier, needed] of Object.entries(tierConfig)) {
      if ((tiers[tier]?.length ?? 0) < needed) {
        throw new Error(`No hay suficientes Pokémon en el tier ${tier}: ${tiers[tier]?.length ?? 0} disponibles, ${needed} necesarios`);
      }
    }

    const { data: profiles, error: profError } = await sb.from('profiles').select('id');
    if (profError || !profiles) throw new Error('Error al obtener perfiles');

    const inserts: { id_usuario: string; id_pokemon: number; estado: string }[] = [];

    for (const user of profiles) {
      for (const [tier, needed] of Object.entries(tierConfig)) {
        const pool = [...(tiers[tier] || [])];
        const selected: PokemonPoolItem[] = [];
        for (let i = 0; i < needed && pool.length > 0; i++) {
          const idx = Math.floor(Math.random() * pool.length);
          selected.push(pool.splice(idx, 1)[0]);
        }
        for (const poke of selected) {
          inserts.push({ id_usuario: user.id, id_pokemon: poke.id, estado: 'activo' });
        }
      }
    }

    const { error: insertError } = await sb.from('inventarios').insert(inserts);
    if (insertError) throw insertError;

    return inserts.length;
  }

  async crearSolicitud(receptorId: string, pokemonOfrecidoId: number, pokemonSolicitadoId: number) {
    const user = this.auth.currentUser();
    if (!user) throw new Error('No autenticado');

    const { error } = await this.auth.supabase.from('trade_requests').insert({
      solicitante_id: user.id,
      receptor_id: receptorId,
      pokemon_ofrecido_id: pokemonOfrecidoId,
      pokemon_solicitado_id: pokemonSolicitadoId,
      estado: 'pendiente',
    });

    if (error) throw error;
  }

  async aceptarIntercambio(tradeId: number) {
    const sb = this.auth.supabase;

    const { data: trade, error: fetchError } = await sb
      .from('trade_requests')
      .select('*')
      .eq('id', tradeId)
      .single();

    if (fetchError || !trade) throw new Error('Solicitud no encontrada');
    if (trade.estado !== 'pendiente') throw new Error('La solicitud ya fue procesada');

    const { error: rpcError } = await sb.rpc('intercambiar_pokemon', {
      p_trade_id: trade.id,
      p_solicitante_id: trade.solicitante_id,
      p_receptor_id: trade.receptor_id,
      p_pokemon_ofrecido_id: trade.pokemon_ofrecido_id,
      p_pokemon_solicitado_id: trade.pokemon_solicitado_id,
    });

    if (rpcError) throw rpcError;
  }

  async rechazarSolicitud(tradeId: number) {
    const user = this.auth.currentUser();
    if (!user) throw new Error('No autenticado');

    const { error } = await this.auth.supabase
      .from('trade_requests')
      .update({ estado: 'rechazado' })
      .eq('id', tradeId)
      .eq('receptor_id', user.id);

    if (error) throw error;
  }

  async cancelarSolicitud(tradeId: number) {
    const user = this.auth.currentUser();
    if (!user) throw new Error('No autenticado');

    const { error } = await this.auth.supabase
      .from('trade_requests')
      .update({ estado: 'cancelado' })
      .eq('id', tradeId)
      .eq('solicitante_id', user.id);

    if (error) throw error;
  }

  async obtenerIntercambios() {
    const user = this.auth.currentUser();
    if (!user) return { enviados: [], recibidos: [] };

    const sb = this.auth.supabase;

    const { data, error } = await sb
      .from('trade_requests')
      .select(`
        id, estado, created_at,
        solicitante_id, receptor_id,
        pokemon_ofrecido_id, pokemon_solicitado_id
      `)
      .or(`solicitante_id.eq.${user.id},receptor_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const ids = new Set<number>();
    const userIds = new Set<string>();
    for (const t of data || []) {
      ids.add(t.pokemon_ofrecido_id);
      ids.add(t.pokemon_solicitado_id);
      userIds.add(t.solicitante_id);
      userIds.add(t.receptor_id);
    }

    const [pokemonRes, profilesRes] = await Promise.all([
      sb.from('pokemon_pool').select('id, name, sprite_url, tier').in('id', [...ids]),
      sb.from('profiles').select('id, nickname, avatar_url').in('id', [...userIds]),
    ]);

    const pokemonMap = new Map((pokemonRes.data || []).map((p: any) => [p.id, p]));
    const profileMap = new Map((profilesRes.data || []).map((p: any) => [p.id, p]));

    const decorate = (t: any) => ({
      ...t,
      ofrecido: pokemonMap.get(t.pokemon_ofrecido_id) || null,
      solicitado: pokemonMap.get(t.pokemon_solicitado_id) || null,
      solicitante: profileMap.get(t.solicitante_id) || null,
      receptor: profileMap.get(t.receptor_id) || null,
      isSent: t.solicitante_id === user.id,
    });

    const all = (data || []).map(decorate);
    return {
      enviados: all.filter((t: any) => t.isSent),
      recibidos: all.filter((t: any) => !t.isSent),
    };
  }
}
