using FloodDamageApi.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace FloodDamageApi.Data
{
    /// <summary>
    /// In-memory repository implementation for assessments
    /// In production, this would connect to a database
    /// </summary>
    public class AssessmentRepository : IAssessmentRepository
    {
        // In-memory storage for demonstration
        private static List<FarmAssessment> _assessments = new List<FarmAssessment>();
        private static int _nextId = 1;
        
        public Task<IEnumerable<FarmAssessment>> GetAllAssessmentsAsync()
        {
            return Task.FromResult(_assessments.AsEnumerable());
        }
        
        public Task<FarmAssessment?> GetAssessmentByIdAsync(int id)
        {
            var assessment = _assessments.FirstOrDefault(a => a.Id == id);
            return Task.FromResult<FarmAssessment?>(assessment);
        }
        
        public Task<FarmAssessment> AddAssessmentAsync(FarmAssessment assessment)
        {
            if (assessment.Id == 0)
            {
                assessment.Id = _nextId++;
            }
            
            if (assessment.AssessmentDate == default)
            {
                assessment.AssessmentDate = DateTime.UtcNow;
            }
            
            _assessments.Add(assessment);
            return Task.FromResult(assessment);
        }
        
        public Task UpdateAssessmentAsync(FarmAssessment assessment)
        {
            var existingAssessment = _assessments.FirstOrDefault(a => a.Id == assessment.Id);
            if (existingAssessment != null)
            {
                existingAssessment.FarmName = assessment.FarmName;
                existingAssessment.Address = assessment.Address;
                existingAssessment.Latitude = assessment.Latitude;
                existingAssessment.Longitude = assessment.Longitude;
                existingAssessment.Condition = assessment.Condition;
                existingAssessment.TotalChickens = assessment.TotalChickens;
                existingAssessment.ChickensLost = assessment.ChickensLost;
                existingAssessment.Notes = assessment.Notes;
                existingAssessment.PhotoUrls = assessment.PhotoUrls;
                existingAssessment.IsSynced = assessment.IsSynced;
            }
            return Task.CompletedTask;
        }
        
        public Task DeleteAssessmentAsync(int id)
        {
            var assessment = _assessments.FirstOrDefault(a => a.Id == id);
            if (assessment != null)
            {
                _assessments.Remove(assessment);
            }
            return Task.CompletedTask;
        }
    }
}
