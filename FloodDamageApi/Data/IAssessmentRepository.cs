using FloodDamageApi.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace FloodDamageApi.Data
{
    /// <summary>
    /// Repository interface for FarmAssessment data operations
    /// </summary>
    public interface IAssessmentRepository
    {
        Task<IEnumerable<FarmAssessment>> GetAllAssessmentsAsync();
        Task<FarmAssessment?> GetAssessmentByIdAsync(int id);
        Task<FarmAssessment> AddAssessmentAsync(FarmAssessment assessment);
        Task UpdateAssessmentAsync(FarmAssessment assessment);
        Task DeleteAssessmentAsync(int id);
    }
}
