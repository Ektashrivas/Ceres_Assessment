import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AssessmentService } from '../../services/assessment.service';
import { FarmAssessment } from '../../models/farm-assessment.model';

@Component({
  selector: 'app-assessment-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assessment-detail.component.html',
  styleUrls: ['./assessment-detail.component.css']
})
export class AssessmentDetailComponent implements OnInit {
  assessment: FarmAssessment | null = null;
  loading = true;
  
  constructor(
    private assessmentService: AssessmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}
  
  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      this.loadAssessment(id);
    });
  }
  
  private loadAssessment(id: string): void {
    this.loading = true;
    const assessment = this.assessmentService.getAssessment(id);
    
    if (assessment) {
      this.assessment = assessment;
    }
    
    this.loading = false;
  }
  
  /**
   * Go back to list
   */
  goBack(): void {
    this.router.navigate(['/assessments']);
  }
  
  /**
   * Delete assessment
   */
  deleteAssessment(): void {
    if (this.assessment?.localId && confirm('Are you sure you want to delete this assessment?')) {
      this.assessmentService.deleteLocalAssessment(this.assessment.localId);
      this.router.navigate(['/assessments']);
    }
  }
  
  /**
   * Edit assessment
   */
  editAssessment(): void {
    if (this.assessment?.localId) {
      this.router.navigate(['/edit', this.assessment.localId]);
    }
  }
}
