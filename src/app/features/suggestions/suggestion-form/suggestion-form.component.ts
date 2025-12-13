import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';
import { SuggestionService } from '../../../core/services/suggestion.service';

@Component({
  selector: 'app-suggestion-form',
  templateUrl: './suggestion-form.component.html',
  styleUrl: './suggestion-form.component.css'
})
export class SuggestionFormComponent implements OnInit {
  suggestionForm!: FormGroup;
  id: number | null = null;
  isEditMode: boolean = false;
  isSubmitting: boolean = false;
  
  categories: string[] = [
    'Infrastructure et bâtiments',
    'Technologie et services numériques',
    'Restauration et cafétéria',
    'Hygiène et environnement',
    'Transport et mobilité',
    'Activités et événements',
    'Sécurité',
    'Communication interne',
    'Accessibilité',
    'Autre'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private actR: ActivatedRoute,
    private suggestionService: SuggestionService
  ) {}

  ngOnInit(): void {
    this.suggestionForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), this.titleValidator]],
      description: ['', [Validators.required, Validators.minLength(30)]],
      category: ['', [Validators.required]],
      date: [{ value: new Date(), disabled: true }],
      status: [{ value: 'en attente', disabled: true }]
    });

    // Vérifier si on est en mode édition
    this.id = this.actR.snapshot.params['id'];
    if (this.id) {
      this.isEditMode = true;
      this.loadSuggestionForEdit();
    }
  }

  loadSuggestionForEdit(): void {
    if (this.id) {
      this.suggestionService.getSuggestionById(this.id).subscribe({
        next: (suggestion) => {
          // Le service extrait déjà la suggestion de la réponse
          const suggestionData = {
            ...suggestion,
            date: new Date(suggestion.date)
          };
          this.suggestionForm.patchValue({
            title: suggestionData.title,
            description: suggestionData.description,
            category: suggestionData.category,
            date: suggestionData.date,
            status: suggestionData.status
          });
          // Stocker la suggestion complète pour préserver nbLikes lors de la mise à jour
          this.suggestion = suggestionData;
        },
        error: (error) => {
          console.error('Erreur lors du chargement de la suggestion:', error);
        }
      });
    }
  }

  private suggestion: Suggestion | null = null;

  // Custom validator for title: must start with uppercase and contain only letters
  // Allows multiple words separated by spaces, each word must contain only letters
  titleValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }
    // Pattern: starts with uppercase letter, followed by letters only (allows spaces between words)
    const pattern = /^[A-Z][a-zA-Z]*( [a-zA-Z]+)*$/;
    if (!pattern.test(value)) {
      return { invalidTitle: true };
    }
    return null;
  }

  get title() {
    return this.suggestionForm.get('title');
  }

  get description() {
    return this.suggestionForm.get('description');
  }

  get category() {
    return this.suggestionForm.get('category');
  }

  get date() {
    return this.suggestionForm.get('date');
  }

  get status() {
    return this.suggestionForm.get('status');
  }

  get formattedDate(): string {
    const dateValue = this.date?.value;
    if (dateValue) {
      const date = new Date(dateValue);
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    return '';
  }

  onSubmit(): void {
    if (this.suggestionForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formValue = this.suggestionForm.value;
      
      if (this.isEditMode && this.id) {
        // Mode édition : mettre à jour la suggestion
        const updatedSuggestion: Suggestion = {
          id: this.id,
          title: formValue.title,
          description: formValue.description,
          category: formValue.category,
          date: this.date?.value || new Date(),
          status: this.status?.value || 'en attente',
          nbLikes: this.suggestion?.nbLikes || 0 // Conserver la valeur existante
        };

        this.suggestionService.updateSuggestion(this.id, updatedSuggestion).subscribe({
          next: () => {
            this.router.navigate(['/suggestions']);
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour:', error);
            this.isSubmitting = false;
            alert('Erreur lors de la mise à jour. Veuillez réessayer.');
          }
        });
      } else {
        // Mode ajout : créer une nouvelle suggestion
        const newSuggestion: Suggestion = {
          id: 0, // L'ID sera généré par le backend
          title: formValue.title,
          description: formValue.description,
          category: formValue.category,
          date: new Date(),
          status: 'en attente',
          nbLikes: 0
        };

        this.suggestionService.addSuggestion(newSuggestion).subscribe({
          next: () => {
            this.router.navigate(['/suggestions']);
          },
          error: (error) => {
            console.error('Erreur lors de l\'ajout:', error);
            this.isSubmitting = false;
            alert('Erreur lors de l\'ajout. Veuillez réessayer.');
          }
        });
      }
    }
  }
}
