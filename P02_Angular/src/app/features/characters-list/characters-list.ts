import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe, UpperCasePipe, LowerCasePipe, DatePipe, JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SuperHeroService } from '../../services/superhero';
import { SuperHero } from '../../services/model';

@Component({
  selector: 'app-character-list',
  standalone: true,
  // Importamos los 5 pipes de Angular además de CommonModule y RouterLink
  imports: [CommonModule, RouterLink, TitleCasePipe, UpperCasePipe, LowerCasePipe, DatePipe, JsonPipe],
  templateUrl: './characters-list.html'
})
export class CharacterListComponent implements OnInit {
  heroes: SuperHero[] = [];   // Lista de héroes
  loading = true;             // Indicador de carga
  error: string | null = null;

  constructor(private heroService: SuperHeroService) {}

  ngOnInit() {
    const reloadKey = 'characters_force_reload_v1';
    try {
      const already = sessionStorage.getItem(reloadKey);
      if (!already) {
        sessionStorage.setItem(reloadKey, '1');
        console.log('[CharacterList] forcing one-time reload to refresh page resources');
        setTimeout(() => window.location.reload(), 50);
        return;
      } else {
        sessionStorage.removeItem(reloadKey);
      }
    } catch (err) {
      console.warn('[CharacterList] sessionStorage unavailable, skipping forced reload', err);
    }

    this.loadHeroes();
  }

  loadHeroes() {
    this.loading = true;
    this.error = null;
    this.heroes = [];

    for (let id = 1; id <= 9; id++) {
      this.heroService.getHeroById(id).subscribe({
        next: (hero) => this.heroes.push(hero),
        error: (err) => {
          console.error('Error cargando héroe', err);
          this.error = 'No se pudieron cargar algunos héroes';
        },
        complete: () => {
          if (id === 9) this.loading = false;
        }
      });
    }
  }
}
