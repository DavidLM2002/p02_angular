import { Routes } from '@angular/router';
import { CharacterListComponent } from './features/characters-list/characters-list';
import { CharacterDetailComponent } from './features/character-detail/character-detail';
import { CharacterSearchComponent } from './features/character-search/character-search';
import { CharacterIdSearchComponent } from './features/character-idsearch/character-id-search';

export const appRoutes: Routes = [
  { path: '', redirectTo: 'characters', pathMatch: 'full' },
  { path: 'characters', component: CharacterListComponent },
  { path: 'characters/:id', component: CharacterDetailComponent },
  { path: 'search', component: CharacterSearchComponent },
  { path: 'search-id', component: CharacterIdSearchComponent },
  { path: '**', redirectTo: 'characters' }
];


