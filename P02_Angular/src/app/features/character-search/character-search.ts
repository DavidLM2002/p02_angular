import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SuperHeroService } from '../../services/superhero';
import { SuperHero } from '../../services/model';

@Component({
  selector: 'app-character-list-by-name',
  standalone: true,
  imports: [CommonModule, RouterLink, TitleCasePipe],
  templateUrl: './character-search.html'
})
export class CharacterSearchComponent implements OnInit {
  heroes: SuperHero[] = [];   // Lista de héroes
  loading = true;             // Indicador de carga
  error: string | null = null;

  // 👇 lista de nombres que quieres buscar
  private namesToSearch: string[] = [
    'Batman',
    'Superman',
    'Wonder Woman',
    'Flash',
    'Green Lantern',
    'Aquaman',
    'Iron Man',
    'Captain America',
    'Thor'
  ];

  constructor(private heroService: SuperHeroService) {}

  ngOnInit() {
    // Forzar recarga controlada para asegurar recursos cargados correctamente
    const reloadKey = 'characters_force_reload_by_name_v1';
    try {
      const already = sessionStorage.getItem(reloadKey);
      if (!already) {
        sessionStorage.setItem(reloadKey, '1');
        console.log('[CharacterListByName] forcing one-time reload to refresh page resources');
        setTimeout(() => window.location.reload(), 50);
        return;
      } else {
        sessionStorage.removeItem(reloadKey);
      }
    } catch (err) {
      console.warn('[CharacterListByName] sessionStorage unavailable, skipping forced reload', err);
    }

    this.loadHeroes();
  }

  loadHeroes() {
    this.loading = true;
    this.error = null;
    this.heroes = [];

    // Buscar héroes por nombre
    this.namesToSearch.forEach((name, index) => {
      this.heroService.searchByName(name).subscribe({
        next: (list) => {
          // searchByName devuelve una lista, añadimos el primero o todos
          if (list && list.length > 0) {
            this.heroes.push(...list);
          }
        },
        error: (err) => {
          console.error('Error buscando héroe por nombre', err);
          this.error = 'No se pudieron cargar algunos héroes';
        },
        complete: () => {
          if (index === this.namesToSearch.length - 1) {
            this.loading = false; // Termina cuando llega al último
          }
        }
      });
    });
  }
}
