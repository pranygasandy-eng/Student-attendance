# Student Attendance Management System

A responsive mini-project built with **HTML, CSS and JavaScript**. It supports student registration, daily attendance, attendance summaries, percentage calculation, low-attendance alerts, CSV export and printing.

## Features
- Add students with unique roll number, name and class/section.
- Mark each student Present or Absent for a selected date (today or earlier).
- Prevent incomplete attendance submissions and duplicate roll numbers.
- View attendance history and search student records.
- Calculate `Present / (Present + Absent) × 100`.
- Flag students below 75% attendance.
- Download a CSV report and print the report.
- Store data in browser `localStorage`.

## Project files
| File | Purpose |
|---|---|
| `index.html` | Application structure |
| `style.css` | Responsive user interface |
| `attendance.js` | Reusable calculation and validation functions |
| `script.js` | Browser interaction, rendering and local storage |
| `tests.js` | Automated tests using Node.js built-in test runner |

## Run in VS Code
1. Install [Visual Studio Code](https://code.visualstudio.com/) and [Node.js LTS](https://nodejs.org/).
2. Open this folder in VS Code.
3. Open `index.html` in a browser, or use the Live Server extension.
4. Use made-up student details for demonstrations.

## Run automated tests
Open the VS Code terminal in this folder and run:

```bash
node --test tests.js
```

## AI-assisted development with GitHub Copilot
Suggested prompts:
1. "Create a responsive student attendance dashboard using HTML, CSS and vanilla JavaScript."
2. "Write a function to validate student details and reject duplicate roll numbers."
3. "Implement daily attendance so saving the same student's status for the same date updates the existing record."
4. "Calculate attendance percentage and handle a student with zero attendance records."
5. "Review this CSV export function and ensure commas and quotation marks are escaped."
6. "Write Node.js tests using the built-in node:test module for the attendance calculation functions."
7. "Review this code for bugs, accessibility and responsive layout issues."

Review and understand Copilot suggestions before accepting them. Do not claim Copilot generated code unless you actually used it during development.

## Debugging checklist
- Open browser Developer Tools (F12) and inspect the Console.
- Check that `attendance.js` loads before `script.js`.
- Confirm element IDs in HTML match the IDs used in JavaScript.
- Use VS Code breakpoints or ask Copilot Chat to explain/fix a specific error.
- Re-run `node --test tests.js` after changing calculation logic.

## Publish using the existing GitHub repository
The reference repository is `https://github.com/praneshkarthick007/Student-attendance`.
If you have cloned it, copy these project files into that repository folder, then run:

```bash
git status
git add .
git commit -m "Complete student attendance management mini project"
git push origin main
```

If you are starting from this downloaded folder and want to connect it to the existing repository, first check whether a remote already exists with `git remote -v`. If none exists:

```bash
git init
git branch -M main
git remote add origin https://github.com/praneshkarthick007/Student-attendance.git
git add .
git commit -m "Add student attendance management system"
git push -u origin main
```

Do not overwrite or force-push repository history. Resolve any Git conflict before pushing.

## Publish with GitHub Pages
1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then Save.
5. Wait for the deployment to finish. The expected site URL is:
   `https://praneshkarthick007.github.io/Student-attendance/`

## Limitations
This is a front-end demonstration. Data is stored only in the current browser on the current device. It has no login, server database or multi-user synchronization. Clearing browser data can remove saved records.
