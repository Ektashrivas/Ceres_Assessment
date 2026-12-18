import { Injectable } from '@angular/core';

export type DamageSeverity = 'Low' | 'Medium' | 'High';

export interface SeverityResult {
  severity: DamageSeverity;
  percentage: number;
  color: string;
  badgeClass: string;
}

@Injectable({
  providedIn: 'root'
})
export class DamageSeverityService {
  
  /**
   * Calculate damage severity based on chickens lost
   * @param chickensLost - Number of chickens lost
   * @param totalChickens - Total number of chickens
   * @returns SeverityResult object with severity, percentage, color, and badge class
   */
  calculateSeverity(chickensLost: number, totalChickens: number): SeverityResult {
    if (totalChickens === 0 || chickensLost === 0) {
      return {
        severity: 'Low',
        percentage: 0,
        color: '#27ae60',
        badgeClass: 'badge-low'
      };
    }
    
    const damagePercentage = (chickensLost / totalChickens) * 100;
    
    let severity: DamageSeverity;
    let color: string;
    let badgeClass: string;
    
    if (damagePercentage < 10) {
      severity = 'Low';
      color = '#27ae60'; // Green
      badgeClass = 'badge-low';
    } else if (damagePercentage < 30) {
      severity = 'Medium';
      color = '#f39c12'; // Orange
      badgeClass = 'badge-medium';
    } else {
      severity = 'High';
      color = '#e74c3c'; // Red
      badgeClass = 'badge-high';
    }
    
    return {
      severity,
      percentage: damagePercentage,
      color,
      badgeClass
    };
  }
  
  /**
   * Get severity icon based on severity level
   */
  getSeverityIcon(severity: DamageSeverity): string {
    switch (severity) {
      case 'Low':
        return '✓';
      case 'Medium':
        return '⚠';
      case 'High':
        return '✕';
      default:
        return '?';
    }
  }
  
  /**
   * Get severity description
   */
  getSeverityDescription(severity: DamageSeverity): string {
    switch (severity) {
      case 'Low':
        return 'Minimal damage, most chickens survived';
      case 'Medium':
        return 'Moderate damage, significant losses';
      case 'High':
        return 'Severe damage, majority of chickens lost';
      default:
        return 'Unknown';
    }
  }
}
