import { Injectable } from '@angular/core';

export interface PokemonCard {
  id: number;
  name: string;
  sprite: string;
  types: string[];
}

@Injectable({ providedIn: 'root' })
export class PokedexService {
  private baseUrl = 'https://pokeapi.co/api/v2';

  async getPokemonPage(offset: number = 0, limit: number = 20): Promise<PokemonCard[]> {
    const res = await fetch(`${this.baseUrl}/pokemon?offset=${offset}&limit=${limit}`);
    const data = await res.json();

    const details: PokemonCard[] = await Promise.all(
      data.results.map(async (p: { url: string }) => {
        const d = await fetch(p.url).then(r => r.json());
        return {
          id: d.id,
          name: d.name,
          sprite: d.sprites.other?.['official-artwork']?.front_default || d.sprites.front_default,
          types: d.types.map((t: { type: { name: string } }) => t.type.name),
        };
      })
    );

    return details;
  }
}
