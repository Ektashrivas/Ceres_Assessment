# Quick Start Guide

Get the Flood Damage Assessment app running in 5 minutes.

## Prerequisites Check

```bash
# Verify .NET SDK
dotnet --version
# Output should be: 8.0.0 or higher (preferably 9.0+)

# Verify Node.js
node --version
# Output should be: v20.0.0 or higher (preferably v22+)

npm --version
# Output should be: npm 10.0.0 or higher
```

## 1. Start Backend API (Terminal 1)

```bash
cd c:\Symplr\Learning\Ceres\FloodDamageApi
dotnet run
```

Expected output:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
      Now listening on: https://localhost:5001
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to quit.
```

**API is ready at:** `http://localhost:5000`  
**Swagger docs:** `https://localhost:5001/swagger`

## 2. Start Frontend (Terminal 2)

```bash
cd c:\Symplr\Learning\Ceres\FloodDamageClient
npm install  # First time only
npm start
```

Expected output:
```
✔ Compiled successfully.
✔ Compiled app shell

**SUCCESS** The application is now available at http://localhost:4200/
```

## 3. Open Application

1. Open browser to: **http://localhost:4200**
2. Click "+ New Assessment"
3. Fill out the form
4. Click "Save Assessment"

## What to Try

### Test Offline Mode
1. Create an assessment form
2. Open DevTools (F12) → Network tab
3. Set throttling to "Offline"
4. Try to sync - should show offline message
5. Set back to "Online"
6. Click "Sync Now" - assessment syncs to server

### Test Location Auto-detect
1. Click "Get Current Location" button
2. Browser will ask for permission
3. Latitude/Longitude auto-fills

### Test Photo Upload
1. Click "Select Photos from Device"
2. Choose up to 5 images
3. Photos preview below
4. Can click × to remove any photo

## Project Structure

```
FloodDamageApi/           ← Backend (.NET Core)
├── Controllers/          ← API endpoints
├── Models/              ← Data models
├── Data/                ← Database layer
└── Program.cs           ← Startup config

FloodDamageClient/        ← Frontend (Angular)
├── src/app/
│   ├── components/      ← UI components
│   ├── services/        ← API communication
│   └── models/          ← TypeScript models
└── package.json         ← Dependencies
```

## Common Issues

### Port Already in Use
```bash
# Backend on different port
dotnet run --urls="http://localhost:5050"

# Frontend on different port
npm start -- --port 4201
```

### Module Not Found Errors
```bash
# Frontend - reinstall dependencies
cd FloodDamageClient
rm -rf node_modules package-lock.json
npm install
npm start
```

### CORS Errors in Console
- Make sure backend is running on `localhost:5000`
- Backend has CORS enabled for `localhost:4200`

### GPS Not Working
- Browser requires HTTPS or localhost
- Check browser location permissions
- Use manual coordinate entry as fallback

## Development Tips

### Hot Reload
- **Backend**: Changes require restart (`Ctrl+C` then `dotnet run`)
- **Frontend**: Changes auto-reload in browser

### Debug Backend
```bash
# In VS Code, use C# debugger
# Or add debug output:
Console.WriteLine($"Debug: {variable}");
```

### Debug Frontend
- Open browser DevTools (F12)
- Sources tab to set breakpoints
- Console tab for logs

### API Testing
```bash
# Using curl to test endpoints

# Get all assessments
curl http://localhost:5000/api/assessments

# Create assessment
curl -X POST http://localhost:5000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "farmName": "Test Farm",
    "address": "123 Farm St",
    "latitude": 35.7796,
    "longitude": -78.6382,
    "condition": 0,
    "totalChickens": 1000
  }'
```

## Next Steps

1. **For Development**
   - Read full [README.md](./README.md) for architecture details
   - Review component code in `FloodDamageClient/src/app/components/`
   - Check API endpoints in `FloodDamageApi/Controllers/AssessmentsController.cs`

2. **For Production**
   - Add database integration (SQL Server/PostgreSQL)
   - Implement authentication/authorization
   - Configure HTTPS certificates
   - Set up deployment pipeline

3. **For Enhancement**
   - Add assessment templates
   - Implement data export (PDF/Excel)
   - Build admin dashboard
   - Add mobile app versions

## Support

For detailed documentation, see [README.md](./README.md)

Enjoy building! 🌾
