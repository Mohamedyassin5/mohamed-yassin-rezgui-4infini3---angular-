import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';
import { SuggestionService } from '../../../core/services/suggestion.service';

@Component({
  selector: 'app-suggestion-details',
  templateUrl: './suggestion-details.component.html',
  styleUrl: './suggestion-details.component.css'
})
export class SuggestionDetailsComponent implements OnInit {
  suggestion: Suggestion | undefined;
  suggestionId: number | null = null;
  isLoading: boolean = true;
  isLiking: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private suggestionService: SuggestionService
  ) {}

  ngOnInit(): void {
    // Récupérer l'id avec le service ActivatedRoute
    this.route.params.subscribe(params => {
      this.suggestionId = +params['id'];
      this.loadSuggestion();
    });
  }

  loadSuggestion(): void {
    if (this.suggestionId) {
      this.isLoading = true;
      this.suggestionService.getSuggestionById(this.suggestionId).subscribe({
        next: (data) => {
          this.suggestion = {
            ...data,
            date: new Date(data.date)
          };
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement de la suggestion:', error);
          this.isLoading = false;
        }
      });
    }
  }

  likeSuggestion(): void {
    if (!this.suggestion || this.isLiking) return;
    
    this.isLiking = true;
    const currentLikes = this.suggestion.nbLikes || 0;
    
    // Le backend incrémente automatiquement, on met à jour l'UI optimistiquement
    this.suggestion.nbLikes = currentLikes + 1;
    
    this.suggestionService.updateNbLikes(this.suggestion.id, this.suggestion.nbLikes).subscribe({
      next: (response) => {
        // Le backend retourne { success: true, suggestion: {...} }
        if (response.suggestion && response.suggestion.nbLikes !== undefined) {
          this.suggestion!.nbLikes = response.suggestion.nbLikes;
        } else {
          // Fallback : recharger la suggestion depuis le serveur
          if (this.suggestionId) {
            this.suggestionService.getSuggestionById(this.suggestionId).subscribe({
              next: (updatedSuggestion) => {
                if (this.suggestion) {
                  this.suggestion.nbLikes = updatedSuggestion.nbLikes || this.suggestion.nbLikes;
                }
              },
              error: (error) => {
                console.error('Erreur lors de la récupération de la suggestion:', error);
              }
            });
          }
        }
        this.isLiking = false;
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour des likes:', error);
        // Revenir à la valeur précédente en cas d'erreur
        if (this.suggestion) {
          this.suggestion.nbLikes = currentLikes;
        }
        this.isLiking = false;
        alert('Erreur lors de la mise à jour des likes. Veuillez réessayer.');
      }
    });
  }

  navigateToUpdate(): void {
    if (this.suggestionId) {
      this.router.navigate(['/suggestions/edit', this.suggestionId]);
    }
  }
}

