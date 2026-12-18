using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using FloodDamageApi.Models;
using FloodDamageApi.Data;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace FloodDamageApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]  // Require authentication for all endpoints
    public class AssessmentsController : ControllerBase
    {
        private readonly IAssessmentRepository _repository;
        
        public AssessmentsController(IAssessmentRepository repository)
        {
            _repository = repository;
        }
        
        /// <summary>
        /// Get all assessments (Authorized)
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FarmAssessment>>> GetAssessments()
        {
            var assessments = await _repository.GetAllAssessmentsAsync();
            return Ok(assessments);
        }
        
        /// <summary>
        /// Get assessment by ID (Authorized)
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<FarmAssessment>> GetAssessment(int id)
        {
            var assessment = await _repository.GetAssessmentByIdAsync(id);
            if (assessment == null)
            {
                return NotFound();
            }
            return Ok(assessment);
        }
        
        /// <summary>
        /// Create a new assessment (Authorized)
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<FarmAssessment>> CreateAssessment(FarmAssessment assessment)
        {
            var createdAssessment = await _repository.AddAssessmentAsync(assessment);
            return CreatedAtAction(nameof(GetAssessment), new { id = createdAssessment.Id }, createdAssessment);
        }
        
        /// <summary>
        /// Update an existing assessment (Authorized)
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAssessment(int id, FarmAssessment assessment)
        {
            if (id != assessment.Id)
            {
                return BadRequest();
            }
            
            await _repository.UpdateAssessmentAsync(assessment);
            return NoContent();
        }
        
        /// <summary>
        /// Delete an assessment (Authorized)
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAssessment(int id)
        {
            await _repository.DeleteAssessmentAsync(id);
            return NoContent();
        }
        
        /// <summary>
        /// Sync assessments (Authorized - for offline support)
        /// Receives local assessments from mobile client and syncs them
        /// </summary>
        [HttpPost("sync")]
        public async Task<ActionResult<List<FarmAssessment>>> SyncAssessments([FromBody] List<FarmAssessment> assessments)
        {
            if (assessments == null || assessments.Count == 0)
            {
                return BadRequest("No assessments to sync");
            }
            
            var syncedAssessments = new List<FarmAssessment>();
            foreach (var assessment in assessments)
            {
                assessment.IsSynced = true;
                var synced = await _repository.AddAssessmentAsync(assessment);
                syncedAssessments.Add(synced);
            }
            
            return Ok(syncedAssessments);
        }
        
        /// <summary>
        /// Upload a photo for an assessment (Authorized)
        /// </summary>
        [HttpPost("{id}/photo")]
        public async Task<IActionResult> UploadPhoto(int id, IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded");
            }
            
            // Save file to disk or cloud storage
            var fileName = $"{id}_{DateTime.UtcNow.Ticks}_{file.FileName}";
            var filePath = Path.Combine("uploads", fileName);
            
            Directory.CreateDirectory("uploads");
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            
            // Update assessment with photo URL
            var assessment = await _repository.GetAssessmentByIdAsync(id);
            if (assessment != null)
            {
                assessment.PhotoUrls.Add($"/uploads/{fileName}");
                await _repository.UpdateAssessmentAsync(assessment);
            }
            
            return Ok(new { filePath = $"/uploads/{fileName}" });
        }
    }
}
