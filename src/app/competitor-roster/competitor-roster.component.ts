import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, Profile } from '../services/auth.service';

interface PokemonItem {
  id: number;
  name: string;
  sprite_url: string;
  tier: string;
  estado: string;
}

const TIER_ORDER = ['Elite', 'Titular', 'Soporte', 'Semilla'];

@Component({
  selector: 'app-competitor-roster',
  standalone: true,
  imports: [],
  templateUrl: './competitor-roster.component.html',
  styleUrl: './competitor-roster.component.css',
})
export class CompetitorRosterComponent implements OnInit {
  competitor: Profile | null = null;
  grouped: Record<string, PokemonItem[]> = {};
  tiers = TIER_ORDER;
  loaded = false;
  notFound = false;

  constructor(
    private route: ActivatedRoute,
    private auth: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notFound = true;
      this.loaded = true;
      return;
    }

    this.competitor = await this.auth.getProfileById(id);
    if (!this.competitor) {
      this.notFound = true;
      this.loaded = true;
      return;
    }

    await this.loadInventory(id);
  }

  private async loadInventory(userId: string) {
    try {
      const { data, error } = await this.auth.supabase
        .from('inventarios')
        .select('id, estado, pokemon_pool(id, name, sprite_url, tier)')
        .eq('id_usuario', userId);

      if (error) throw error;

      const raw = data as any[] || [];
      const items: PokemonItem[] = raw.map((r: any) => ({
        id: r.pokemon_pool?.id ?? 0,
        name: r.pokemon_pool?.name ?? 'Desconocido',
        sprite_url: r.pokemon_pool?.sprite_url ?? '',
        tier: r.pokemon_pool?.tier ?? 'Semilla',
        estado: r.estado,
      }));

      this.groupByTier(items);
    } catch {
      this.loadMock();
    } finally {
      this.loaded = true;
    }
  }

  private loadMock() {
    const all: PokemonItem[] = [
      { id: 6, name: 'Charizard', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png', tier: 'Elite', estado: 'activo' },
      { id: 150, name: 'Mewtwo', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png', tier: 'Elite', estado: 'activo' },
      { id: 149, name: 'Dragonite', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/149.png', tier: 'Titular', estado: 'activo' },
      { id: 9, name: 'Blastoise', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/9.png', tier: 'Titular', estado: 'activo' },
      { id: 25, name: 'Pikachu', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', tier: 'Soporte', estado: 'activo' },
      { id: 94, name: 'Gengar', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png', tier: 'Soporte', estado: 'activo' },
      { id: 1, name: 'Bulbasaur', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png', tier: 'Semilla', estado: 'activo' },
      { id: 7, name: 'Squirtle', sprite_url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png', tier: 'Semilla', estado: 'activo' },
    ];
    this.groupByTier(all);
  }

  private groupByTier(items: PokemonItem[]) {
    const grouped: Record<string, PokemonItem[]> = {};
    for (const t of TIER_ORDER) grouped[t] = [];
    for (const item of items) {
      if (grouped[item.tier]) {
        grouped[item.tier].push(item);
      }
    }
    this.grouped = grouped;
  }

  get isEmpty(): boolean {
    return this.loaded && this.tiers.every(t => !this.grouped[t]?.length);
  }

  goBack() {
    this.router.navigate(['/app', 'roster']);
  }
}
