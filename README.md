# AI-Assisted Task Management System

A full-stack task management application built as a Proof of Concept (POC) project, demonstrating modern web development practices with AI-assisted development tools.

## 📋 Project Overview

This project is a comprehensive task management system that allows users to create, edit, update, and manage tasks with a clean, intuitive interface. The system implements a RESTful API architecture with a React frontend and ASP.NET Core backend, connected to a MySQL database.

**Key Highlights:**
Full CRUD operations with database persistence
Status workflow management (New → In Progress → Completed)
Real-time dashboard statistics
Soft delete functionality
Responsive UI with modern design patterns
Complete API documentation via Swagger

## Tech Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Frontend Framework** | React | 18.3.1 | UI library |
| **Frontend Build Tool** | Vite | 5.4.19 | Build tool and dev server |
| **Frontend UI Framework** | Lovable.dev (shadcn/ui) | Latest | Component library |
| **Frontend Form Handling** | React Hook Form | 7.61.1 | Form state management |
| **Frontend Validation** | Zod | 3.25.76 | Schema validation |
| **Frontend Styling** | Tailwind CSS | 3.4.17 | Utility-first CSS |
| **Backend Framework** | ASP.NET Core | 8.0 | Web API framework |
| **ORM** | Entity Framework Core | 8.0.2 | Database access layer |
| **Database Provider** | Pomelo.EntityFrameworkCore.MySql | 8.0.2 | MySQL EF Core provider |
| **Database** | MySQL | 8.0+ | Relational database |
| **API Documentation** | Swagger (Swashbuckle) | 6.5.0 | API documentation |
| **Development IDE** | Cursor AI | Latest | AI-powered code editor |
| **Frontend Platform** | Lovable.dev | Latest | AI-assisted UI development |

---

## Features Implemented

### Core Functionality

1. **Create Task**
   - Form-based task creation with validation
   - All required fields: Title, Description, Priority, Status, Assigned To, Due Date
   - Real-time form validation using Zod schemas
   - Database persistence via REST API

2. **Edit Task**
   - Inline editing with pre-populated form
   - Update all task fields
   - Status transition validation
   - Optimistic UI updates with error rollback

3. **Update Task Status**
   - One-way status transitions: New → In Progress → Completed
   - Backend-enforced transition rules
   - UI dropdown restricts invalid transitions
   - Real-time status updates

4. **View Task List**
   - Table-based task display
   - Search functionality (by title)
   - Filter by status and priority
   - Excludes soft-deleted tasks
   - Responsive design

5. **Soft Delete Task**
   - Delete button with confirmation
   - Sets `IsDeleted` flag in database
   - Tasks remain in database but hidden from UI
   - Can be restored via database query

6. **Dashboard Statistics**
   - **Total Tasks**: Count of all active tasks
   - **Completed Tasks**: Count of tasks with "Completed" status
   - **Pending Tasks**: Count of tasks with status ≠ "Completed"
   - Real-time updates on task changes

---

## Project Architecture

### Folder Structure

```
AI-Assisted Task Management System/
│
├── TaskManagementAPI/                 # Backend (ASP.NET Core 8)
│   ├── Controllers/
│   │   ├── TasksController.cs        # Task CRUD endpoints
│   │   └── HealthController.cs        # Health check endpoint
│   ├── Models/
│   │   └── TaskItem.cs               # Task entity model
│   ├── Data/
│   │   └── AppDbContext.cs           # EF Core DbContext
│   ├── Migrations/                    # Database migrations
│   │   └── 20260204084100_InitialCreate.cs
│   ├── Properties/
│   │   └── launchSettings.json       # Launch configuration
│   ├── Program.cs                     # Application entry point
│   ├── appsettings.json              # Configuration
│   └── TaskManagementAPI.csproj      # Project file
│
└── TaskManagementUI/                  # Frontend (React + Vite)
    ├── src/
    │   ├── components/
    │   │   ├── dashboard/
    │   │   │   ├── TaskForm.tsx      # Create/Edit form
    │   │   │   ├── TaskTable.tsx     # Task list table
    │   │   │   ├── SummaryCard.tsx    # Dashboard cards
    │   │   │   ├── SearchFilters.tsx # Search & filters
    │   │   │   ├── StatusBadge.tsx   # Status display
    │   │   │   └── PriorityBadge.tsx # Priority display
    │   │   └── ui/                    # shadcn/ui components
    │   ├── pages/
    │   │   └── Index.tsx             # Main dashboard page
    │   ├── types/
    │   │   └── task.ts               # TypeScript types
    │   ├── hooks/
    │   │   └── use-toast.ts          # Toast notifications
    │   └── lib/
    │       └── utils.ts              # Utility functions
    ├── package.json                   # Dependencies
    └── vite.config.ts                # Vite configuration
```

### Architecture Pattern

- **Frontend**: Component-based architecture with React hooks
- **Backend**: RESTful API with Controller-Service-Repository pattern (simplified)
- **Database**: Code-First approach with Entity Framework Core migrations
- **Communication**: HTTP/REST with JSON payloads

---

##  Setup Instructions

### Prerequisites

- **.NET SDK 8.0** or later
- **Node.js 18+** and npm
- **MySQL Server 8.0+** (running locally or remote)
- **Git** (for cloning the repository)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd TaskManagementAPI
   ```

2. **Restore NuGet packages:**
   ```bash
   dotnet restore
   ```

3. **Configure database connection:**
   
   Update `appsettings.json` with your MySQL connection string:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "server=localhost;port=3306;database=TaskDB;user=root;password=YOUR_PASSWORD;"
     }
   }
   ```

4. **Create database migrations:**
   ```bash
   dotnet ef migrations add InitialCreate
   ```

5. **Apply migrations to database:**
   ```bash
   dotnet ef database update
   ```

6. **Run the backend:**
   ```bash
   dotnet run
   ```

   The API will be available at:
   - **HTTP**: `http://localhost:5025`
   - **Swagger UI**: `http://localhost:5025/swagger`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd TaskManagementUI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure API URL (if needed):**
   
   Update `src/pages/Index.tsx` line 14 if your backend runs on a different port:
   ```typescript
   const API_BASE_URL = 'http://localhost:5025';
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at:
   - **Local**: `http://localhost:8080` (or next available port)
   - **Network**: Check terminal output for network URL

### Verify Installation

1. **Backend Health Check:**
   - Open browser: `http://localhost:5025/api/health`
   - Should return: `{"status":"ok","message":"API is running",...}`

2. **Swagger Documentation:**
   - Open browser: `http://localhost:5025/swagger`
   - Should display API documentation

3. **Frontend:**
   - Open browser: `http://localhost:8080` (or port shown in terminal)
   - Should display the task management dashboard

---

##  AI Tool Usage Documentation

This project was developed using multiple AI-assisted tools. Below is a detailed breakdown of prompts used, what worked well, what needed fixes, and manual interventions.

###  Lovable.dev Prompts

#### Prompt 1: Initial UI Setup
**Prompt:**
```
Create a task management dashboard with:
- Summary cards showing Total, Completed, and Pending tasks
- Task table with columns: Title, Priority, Status, Assigned To, Due Date
- Search and filter functionality
- Create task button
- Modern, clean UI using shadcn/ui components
```

**What AI Generated Well:**
-  Complete component structure (SummaryCard, TaskTable, SearchFilters)
-  Proper TypeScript types and interfaces
-  Responsive grid layout
-  shadcn/ui component integration
-  Tailwind CSS styling

**What Was Incorrect/Missing:**
-  No API integration (used mock data only)
-  No form validation
-  No error handling
-  Status transitions not enforced

**What I Fixed/Refactored:**
-  Integrated REST API calls (`fetch` to backend)
-  Added Zod schema validation for forms
-  Implemented comprehensive error handling with toast notifications
-  Added status transition validation (New → In Progress → Completed)
-  Connected to MySQL database via backend API

#### Prompt 2: Task Form Component
**Prompt:**
```
Create a modal form for creating and editing tasks with fields:
Title (required), Description, Priority (dropdown), Status (dropdown), 
Assigned To (required), Due Date (date picker). Use react-hook-form 
and zod validation.
```

**What AI Generated Well:**
- Complete form structure with all fields
- React Hook Form integration
- Zod validation schema
- Date picker component
- Modal/dialog implementation

**What Was Incorrect/Missing:**
-  No backend API integration
-  Status dropdown showed all options (no transition rules)
-  No error handling for API failures
-  Form didn't close after submission

**What I Fixed/Refactored:**
-  Connected form submission to `POST /api/tasks` and `PUT /api/tasks/{id}`
-  Implemented status transition rules in dropdown (restrict invalid transitions)
-  Added error handling with user-friendly messages
-  Fixed form close behavior after successful submission
-  Added loading states and optimistic updates

---

###  Cursor AI Prompts

#### Prompt 1: Backend API Setup
**Prompt:**
```
Create an ASP.NET Core 8 Web API with:
- Task CRUD endpoints (GET, POST, PUT, DELETE)
- Entity Framework Core with MySQL
- Code-First migrations
- Swagger documentation
- CORS configuration for frontend
```

**What AI Generated Well:**
-  Complete controller structure with all CRUD endpoints
-  Entity Framework DbContext setup
-  TaskItem model with all required fields
-  Swagger configuration
-  Basic CORS setup

**What Was Incorrect/Missing:**
-  CORS only allowed port 5173 (frontend runs on 8080)
-  No DTOs (used TaskItem directly in requests)
-  No status transition validation
-  No error handling for database operations
-  Missing health check endpoint

**What I Fixed/Refactored:**
-  Updated CORS to allow all localhost ports in development
-  Created DTOs (CreateTaskRequest, UpdateTaskRequest) to prevent Id manipulation
-  Implemented status transition validation (IsValidTransition method)
-  Added try-catch blocks with proper error responses
-  Created HealthController for API health checks
-  Fixed HTTPS redirection issues in development

#### Prompt 2: Status Transition Logic
**Prompt:**
```
Implement status transition rules: New → In Progress → Completed.
Prevent invalid transitions like Completed → In Progress.
Add validation in both backend and frontend.
```

**What AI Generated Well:**
-  Backend validation method (IsValidTransition)
-  Status normalization function
-  Basic transition rules

**What Was Incorrect/Missing:**
-  Frontend didn't restrict dropdown options
-  No validation in PUT endpoint (only in PATCH)
-  Error messages not user-friendly

**What I Fixed/Refactored:**
-  Updated TaskTable dropdown to show only valid next statuses
-  Updated TaskForm dropdown with conditional rendering
-  Added status validation to PUT endpoint (edit task)
-  Improved error messages with specific transition violations
-  Added UI feedback (toast notifications) for invalid transitions

#### Prompt 3: Database Connection Issue
**Prompt:**
```
Fix MySQL connection error: "Unable to connect to any of the specified MySQL hosts"
```

**What AI Generated Well:**
- Identified connection string format issues
- Suggested checking MySQL service status

**What Was Incorrect/Missing:**
-  Didn't account for empty password scenario
-  No guidance on MySQL server version compatibility

**What I Fixed/Refactored:**
-  Updated connection string to handle empty password: `password=;`
-  Verified MySQL server version compatibility (8.0+)
-  Added explicit server version in DbContext configuration
-  Tested connection with `dotnet ef database update`

---

###  ChatGPT Prompts

#### Prompt 1: CORS Configuration
**Prompt:**
```
My React frontend (localhost:8080) can't connect to ASP.NET Core API (localhost:5025).
Getting "Failed to fetch" error. How to fix CORS?
```

**What AI Generated Well:**
- Explained CORS middleware order importance
- Provided basic CORS configuration code
- Explained preflight request handling

**What Was Incorrect/Missing:**
-  Only showed single origin (didn't account for port changes)
-  Didn't mention HTTPS redirection conflicts
-  No development vs production distinction

**What I Fixed/Refactored:**
-  Implemented dynamic origin checking for development (allows any localhost port)
-  Disabled HTTPS redirection in development mode
-  Fixed middleware order (CORS before UseHttpsRedirection)
-  Added AllowCredentials() for cookie support
-  Tested with multiple frontend ports

#### Prompt 2: Frontend-Backend Data Mapping
**Prompt:**
```
How to map backend TaskItem (C#) to frontend Task (TypeScript)?
Backend uses enum for Priority (0,1,2) and string for Status.
```

**What AI Generated Well:**
-  Explained type conversion patterns
-  Provided mapping function structure

**What Was Incorrect/Missing:**
-  Didn't handle null/undefined values
-  No date parsing for DueDate
-  Missing status normalization (case-insensitive)

**What I Fixed/Refactored:**
-  Created comprehensive `mapBackendTaskToUi` function
-  Added null coalescing for optional fields (`?? ''`)
-  Proper Date parsing for DueDate field
-  Case-insensitive status mapping ("In Progress" → "in-progress")
-  Priority enum mapping (2 → 'high', 1 → 'medium', 0 → 'low')

---

##  Common Debugging Prompts Used

### Issue 1: Swagger Empty/Not Loading

**Problem:** Swagger UI shows empty page or doesn't load endpoints.

**Debugging Steps:**
```bash
# Check if API is running
curl http://localhost:5025/api/health

# Verify Swagger configuration in Program.cs
# Ensure UseSwagger() and UseSwaggerUI() are called

# Check browser console for errors
# Verify CORS is not blocking Swagger requests
```

**Solution:**
-  Verified `app.UseSwagger()` and `app.UseSwaggerUI()` are in `Program.cs`
-  Confirmed Swagger is only enabled in Development environment
-  Checked that controllers have proper `[ApiController]` and `[Route]` attributes

---

### Issue 2: Failed to Fetch / CORS Error

**Problem:** Frontend shows "Failed to fetch" when calling backend API.

**Debugging Steps:**
```bash
# Check backend is running
curl http://localhost:5025/api/health

# Check CORS headers in browser Network tab
# Look for Access-Control-Allow-Origin header

# Verify frontend API_BASE_URL matches backend port
```

**Solution:**
-  Updated CORS to allow all localhost origins in development
-  Fixed middleware order (CORS before HTTPS redirection)
-  Disabled HTTPS redirection in development
-  Added health check endpoint for connectivity testing
-  Verified API_BASE_URL matches backend port (5025)

---

### Issue 3: MySQL Connection Password Issue

**Problem:** Entity Framework can't connect to MySQL database.

**Error:** `Access denied for user 'root'@'localhost'`

**Debugging Steps:**
```bash
# Test MySQL connection manually
mysql -u root -p

# Check connection string format
# Verify password field (empty password needs password=; not password='')
```

**Solution:**
-  Updated connection string: `password=;` for empty password
-  Verified MySQL server is running: `mysql --version`
-  Tested connection with `dotnet ef database update`
-  Added explicit server version in DbContext: `MySqlServerVersion(new Version(8, 0, 34))`

---

### Issue 4: UI Updates Not Saving to Database

**Problem:** Changes in UI don't persist after page refresh.

**Debugging Steps:**
```bash
# Check browser Network tab for API calls
# Verify PUT/PATCH requests are being sent
# Check backend logs for errors
# Verify database with direct query
```

**Solution:**
-  Discovered frontend was only updating local state (not calling API)
-  Implemented API calls for all CRUD operations:
  - Edit: `PUT /api/tasks/{id}`
  - Status change: `PATCH /api/tasks/{id}/status`
  - Delete: `DELETE /api/tasks/{id}`
-  Added error handling with state reversion on failure
-  Added toast notifications for user feedback
-  Verified database persistence with direct queries

---
## As an optional enhancement, a “Summarize Task” feature was implemented to demonstrate AI-assisted capabilities as permitted in the POC requirements.
## **Prompot**
Create a backend endpoint that generates a concise two-line summary
from a task’s title and description. The logic should simulate AI
summarization without using any external AI APIs.


##  Known Limitations

1. **No User Authentication**
   - All tasks are shared (no user isolation)
   - No login/logout functionality
   - No role-based access control

2. **No Task History/Audit Trail**
   - No tracking of who made changes
   - No timestamp of status changes
   - No change history log

3. **No Pagination**
   - All tasks load at once
   - May be slow with large datasets (>1000 tasks)
   - No infinite scroll or pagination controls

4. **No Task Categories/Tags**
   - Tasks cannot be categorized
   - No tagging system
   - No custom fields

5. **No File Attachments**
   - Tasks cannot have file attachments
   - No image/document support

6. **No Email Notifications**
   - No reminders for due dates
   - No status change notifications
   - No assignment notifications

7. **No Bulk Operations**
   - Cannot select multiple tasks
   - No bulk delete or bulk status update

8. **Limited Search**
   - Search only works on title field
   - No full-text search
   - No search in description

9. **No Export Functionality**
   - Cannot export tasks to CSV/Excel
   - No PDF report generation

10. **Soft Delete Not Reversible via UI**
    - Deleted tasks cannot be restored from UI
    - Requires direct database access to restore

---

##  Conclusion

This project successfully demonstrates a full-stack task management system built with modern technologies and AI-assisted development tools. The application implements all core requirements including CRUD operations, status workflow management, and real-time dashboard statistics.

**Key Achievements:**
-  Complete backend API with Entity Framework Core and MySQL
-  Responsive React frontend with modern UI components
-  Comprehensive error handling and validation
-  Status transition enforcement (backend + frontend)
-  Database persistence with soft delete functionality
-  API documentation via Swagger

**Learning Outcomes:**
- Gained experience with ASP.NET Core 8 Web API development
- Learned Entity Framework Core Code-First migrations
- Practiced React hooks, form handling, and state management
- Understood CORS configuration and API integration
- Explored AI-assisted development workflows
- Developed debugging and problem-solving skills

**Future Enhancements:**
- User authentication and authorization
- Real-time updates with SignalR
- Task categories and tags
- File attachments
- Email notifications
- Advanced search and filtering
- Export functionality
- Mobile app (React Native)

---

##  Author

**Prem Bansal**

*Internship POC Project - AI-Assisted Task Management System*

---

## License

This project is created strictly as a Proof of Concept (POC) for evaluation purposes.
All rights are reserved. The code is not licensed for commercial use, redistribution,
or modification without explicit permission.


---

##  Acknowledgments

- **Lovable.dev** - For AI-assisted UI component generation
- **Cursor AI** - For intelligent code completion and refactoring
- **ChatGPT** - For debugging assistance and best practices
- **shadcn/ui** - For beautiful, accessible UI components
- **ASP.NET Core Team** - For excellent backend framework
- **React Team** - For powerful frontend library

---


