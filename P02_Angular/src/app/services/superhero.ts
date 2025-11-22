import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SuperHero, SearchResponse } from './model';

@Injectable({ providedIn: 'root' })
export class SuperHeroService {
  private baseUrl = 'https://superheroapi.com/api/fa54a7936ad712810fe7ded954d3e2d6';

  constructor(private http: HttpClient) {}

  // Mapear la respuesta cruda de la API al modelo interno `SuperHero`
  private mapHero(raw: any): SuperHero {
    return {
      response: raw.response,
      id: raw.id,
      name: raw.name,
      powerstats: {
        intelligence: raw.powerstats?.intelligence,
        strength: raw.powerstats?.strength,
        speed: raw.powerstats?.speed,
        durability: raw.powerstats?.durability,
        power: raw.powerstats?.power,
        combat: raw.powerstats?.combat
      },
      biography: {
        fullName: raw.biography?.['full-name'],
        alterEgos: raw.biography?.['alter-egos'],
        aliases: raw.biography?.aliases || [],
        placeOfBirth: raw.biography?.['place-of-birth'],
        firstAppearance: raw.biography?.['first-appearance'],
        publisher: raw.biography?.publisher,
        alignment: raw.biography?.alignment
      },
      appearance: {
        gender: raw.appearance?.gender,
        race: raw.appearance?.race,
        height: raw.appearance?.height || [],
        weight: raw.appearance?.weight || [],
        eyeColor: raw.appearance?.['eye-color'],
        hairColor: raw.appearance?.['hair-color']
      },
      work: {
        occupation: raw.work?.occupation,
        base: raw.work?.base
      },
      connections: {
        groupAffiliation: raw.connections?.['group-affiliation'],
        relatives: raw.connections?.relatives
      },
      image: { url: raw.image?.url }
    } as SuperHero;
  }

  // Obtener un héroe por su ID
  getHeroById(id: number): Observable<SuperHero> {
    return this.http.get<any>(`${this.baseUrl}/${id}`).pipe(
      map(raw => this.mapHero(raw)),
      catchError(err => {
        console.error('[SuperHeroService] getHeroById error', err);
        throw err;
      })
    );
  }

  // Obtener varios héroes a la vez
  getHeroesBatch(ids: number[]): Observable<SuperHero[]> {
    const requests = ids.map(id => this.getHeroById(id).pipe(catchError(() => of(null))));
    return forkJoin(requests).pipe(
      map(list => list.filter((h): h is SuperHero => !!h && !!h.name))
    );
  }

  // Buscar héroes por nombre
    searchByName(name: string): Observable<SuperHero[]> {
    const q = name?.trim();
    if (!q) return of([]);
    // Normaliza el nombre a mayúsculas/minúsculas si lo deseas
    const query = encodeURIComponent(q);
    return this.http.get<SearchResponse>(`${this.baseUrl}/search/${query}`).pipe(
      map(resp => {
        if (resp.response === 'success' && resp.results?.length) {
          return resp.results.map(r => this.mapHero(r));
        }
        return [];
      }),
      catchError(err => {
        console.error('[SuperHeroService] searchByName error', err);
        return of([]);
      })
    );
  }

  // 👉 Nuevo método: buscar por publisher recorriendo todos los IDs
  searchByPublisher(publisher: string): Observable<SuperHero[]> {
    const totalHeroes = 20; // número máximo de héroes en la API
    const requests: Observable<SuperHero>[] = [];

    for (let id = 1; id <= totalHeroes; id++) {
      requests.push(this.getHeroById(id));
    }

    return forkJoin(requests).pipe(
      map(allHeroes =>
        allHeroes.filter(
          h => h.biography?.publisher?.toLowerCase() === publisher.toLowerCase()
        )
      ),
      catchError(err => {
        console.error('[SuperHeroService] searchByPublisher error', err);
        return of([]);
      })
    );
  }



}
