/**
 * Represents a flood damage assessment for a chicken farm
 */
export interface FarmAssessment {
  id?: number;
  farmName: string;
  address: string;
  latitude: number;
  longitude: number;
  condition: FarmCondition;
  totalChickens: number;
  chickensLost?: number;
  notes?: string;
  assessmentDate: Date;
  photoUrls: string[];
  isSynced: boolean;
  localId?: string;
}

/**
 * Enumeration for farm condition levels
 */
export enum FarmCondition {
  Good = 'Good',
  Moderate = 'Moderate',
  Bad = 'Bad'
}
