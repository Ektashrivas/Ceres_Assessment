import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AssessmentService } from '../../services/assessment.service';
import { FarmAssessment, FarmCondition } from '../../models/farm-assessment.model';

@Component({
  selector: 'app-assessment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './assessment-form.component.html',
  styleUrls: ['./assessment-form.component.css']
})
export class AssessmentFormComponent implements OnInit {
  form!: FormGroup;
  conditions = Object.values(FarmCondition);
  locationObtained = false;
  gettingLocation = false;
  photos: string[] = [];
  isEditMode = false;
  editingAssessmentId: string | null = null;
  pageTitle = 'Create New Assessment';
  
  constructor(
    private formBuilder: FormBuilder,
    private assessmentService: AssessmentService,
    private router: Router,
    private route: ActivatedRoute
  ) {}
  
  ngOnInit(): void {
    this.initializeForm();
    
    // Check if editing
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.editingAssessmentId = params['id'];
        this.pageTitle = 'Edit Assessment';
        this.loadExistingAssessment(params['id']);
      }
    });
  }
  
  /**
   * Load existing assessment for editing
   */
  private loadExistingAssessment(id: string): void {
    const assessment = this.assessmentService.getAssessment(id);
    
    if (assessment) {
      // Populate form with existing data
      this.form.patchValue({
        farmName: assessment.farmName,
        address: assessment.address,
        latitude: assessment.latitude,
        longitude: assessment.longitude,
        condition: assessment.condition,
        totalChickens: assessment.totalChickens,
        chickensLost: assessment.chickensLost || '',
        notes: assessment.notes || ''
      });
      
      // Load existing photos
      if (assessment.photoUrls && assessment.photoUrls.length > 0) {
        this.photos = [...assessment.photoUrls];
      }
      
      // Mark location as obtained
      this.locationObtained = true;
    }
  }
  
  private initializeForm(): void {
    this.form = this.formBuilder.group({
      farmName: ['', [Validators.required, Validators.minLength(2)]],
      address: ['', [
        Validators.required, 
        Validators.minLength(5),
        this.noSpecialCharactersValidator
      ]],
      latitude: ['', [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: ['', [Validators.required, Validators.min(-180), Validators.max(180)]],
      condition: [FarmCondition.Good, Validators.required],
      totalChickens: ['', [Validators.required, Validators.min(0)]],
      chickensLost: ['', [Validators.min(0)]],
      notes: ['', Validators.maxLength(500)]
    });
  }

  /**
   * Validator: Only allow letters, numbers, spaces, commas, periods, hyphens
   */
  private noSpecialCharactersValidator(control: any): { [key: string]: any } | null {
    if (!control.value) {
      return null;
    }

    // Allow only: letters (a-z, A-Z), numbers (0-9), spaces, commas, periods, hyphens
    const validAddressPattern = /^[a-zA-Z0-9\s,.\-]+$/;
    
    if (!validAddressPattern.test(control.value)) {
      return { 'invalidCharacters': true };
    }

    return null;
  }
  
  /**
   * Get current location using Geolocation API
   */
  getCurrentLocation(): void {
    this.gettingLocation = true;
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.form.patchValue({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          this.locationObtained = true;
          this.gettingLocation = false;
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get current location. Please enter coordinates manually.');
          this.gettingLocation = false;
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      this.gettingLocation = false;
    }
  }
  
  /**
   * Handle photo selection
   */
  onPhotoSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < Math.min(files.length, 5 - this.photos.length); i++) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.photos.push(e.target.result);
        };
        reader.readAsDataURL(files[i]);
      }
    }
  }
  
  /**
   * Remove a photo from the list
   */
  removePhoto(index: number): void {
    this.photos.splice(index, 1);
  }
  
  /**
   * Submit the assessment form
   */
  submitForm(): void {
    if (this.form.invalid) {
      alert('Please fill in all required fields correctly.');
      return;
    }
    
    const assessment: FarmAssessment = {
      ...this.form.value,
      photoUrls: this.photos,
      assessmentDate: this.isEditMode ? new Date() : new Date(),
      isSynced: true
    };
    
    if (this.isEditMode && this.editingAssessmentId) {
      // Update existing assessment
      assessment.localId = this.editingAssessmentId;
      this.assessmentService.updateLocalAssessment(assessment);
      alert('Assessment updated successfully!');
    } else {
      // Create new assessment
      this.assessmentService.createLocalAssessment(assessment);
      alert('Assessment created successfully!');
    }
    
    this.router.navigate(['/assessments']);
  }
  
  /**
   * Cancel and go back
   */
  cancel(): void {
    this.router.navigate(['/assessments']);
  }
}
