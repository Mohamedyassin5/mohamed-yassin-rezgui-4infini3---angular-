import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';
import { SuggestionService } from '../../../core/services/suggestion.service';

@Component({
  selector: 'app-list-suggestion',
  templateUrl: './list-suggestion.component.html',
  styleUrl: './list-suggestion.component.css'
})
export class ListSuggestionComponent implements OnInit {
  searchTerm: string = '';
  suggestions: Suggestion[] = [];

  constructor(
    private suggestionService: SuggestionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSuggestions();
  }

  loadSuggestions(): void {
    this.suggestionService.getSuggestionsFromApi().subscribe({
      next: (data) => {
        // Convert date strings to Date objects
        this.suggestions = data.map(s => ({
          ...s,
          date: new Date(s.date)
        }));
      },
      error: (error) => {
        console.error('Erreur lors du chargement des suggestions:', error);
      }
    });
  }

  like(s: Suggestion): void {
    // Empêcher les clics multiples pendant le chargement
    if (s.isLiking) return;
    
    s.isLiking = true;
    const currentLikes = s.nbLikes || 0;
    
    // Le backend incrémente automatiquement, on met à jour l'UI optimistiquement
    s.nbLikes = currentLikes + 1;
    
    this.suggestionService.updateNbLikes(s.id, s.nbLikes).subscribe({
      next: (response) => {
        // Le backend retourne { success: true, suggestion: {...} }
        if (response.suggestion && response.suggestion.nbLikes !== undefined) {
          s.nbLikes = response.suggestion.nbLikes;
        } else {
          // Fallback : recharger la suggestion depuis le serveur
          this.suggestionService.getSuggestionById(s.id).subscribe({
            next: (updatedSuggestion) => {
              s.nbLikes = updatedSuggestion.nbLikes || s.nbLikes;
            },
            error: (error) => {
              console.error('Erreur lors de la récupération de la suggestion:', error);
            }
          });
        }
        s.isLiking = false;
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour des likes:', error);
        // Revenir à la valeur précédente en cas d'erreur
        s.nbLikes = currentLikes;
        s.isLiking = false;
        // Afficher un message d'erreur à l'utilisateur
        alert('Erreur lors de la mise à jour des likes. Veuillez réessayer.');
      }
    });
  }

  deleteSuggestion(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette suggestion ?')) {
      this.suggestionService.deleteSuggestion(id).subscribe({
        next: () => {
          // Recharger la liste après suppression
          this.loadSuggestions();
          // Redirection vers la liste
          this.router.navigate(['/suggestions']);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
        }
      });
    }
  }

  addToFavorites(s: Suggestion) {
    s.favorite = true;
  }

  get filteredSuggestions() {
    return this.suggestions.filter(s =>
      s.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
}

