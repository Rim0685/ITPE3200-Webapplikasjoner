# QuizApp – ITPE3200 Web Applications

QuizApp is a learning platform developed for the ITPE3200 group project. Users can practise quizzes, view results, and manage flashcards, flashcard decks and study notes.

The project contains two independent applications:

| Application | Technology | Local address |
| Subapp 1 | ASP.NET Core 10 MVC | http://localhost:5276 |
| Subapp 2 backend | ASP.NET Core 10 Web API | http://localhost:5268 |
| Subapp 2 frontend | React, TypeScript and Vite | http://localhost:5173 |

Subapp 1 runs independently. Subapp 2 requires both its API and React frontend to be running.

# Prerequisites

Install:

- .NET 10 SDK
- Node.js and npm compatible with the frontend dependencies in `package.json`
- A modern web browser
- Git, if cloning the repository

An internet connection is needed to download NuGet and npm packages.

Check the installed tools:

powershell
dotnet --version
node --version
npm --version


The commands below use PowerShell. Start each terminal in the project root unless otherwise stated.

# Get the project

Extract the submitted ZIP file and open the extracted project folder.

Alternatively, clone the repository if you have access:

powershell
git clone https://github.com/Rim0685/ITPE3200-Webapplikasjoner.git
cd ITPE3200-Webapplikasjoner

# Run Subapp 1 – MVC

Open a terminal in the project root:

powershell
cd .\Subapp1-MVC\Quizapp
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet run --no-launch-profile --urls http://localhost:5276

Open http://localhost:5276 in your browser.

Keep the terminal running. Press Ctrl+C to stop the application.

# Database

Subapp 1 uses SQLite. Its connection string is configured under `ConnectionStrings:QuizDbContext` in the MVC project's configuration.

At startup, the application applies the included Entity Framework Core migrations and adds the example quiz if the database does not already contain a quiz.

A separate database server and manual migration commands are not required for normal startup. Run the application from its project directory as shown above.

# Run Subapp 2 – API and React SPA

# Terminal 1: Start the API

Open a new terminal in the project root:

powershell
cd .\Subapp2-API-SPA\QuizApi
$env:ASPNETCORE_ENVIRONMENT = "Development"

The API requires a JWT signing key. Generate a local development key in this terminal:

powershell
$env:Jwt__Key = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")

Then start the API:

powershell
dotnet run --no-launch-profile --urls http://localhost:5268

Keep this terminal running.

The environment variable applies to this terminal session. Set it again when starting the API in a new terminal. Generating a different key invalidates previously issued tokens; log in again afterwards.

The remaining JWT settings are provided in `appsettings.json`:

- Issuer: `QuizApi`
- Audience: `QuizSpa`
- Token lifetime: 60 minutes

### Terminal 2: Start the frontend

Open another terminal in the project root:

powershell
cd .\Subapp2-API-SPA\quiz-spa
npm install
npm run dev -- --port 5173 --strictPort

Open http://localhost:5173 in your browser.

Keep both the API and frontend terminals running. Press Ctrl+C in each terminal to stop them.

The frontend API base URL is configured in `src/services/apiClient.ts` and should be:

text
http://localhost:5268

The API allows requests from `http://localhost:5173`. Use this exact frontend address.

### Database

The API uses a separate SQLite database:

text
QuizApiDatabase.db

When the API starts in `Development`, it applies the included migrations and adds the example quiz if no quiz exists.

No existing database file or separate database server is required. The database is created on first startup.

# Register and log in

Use the Register page to create your own user account, then log in.

The applications have separate databases and accounts. Register separately in each application you want to use.

No predefined user credentials are required. Follow the password validation messages shown by the registration form.

# Quiz rules

# Subapp 1

Each question is worth one point. A point is awarded only when the selected answer options exactly match all correct options. Partial answers receive no points.

# Subapp 2

Each question is worth one point. Selecting some of the correct options awards proportional partial credit, provided no incorrect option is selected.

Selecting any incorrect option gives zero points for that question. Unanswered questions also receive zero points.

# Solution access

In both applications, a user's solution access for a quiz unlocks:

- After two completed attempts; or
- Immediately after a perfect first attempt.

These rules are enforced on the server.

# Build and test

Stop running backend applications before building them to avoid locked executable files.

From the project root, build both backends:

powershell
dotnet build .\Subapp1-MVC\Quizapp\Quizapp.csproj
dotnet build .\Subapp2-API-SPA\QuizApi\QuizApi.csproj

Run the Subapp 1 backend unit tests:

powershell
dotnet test .\Subapp1-MVC\Quizapp.Tests\Quizapp.Tests.csproj

The test project contains 12 tests: six positive and six negative.

For the frontend, run:

powershell
cd .\Subapp2-API-SPA\quiz-spa
npm install
npm run build
npm run lint

The frontend build output is written to `dist`.

# Troubleshooting

# Missing JWT key

If the API reports that `Jwt:Key` was not found, set `Jwt__Key` in the same terminal used to start the API, following the instructions above.

# Login expires or requests return 401

Log out and log in again. Tokens expire and also become invalid if the API signing key changes.

# Frontend cannot connect to the API

Check that:

- The API is running at `http://localhost:5268`.
- The frontend is opened at `http://localhost:5173`.
- The API base URL in `src/services/apiClient.ts` matches the API address.

# Port already in use

Stop the earlier application instance with Ctrl+C in its terminal, then start it again.

# Build cannot overwrite QuizApi.exe or Quizapp.exe

Stop the running backend with Ctrl+C, then repeat the build.

# Project or solution file not found

Run commands from the directory specified in these instructions. For builds and tests from the project root, use the explicit project paths shown above.