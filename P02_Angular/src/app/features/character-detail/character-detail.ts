import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SuperHeroService } from '../../services/superhero';
import { SuperHero } from '../../services/model';

@Component({
  selector: 'app-character-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './character-detail.html'
})
export class CharacterDetailComponent implements OnInit {
  hero = signal<SuperHero | null>(null);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  constructor(private route: ActivatedRoute, private heroService: SuperHeroService) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : NaN;

    // One-time controlled reload to ensure resources (images/CSP) load correctly
    const reloadKey = `character_detail_force_reload_v1_${idParam || 'none'}`;
    try {
      const already = sessionStorage.getItem(reloadKey);
      if (!already) {
        sessionStorage.setItem(reloadKey, '1');
        console.log('[CharacterDetail] forcing one-time reload for detail page id=', id);
        setTimeout(() => window.location.reload(), 50);
        return;
      } else {
        sessionStorage.removeItem(reloadKey);
      }
    } catch (err) {
      console.warn('[CharacterDetail] sessionStorage unavailable, skipping forced reload', err);
    }

    if (!id || Number.isNaN(id)) {
      this.error.set('ID inválido.');
      this.loading.set(false);
      return;
    }

    this.heroService.getHeroById(id).subscribe({
      next: (h) => {
        this.hero.set(h);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar personaje:', err);
        this.error.set('No se pudo cargar el personaje.');
        this.loading.set(false);
      }
    });
  }
}
