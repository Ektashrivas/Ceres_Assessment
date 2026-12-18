import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AssessmentService } from '../../services/assessment.service';
import { FarmAssessment, FarmCondition } from '../../models/farm-assessment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  assessments: FarmAssessment[] = [];
  
  // Statistics
  totalAssessments = 0;
  totalChickens = 0;
  totalChickensLost = 0;
  averageDamagePercentage = 0;
  
  // Condition counts
  goodCount = 0;
  moderateCount = 0;
  badCount = 0;
  
  constructor(
    private assessmentService: AssessmentService,
    private router: Router
  ) {}
  
  ngOnInit(): void {
    this.loadAssessments();
  }
  
  private loadAssessments(): void {
    this.assessmentService.getAssessments().subscribe(assessments => {
      this.assessments = assessments;
      this.calculateStatistics();
    });
  }
  
  /**
   * Calculate all statistics
   */
  private calculateStatistics(): void {
    if (this.assessments.length === 0) {
      this.resetStatistics();
      return;
    }
    
    // Basic counts
    this.totalAssessments = this.assessments.length;
    this.totalChickens = this.assessments.reduce((sum, a) => sum + a.totalChickens, 0);
    this.totalChickensLost = this.assessments.reduce((sum, a) => sum + (a.chickensLost || 0), 0);
    
    // Average damage percentage
    if (this.totalChickens > 0) {
      this.averageDamagePercentage = (this.totalChickensLost / this.totalChickens) * 100;
    }
    
    // Condition distribution
    this.goodCount = this.assessments.filter(a => a.condition === FarmCondition.Good).length;
    this.moderateCount = this.assessments.filter(a => a.condition === FarmCondition.Moderate).length;
    this.badCount = this.assessments.filter(a => a.condition === FarmCondition.Bad).length;
  }
  
  /**
   * Reset all statistics
   */
  private resetStatistics(): void {
    this.totalAssessments = 0;
    this.totalChickens = 0;
    this.totalChickensLost = 0;
    this.averageDamagePercentage = 0;
    this.goodCount = 0;
    this.moderateCount = 0;
    this.badCount = 0;
  }
  
  /**
   * Get condition percentage
   */
  getConditionPercentage(condition: 'good' | 'moderate' | 'bad'): number {
    if (this.totalAssessments === 0) return 0;
    
    const count = condition === 'good' ? this.goodCount : 
                 condition === 'moderate' ? this.moderateCount : 
                 this.badCount;
    
    return (count / this.totalAssessments) * 100;
  }
  
  /**
   * Navigate to assessments list
   */
  viewAssessments(): void {
    this.router.navigate(['/assessments']);
  }
  
  /**
   * Create new assessment
   */
  createAssessment(): void {
    this.router.navigate(['/new']);
  }
  
  /**
   * Get damage severity level
   */
  getDamageSeverity(): string {
    if (this.averageDamagePercentage < 10) return 'Low';
    if (this.averageDamagePercentage < 30) return 'Medium';
    return 'High';
  }
  
  /**
   * Get damage severity color
   */
  getDamageSeverityColor(): string {
    if (this.averageDamagePercentage < 10) return '#27ae60'; // Green
    if (this.averageDamagePercentage < 30) return '#f39c12'; // Orange
    return '#e74c3c'; // Red
  }
}
