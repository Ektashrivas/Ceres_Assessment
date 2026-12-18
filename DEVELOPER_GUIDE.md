# Developer Guide

Extended documentation for developers building on this application.

## Project Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Browser (Angular)                  │
│  ┌────────────────────────────────────────────────┐  │
│  │  Components: Assessment Form / List            │  │
│  │  Service: AssessmentService                    │  │
│  │  LocalStorage: Assessment Data                 │  │
│  └────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
              ↕ HTTP (REST API)
┌─────────────────────────────────────────────────────┐
│            .NET Core API (localhost:5000)             │
│  ┌────────────────────────────────────────────────┐  │
│  │  Controllers: AssessmentsController             │  │
│  │  Repository: AssessmentRepository               │  │
│  │  Models: FarmAssessment                         │  │
│  │  Storage: In-Memory (Ready for DB)              │  │
│  └────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Common Development Tasks

### 1. Add a New Form Field

#### Step 1: Update the Model
```csharp
// FloodDamageApi/Models/FarmAssessment.cs
public string? WaterDepthCm { get; set; }  // New field
```

#### Step 2: Update Angular Model
```typescript
// FloodDamageClient/src/app/models/farm-assessment.model.ts
export interface FarmAssessment {
  // ... existing fields
  waterDepthCm?: number;
}
```

#### Step 3: Add to Form Group
```typescript
// assessment-form.component.ts
this.form = this.formBuilder.group({
  // ... existing
  waterDepthCm: ['', [Validators.min(0), Validators.max(500)]],
});
```

#### Step 4: Add to Template
```html
<!-- assessment-form.component.html -->
<div class="form-group">
  <label for="waterDepthCm">Water Depth (cm)</label>
  <input 
    type="number" 
    id="waterDepthCm" 
    formControlName="waterDepthCm"
    min="0" 
    max="500"
    class="form-control">
</div>
```

#### Step 5: Update Service
```typescript
// In assessment.service.ts, add to updateLocalAssessment
assessment.waterDepthCm = /* ... */;
```

### 2. Add a New Status or Enum

#### Step 1: Update Backend Enum
```csharp
// FloodDamageApi/Models/FarmAssessment.cs
public enum DamageType
{
    None,
    Water,
    Structural,
    Mixed
}

public DamageType? DamageType { get; set; }
```

#### Step 2: Update Angular Enum
```typescript
// assessment-form.component.ts
export enum DamageType {
  None = 'None',
  Water = 'Water',
  Structural = 'Structural',
  Mixed = 'Mixed'
}

damageTypes = Object.values(DamageType);
```

#### Step 3: Use in Template
```html
<select formControlName="damageType" class="form-control">
  <option *ngFor="let type of damageTypes" [value]="type">
    {{ type }}
  </option>
</select>
```

### 3. Add API Error Handling

```typescript
// assessment.service.ts
syncToServer(): Observable<FarmAssessment[]> {
  return this.http.post<FarmAssessment[]>(`${this.apiUrl}/sync`, data)
    .pipe(
      tap((result) => {
        // Success logic
      }),
      catchError((error) => {
        // Handle specific errors
        if (error.status === 400) {
          console.error('Bad request:', error.error.message);
        } else if (error.status === 500) {
          console.error('Server error:', error.error.message);
        }
        
        // Re-throw to component
        return throwError(() => error);
      })
    );
}
```

### 4. Add Server-Side Validation

```csharp
// FloodDamageApi/Controllers/AssessmentsController.cs
[HttpPost]
public async Task<ActionResult<FarmAssessment>> CreateAssessment(FarmAssessment assessment)
{
    // Validate required fields
    if (string.IsNullOrWhiteSpace(assessment.FarmName))
        return BadRequest("Farm name is required");
    
    if (string.IsNullOrWhiteSpace(assessment.Address))
        return BadRequest("Address is required");
    
    // Validate coordinate ranges
    if (assessment.Latitude < -90 || assessment.Latitude > 90)
        return BadRequest("Invalid latitude");
    
    if (assessment.Longitude < -180 || assessment.Longitude > 180)
        return BadRequest("Invalid longitude");
    
    // Business logic validation
    if (assessment.ChickensLost > assessment.TotalChickens)
        return BadRequest("Chickens lost cannot exceed total");
    
    var createdAssessment = await _repository.AddAssessmentAsync(assessment);
    return CreatedAtAction(nameof(GetAssessment), new { id = createdAssessment.Id }, createdAssessment);
}
```

### 5. Connect to a Database

#### Step 1: Add Entity Framework Core
```bash
cd FloodDamageApi
dotnet add package Microsoft.EntityFrameworkCore
dotnet add package Microsoft.EntityFrameworkCore.SqlServer
dotnet add package Microsoft.EntityFrameworkCore.Tools
```

#### Step 2: Create DbContext
```csharp
// FloodDamageApi/Data/AssessmentContext.cs
using Microsoft.EntityFrameworkCore;
using FloodDamageApi.Models;

public class AssessmentContext : DbContext
{
    public AssessmentContext(DbContextOptions<AssessmentContext> options)
        : base(options)
    {
    }
    
    public DbSet<FarmAssessment> Assessments { get; set; }
}
```

#### Step 3: Update Program.cs
```csharp
// FloodDamageApi/Program.cs
builder.Services.AddDbContext<AssessmentContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Replace in-memory with EF repository
builder.Services.AddScoped<IAssessmentRepository, EfAssessmentRepository>();
```

#### Step 4: Create New Repository Implementation
```csharp
// FloodDamageApi/Data/EfAssessmentRepository.cs
public class EfAssessmentRepository : IAssessmentRepository
{
    private readonly AssessmentContext _context;
    
    public EfAssessmentRepository(AssessmentContext context)
    {
        _context = context;
    }
    
    public async Task<IEnumerable<FarmAssessment>> GetAllAssessmentsAsync()
    {
        return await _context.Assessments.ToListAsync();
    }
    
    // ... implement other methods
}
```

#### Step 5: Create and Run Migration
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### 6. Add Authentication

#### Step 1: Add JWT NuGet Package
```bash
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

#### Step 2: Create Auth Service
```csharp
// FloodDamageApi/Services/AuthService.cs
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;

public class AuthService
{
    private readonly IConfiguration _config;
    
    public string GenerateToken(string userId)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_config["Jwt:Secret"]);
        
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId)
            }),
            Expires = DateTime.UtcNow.AddHours(24),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key), 
                SecurityAlgorithms.HmacSha256Signature)
        };
        
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
```

#### Step 3: Update Program.cs
```csharp
var key = Encoding.ASCII.GetBytes(builder.Configuration["Jwt:Secret"]);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

app.UseAuthentication();
app.UseAuthorization();
```

#### Step 4: Add Angular HTTP Interceptor
```typescript
// FloodDamageClient/src/app/interceptors/auth.interceptor.ts
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('authToken');
    
    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    
    return next.handle(req);
  }
}
```

### 7. Add Logging

#### Backend
```csharp
// In Program.cs
builder.Services.AddLogging(configure =>
{
    configure.AddConsole();
    configure.AddDebug();
});

// In controller
private readonly ILogger<AssessmentsController> _logger;

[HttpPost]
public async Task<ActionResult<FarmAssessment>> CreateAssessment(FarmAssessment assessment)
{
    _logger.LogInformation($"Creating assessment for farm: {assessment.FarmName}");
    // ... rest of method
}
```

#### Frontend
```typescript
// assessment.service.ts
constructor(private http: HttpClient, private logger: LoggerService) {}

createLocalAssessment(assessment: FarmAssessment): FarmAssessment {
    this.logger.info('Creating local assessment', assessment);
    // ... rest of method
}
```

### 8. Customize Styling

#### Change Primary Color
```css
/* src/styles.css */
:root {
  --primary-color: #27ae60;
  --secondary-color: #3498db;
  --danger-color: #e74c3c;
}

.btn-primary {
  background-color: var(--primary-color);
}
```

#### Add Custom Theme
```css
/* assessment-form.component.css */
.form-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
}
```

## Testing

### Backend Unit Tests

```csharp
// FloodDamageApi.Tests/AssessmentRepositoryTests.cs
using Xunit;

public class AssessmentRepositoryTests
{
    [Fact]
    public async Task AddAssessment_ShouldReturnAddedAssessment()
    {
        // Arrange
        var repo = new AssessmentRepository();
        var assessment = new FarmAssessment 
        { 
            FarmName = "Test Farm",
            Address = "123 Test St"
        };
        
        // Act
        var result = await repo.AddAssessmentAsync(assessment);
        
        // Assert
        Assert.NotNull(result);
        Assert.True(result.Id > 0);
    }
}
```

### Frontend Unit Tests

```typescript
// FloodDamageClient/src/app/services/assessment.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { AssessmentService } from './assessment.service';

describe('AssessmentService', () => {
  let service: AssessmentService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssessmentService);
  });
  
  it('should create local assessment', () => {
    const assessment: FarmAssessment = {
      farmName: 'Test Farm',
      address: '123 Test St',
      latitude: 35.7796,
      longitude: -78.6382,
      condition: FarmCondition.Good,
      totalChickens: 1000,
      photoUrls: [],
      isSynced: false,
      assessmentDate: new Date()
    };
    
    const result = service.createLocalAssessment(assessment);
    expect(result.localId).toBeDefined();
  });
});
```

## Debugging

### Backend Debugging in VS Code

1. Install C# extension
2. Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": ".NET Core Launch",
      "type": "coreclr",
      "request": "launch",
      "program": "${workspaceFolder}/FloodDamageApi/bin/Debug/net9.0/FloodDamageApi.dll",
      "args": [],
      "cwd": "${workspaceFolder}/FloodDamageApi",
      "preLaunchTask": "build"
    }
  ]
}
```

### Frontend Debugging

1. Open DevTools (F12)
2. Set breakpoints in Sources tab
3. Step through code with debugger controls
4. Use console for quick checks

## Performance Optimization

### Frontend
- Lazy load components: `loadComponent: () => import('...')`
- Use `OnPush` change detection: `changeDetection: ChangeDetectionStrategy.OnPush`
- Unsubscribe from observables: `unsubscribe()` or `takeUntil()`

### Backend
- Use async/await properly
- Cache frequent queries
- Index database columns
- Use pagination for large result sets

## Deployment

### Docker

```dockerfile
# Backend
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY . .
RUN dotnet build
EXPOSE 5000
CMD ["dotnet", "run"]
```

### Azure

```bash
# Deploy to Azure App Service
dotnet publish -c Release
az webapp up --name <app-name> --resource-group <rg>
```

## Resources

- [Angular Documentation](https://angular.io/docs)
- [.NET Core Documentation](https://docs.microsoft.com/dotnet/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Entity Framework Core](https://docs.microsoft.com/ef/core/)
- [JWT Authentication](https://jwt.io/)

---

Happy coding! 🚀
