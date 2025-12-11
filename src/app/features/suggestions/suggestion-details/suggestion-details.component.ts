import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';

@Component({
  selector: 'app-suggestion-details',
  templateUrl: './suggestion-details.component.html',
  styleUrl: './suggestion-details.component.css'
})
export class SuggestionDetailsComponent implements OnInit {
  suggestion: Suggestion | undefined;
  suggestionId: number | null = null;

  // Same suggestions data as in ListSuggestionComponent
  // In a real application, this would come from a service
  private suggestions: Suggestion[] = [ 
    { 
      id: 1, 
      title: 'Organiser une journée team building', 
      description: 'Suggestion pour organiser une journée de team building pour renforcer les liens entre les membres de l\'équipe.', 
      category: 'Événements', 
      date: new Date('2025-01-20'), 
      status: 'acceptee' 
    }, 
    { 
      id: 2, 
      title: 'Améliorer le système de réservation', 
      description: 'Proposition pour améliorer la gestion des réservations en ligne avec un système de confirmation automatique.', 
      category: 'Technologie', 
      date: new Date('2025-01-15'), 
      status: 'refusee' 
    }, 
    { 
      id: 3, 
      title: 'Créer un système de récompenses', 
      description: 'Mise en place d\'un programme de récompenses pour motiver les employés et reconnaître leurs efforts.', 
      category: 'Ressources Humaines', 
      date: new Date('2025-01-25'), 
      status: 'refusee' 
    }, 
    { 
      id: 4, 
      title: 'Moderniser l\'interface utilisateur', 
      description: 'Refonte complète de l\'interface utilisateur pour une meilleure expérience utilisateur.', 
      category: 'Technologie', 
      date: new Date('2025-01-30'), 
      status: 'en_attente' 
    }, 
    { 
      id: 5, 
      title: 'Formation à la sécurité informatique', 
      description: 'Organisation d\'une formation sur les bonnes pratiques de sécurité informatique pour tous les employés.', 
      category: 'Formation', 
      date: new Date('2025-02-05'), 
      status: 'acceptee' 
    }
  ];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Récupérer l'id avec le service ActivatedRoute
    this.route.params.subscribe(params => {
      this.suggestionId = +params['id'];
      this.suggestion = this.suggestions.find(s => s.id === this.suggestionId);
    });
  }
}

