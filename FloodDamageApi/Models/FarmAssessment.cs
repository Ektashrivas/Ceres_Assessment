using System;
using System.Collections.Generic;

namespace FloodDamageApi.Models
{
    /// <summary>
    /// Represents a flood damage assessment for a chicken farm
    /// </summary>
    public class FarmAssessment
    {
        public int Id { get; set; }
        
        /// <summary>
        /// Farm name or identifier
        /// </summary>
        public string? FarmName { get; set; }
        
        /// <summary>
        /// Physical address of the farm
        /// </summary>
        public string? Address { get; set; }
        
        /// <summary>
        /// Latitude coordinate
        /// </summary>
        public double Latitude { get; set; }
        
        /// <summary>
        /// Longitude coordinate
        /// </summary>
        public double Longitude { get; set; }
        
        /// <summary>
        /// Condition of the farm: Good, Moderate, or Bad
        /// </summary>
        public FarmCondition Condition { get; set; }
        
        /// <summary>
        /// Total number of chickens at the farm
        /// </summary>
        public int TotalChickens { get; set; }
        
        /// <summary>
        /// Number of chickens lost due to flood
        /// </summary>
        public int ChickensLost { get; set; }
        
        /// <summary>
        /// Additional notes about the damage assessment
        /// </summary>
        public string? Notes { get; set; }
        
        /// <summary>
        /// Date and time of assessment
        /// </summary>
        public DateTime AssessmentDate { get; set; }
        
        /// <summary>
        /// List of photo URLs or file paths
        /// </summary>
        public List<string> PhotoUrls { get; set; } = new List<string>();
        
        /// <summary>
        /// Indicates if assessment has been synced to server
        /// </summary>
        public bool IsSynced { get; set; }
        
        /// <summary>
        /// Local ID for offline sync tracking
        /// </summary>
        public string? LocalId { get; set; }
    }
    
    /// <summary>
    /// Enumeration for farm condition levels
    /// </summary>
    public enum FarmCondition
    {
        Good,
        Moderate,
        Bad
    }
}
