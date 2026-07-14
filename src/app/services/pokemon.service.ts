import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface PokemonCard {
  id: number;
  name: string;
  spriteUrl: string;
}

interface PokemonApiResult {
  name: string;
  url: string;
}

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private baseUrl = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) {}

  getPokemons(limit: number = 151, offset: number = 0): Observable<PokemonCard[]> {
    return this.http
      .get<{ results: PokemonApiResult[] }>(`${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`)
      .pipe(
        map((res) =>
          res.results.map((p) => {
            const id = Number(p.url.split('/').filter(Boolean).pop());
            return {
              id,
              name: p.name,
              spriteUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
            };
          })
        )
      );
  }
}
