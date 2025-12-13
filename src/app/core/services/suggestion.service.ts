import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Suggestion } from '../../models/suggestion';

@Injectable({
  providedIn: 'root'
})
export class SuggestionService {
  suggestionUrl = 'http://localhost:3000/suggestions';
  
  constructor(private http: HttpClient) {}

  // Méthode pour récupérer la liste des suggestions depuis l'API
  getSuggestionsFromApi(): Observable<Suggestion[]> {
    return this.http.get<Suggestion[]>(this.suggestionUrl);
  }

  // Méthode pour récupérer une suggestion par son id
  getSuggestionById(id: number): Observable<Suggestion> {
    return this.http.get<{ success: boolean; suggestion: Suggestion }>(`${this.suggestionUrl}/${id}`).pipe(
      map(response => response.suggestion)
    );
  }

  // Méthode pour ajouter une nouvelle suggestion
  addSuggestion(suggestion: Suggestion): Observable<Suggestion> {
    return this.http.post<Suggestion>(this.suggestionUrl, suggestion);
  }

  // Méthode pour mettre à jour une suggestion
  updateSuggestion(id: number, suggestion: Suggestion): Observable<Suggestion> {
    return this.http.put<Suggestion>(`${this.suggestionUrl}/${id}`, suggestion);
  }

  // Méthode pour supprimer une suggestion
  deleteSuggestion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.suggestionUrl}/${id}`);
  }

  // Méthode pour mettre à jour le nbLikes (utilise POST /:id/like du backend)
  updateNbLikes(id: number, nbLikes: number): Observable<any> {
    // Le backend utilise POST /suggestions/:id/like pour incrémenter
    // Le backend incrémente automatiquement et retourne la suggestion mise à jour
    return this.http.post<any>(`${this.suggestionUrl}/${id}/like`, {});
  }
}
