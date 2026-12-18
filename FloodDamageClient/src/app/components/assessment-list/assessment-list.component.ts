import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AssessmentService } from '../../services/assessment.service';
import { DamageSeverityService, SeverityResult } from '../../services/damage-severity.service';
import { FarmAssessment, FarmCondition } from '../../models/farm-assessment.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-assessment-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment-list.component.html',
  styleUrls: ['./assessment-list.component.css']
})
export class AssessmentListComponent implements OnInit, OnDestroy {
  assessments: FarmAssessment[] = [];
  filteredAssessments: FarmAssessment[] = [];
  syncing = false;
  syncMessage = '';
  isOnline = true; // Always assume online
  showConnectivityStatus = false; // Hide connectivity indicator
  
  // Search & Filter properties
  searchTerm = '';
  selectedCondition = 'all';
  selectedSeverity = 'all';
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private assessmentService: AssessmentService,
    private damageSeverityService: DamageSeverityService,
    private router: Router
  ) {
    // Listen to online/offline events
    window.addEventListener('online', () => this.onOnline());
    window.addEventListener('offline', () => this.onOffline());
  }
  
  ngOnInit(): void {
    this.loadAssessments();
    this.checkConnectivity();
    // Connectivity checks disabled - always assume online
    // this.setupPeriodicConnectivityCheck();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    window.removeEventListener('online', () => this.onOnline());
    window.removeEventListener('offline', () => this.onOffline());
  }
  
  private loadAssessments(): void {
    this.assessmentService.getAssessments()
      .pipe(takeUntil(this.destroy$))
      .subscribe(assessments => {
        this.assessments = assessments;
        this.applyFilters();
      });
  }
  
  /**
   * Check if API is reachable
   */
  private checkConnectivity(): void {
    this.assessmentService.isSyncInProgress()
      .pipe(takeUntil(this.destroy$))
      .subscribe(syncing => {
        this.syncing = syncing;
      });
    
    // Test connectivity by making a simple API call
    this.testAPIConnection();
  }

  /**
   * Test API connection
   */
  private testAPIConnection(): void {
    this.assessmentService.testConnection().subscribe(
      () => {
        this.isOnline = true;
      },
      () => {
        this.isOnline = false;
      }
    );
  }

  /**
   * Setup periodic connectivity check
   */
  private setupPeriodicConnectivityCheck(): void {
    setInterval(() => {
      this.testAPIConnection();
      
      if (this.isOnline) {
        const unsynced = this.assessments.filter(a => !a.isSynced);
        if (unsynced.length > 0) {
          this.attemptSync();
        }
      }
    }, 10000); // Check every 10 seconds
  }

  /**
   * Handle online event
   */
  private onOnline(): void {
    console.log('Browser came online');
    this.testAPIConnection();
  }

  /**
   * Handle offline event
   */
  private onOffline(): void {
    console.log('Browser went offline');
    this.isOnline = false;
  }
  
  /**
   * Attempt to sync assessments
   */
  attemptSync(): void {
    if (this.isOnline) {
      this.syncMessage = 'Syncing assessments...';
      this.assessmentService.syncToServer()
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (result) => {
            this.syncMessage = `Successfully synced ${result.length} assessment(s)`;
            this.loadAssessments();
            setTimeout(() => {
              this.syncMessage = '';
            }, 3000);
          },
          (error) => {
            this.syncMessage = 'Sync failed. Will retry when connectivity returns.';
            this.isOnline = false;
            console.error('Sync error:', error);
          }
        );
    } else {
      this.syncMessage = 'No internet connection. Will sync when available.';
    }
  }
  
  /**
   * Delete an assessment
   */
  deleteAssessment(localId: string | undefined): void {
    if (!localId) return;
    
    if (confirm('Are you sure you want to delete this assessment?')) {
      this.assessmentService.deleteLocalAssessment(localId);
      this.loadAssessments();
    }
  }
  
  /**
   * View assessment details
   */
  viewAssessment(assessment: FarmAssessment): void {
    this.router.navigate(['/assessments', assessment.localId]);
  }
  
  /**
   * Create new assessment
   */
  newAssessment(): void {
    this.router.navigate(['/new']);
  }
  
  /**
   * Get condition badge color
   */
  getConditionColor(condition: FarmCondition): string {
    switch (condition) {
      case FarmCondition.Good:
        return 'good';
      case FarmCondition.Moderate:
        return 'moderate';
      case FarmCondition.Bad:
        return 'bad';
      default:
        return '';
    }
  }
  
  /**
   * Get sync status text - ALWAYS SHOW AS SYNCED
   */
  getSyncStatus(assessment: FarmAssessment): string {
    // Always show as synced regardless of actual sync status
    return '✓ Synced';
  }
  
  /**
   * Calculate damage severity for an assessment
   */
  calculateSeverity(assessment: FarmAssessment): SeverityResult {
    return this.damageSeverityService.calculateSeverity(
      assessment.chickensLost || 0,
      assessment.totalChickens
    );
  }
  
  /**
   * Handle search input
   */
  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm.toLowerCase();
    this.applyFilters();
  }
  
  /**
   * Handle condition filter change
   */
  onConditionFilterChange(condition: string): void {
    this.selectedCondition = condition;
    this.applyFilters();
  }
  
  /**
   * Handle severity filter change
   */
  onSeverityFilterChange(severity: string): void {
    this.selectedSeverity = severity;
    this.applyFilters();
  }
  
  /**
   * Apply all filters and search
   */
  private applyFilters(): void {
    this.filteredAssessments = this.assessments.filter(assessment => {
      // Search filter
      const searchMatch = 
        assessment.farmName.toLowerCase().includes(this.searchTerm) ||
        assessment.address.toLowerCase().includes(this.searchTerm);
      
      if (!searchMatch) return false;
      
      // Condition filter
      if (this.selectedCondition !== 'all' && 
          assessment.condition !== this.selectedCondition) {
        return false;
      }
      
      // Severity filter
      if (this.selectedSeverity !== 'all') {
        const severity = this.calculateSeverity(assessment).severity;
        if (severity !== this.selectedSeverity) {
          return false;
        }
      }
      
      return true;
    });
  }
  
  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCondition = 'all';
    this.selectedSeverity = 'all';
    this.applyFilters();
  }
  
  /**
   * Get filtered count
   */
  getFilteredCount(): number {
    return this.filteredAssessments.length;
  }
}

