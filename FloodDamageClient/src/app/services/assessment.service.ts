import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, timeout } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { FarmAssessment } from '../models/farm-assessment.model';

@Injectable({
  providedIn: 'root'
})
export class AssessmentService {
  private apiUrl = 'https://localhost:7219/api/assessments';
  private assessments$ = new BehaviorSubject<FarmAssessment[]>([]);
  private syncInProgress$ = new BehaviorSubject<boolean>(false);
  
  constructor(private http: HttpClient) {
    this.loadLocalAssessments();
  }
  
  /**
   * Get all assessments
   */
  getAssessments(): Observable<FarmAssessment[]> {
    return this.assessments$.asObservable();
  }
  
  /**
   * Get assessment by ID from local storage first, then from API if not found
   */
  getAssessment(id: string): FarmAssessment | undefined {
    const assessments = this.assessments$.value;
    return assessments.find(a => a.localId === id || a.id === parseInt(id));
  }
  
  /**
   * Create a new assessment locally (for offline use)
   */
  createLocalAssessment(assessment: FarmAssessment): FarmAssessment {
    // Generate local ID if not present
    if (!assessment.localId) {
      assessment.localId = `local_${Date.now()}_${Math.random()}`;
    }
    
    assessment.assessmentDate = new Date();
    assessment.isSynced = false;
    
    const assessments = this.assessments$.value;
    assessments.push(assessment);
    this.assessments$.next([...assessments]);
    
    this.saveToLocalStorage();
    return assessment;
  }
  
  /**
   * Update assessment locally
   */
  updateLocalAssessment(assessment: FarmAssessment): void {
    const assessments = this.assessments$.value;
    const index = assessments.findIndex(a => a.localId === assessment.localId);
    
    if (index > -1) {
      assessments[index] = assessment;
      this.assessments$.next([...assessments]);
      this.saveToLocalStorage();
    }
  }
  
  /**
   * Delete assessment locally
   */
  deleteLocalAssessment(localId: string): void {
    const assessments = this.assessments$.value;
    const filtered = assessments.filter(a => a.localId !== localId);
    this.assessments$.next(filtered);
    this.saveToLocalStorage();
  }
  
  /**
   * Sync local assessments to server
   */
  syncToServer(): Observable<FarmAssessment[]> {
    this.syncInProgress$.next(true);
    
    const unsyncedAssessments = this.assessments$.value.filter(a => !a.isSynced);
    
    if (unsyncedAssessments.length === 0) {
      this.syncInProgress$.next(false);
      return new Observable(observer => {
        observer.next([]);
        observer.complete();
      });
    }
    
    return this.http.post<FarmAssessment[]>(`${this.apiUrl}/sync`, unsyncedAssessments)
      .pipe(
        tap((syncedAssessments: FarmAssessment[]) => {
          // Mark assessments as synced
          const assessments = this.assessments$.value;
          syncedAssessments.forEach(synced => {
            const index = assessments.findIndex(a => a.localId === synced.localId);
            if (index > -1) {
              assessments[index].isSynced = true;
              assessments[index].id = synced.id;
            }
          });
          this.assessments$.next([...assessments]);
          this.saveToLocalStorage();
          this.syncInProgress$.next(false);
        }),
        catchError(error => {
          console.error('Sync error:', error);
          this.syncInProgress$.next(false);
          return throwError(() => error);
        })
      );
  }
  
  /**
   * Check if sync is in progress
   */
  isSyncInProgress(): Observable<boolean> {
    return this.syncInProgress$.asObservable();
  }
  
  /**
   * Save to local storage
   */
  private saveToLocalStorage(): void {
    const assessments = this.assessments$.value;
    localStorage.setItem('farmAssessments', JSON.stringify(assessments));
  }
  
  /**
   * Load from local storage
   */
  private loadLocalAssessments(): void {
    const stored = localStorage.getItem('farmAssessments');
    if (stored) {
      try {
        const assessments = JSON.parse(stored);
        // Convert date strings back to Date objects
        const parsed = assessments.map((a: any) => ({
          ...a,
          assessmentDate: new Date(a.assessmentDate)
        }));
        this.assessments$.next(parsed);
      } catch (e) {
        console.error('Error loading assessments from storage:', e);
      }
    }
  }
  
  /**
   * Upload photo for assessment
   */
  uploadPhoto(assessmentId: number, file: File): Observable<{ filePath: string }> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<{ filePath: string }>(`${this.apiUrl}/${assessmentId}/photo`, formData);
  }

  /**
   * Test API connection
   */
  testConnection(): Observable<any> {
    return this.http.get(`${this.apiUrl}`, { 
      responseType: 'json',
      reportProgress: false
    }).pipe(
      timeout(5000),
      catchError(error => {
        console.warn('API connection test failed:', error);
        return throwError(() => error);
      })
    );
  }
}
