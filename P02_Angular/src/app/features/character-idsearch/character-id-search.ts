import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SuperHeroService } from '../../services/superhero';
import { SuperHero } from '../../services/model';

@Component({
  selector: 'app-character-list-by-publisher',
  standalone: true,
  imports: [CommonModule, RouterLink, TitleCasePipe],
  templateUrl: './character-id-search.html'
})
export class CharacterIdSearchComponent implements OnInit {
  heroes: SuperHero[] = [];
  loading = true;
  error: string | null = null;

  // 👇 publishers que quieres mostrar
  private publishersToSearch: string[] = [
    'DC Comics',
    'Marvel Comics'
  ];

  constructor(private heroService: SuperHeroService) {}

  ngOnInit() {
    // Forzar recarga controlada para asegurar recursos cargados correctamente
    const reloadKey = 'characters_force_reload_by_publisher_v1';
    try {
      const already = sessionStorage.getItem(reloadKey);
      if (!already) {
        // marcar y recargar; la próxima vez no recargará
        sessionStorage.setItem(reloadKey, '1');
        console.log('[CharacterIdSearch] forcing one-time reload to refresh page resources');
        // pequeña espera para evitar interrumpir la inicialización del framework
        setTimeout(() => window.location.reload(), 50);
        return;
      } else {
        // ya recargado una vez en esta sesión -> limpiar la bandera y continuar
        sessionStorage.removeItem(reloadKey);
      }
    } catch (err) {
      console.warn('[CharacterIdSearch] sessionStorage unavailable, skipping forced reload', err);
    }

    this.loadHeroes();
  }

  loadHeroes() {
    this.loading = true;
    this.error = null;
    this.heroes = [];

    this.publishersToSearch.forEach((publisher, index) => {
      this.heroService.searchByPublisher(publisher).subscribe({
        next: (list) => {
          if (list && list.length > 0) {
            this.heroes.push(...list);
          }
        },
        error: (err) => {
          console.error('Error buscando héroes por publisher', err);
          this.error = 'No se pudieron cargar algunos héroes';
        },
        complete: () => {
          if (index === this.publishersToSearch.length - 1) {
            this.loading = false;
          }
        }
      });
    });
  }
}
