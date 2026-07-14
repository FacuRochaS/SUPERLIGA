import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { PokemonService, PokemonCard } from '../services/pokemon.service';

@Component({
  selector: 'app-pokedex',
  standalone: true,
  imports: [FormsModule, UpperCasePipe],
  templateUrl: './pokedex.component.html',
  styleUrl: './pokedex.component.css',
})
export class PokedexComponent implements OnInit {
  readonly pokemonList = signal<PokemonCard[]>([]);
  readonly searchTerm = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  readonly filteredPokemons = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.pokemonList();
    return this.pokemonList().filter((p) => p.name.includes(term));
  });

  constructor(private pokemonService: PokemonService) {}

  ngOnInit() {
    this.loading.set(true);
    this.error.set('');

    this.pokemonService.getPokemons(151, 0).subscribe({
      next: (list) => {
        this.pokemonList.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar los Pokémon');
        this.loading.set(false);
      },
    });
  }

  onSearch(value: string) {
    this.searchTerm.set(value);
  }
}
