# Attendance Margin Calculator & Student Dashboard

An attendance prediction and analytics tool built in **two matching versions** — a **static Web Application** (HTML/CSS/JS) and a standalone **C99 console program** — to help students track their attendance percentage, plan future leaves, and meet institutional thresholds (**75% / 85%** / custom targets).

> Repository target: [`nvaishnavi26cse-star/web-application-development`](https://github.com/nvaishnavi26cse-star/web-application-development)  
> Inspired by the Attendance Predictor workflow in [`HARIESH-SR/Attendance-Calculator`](https://github.com/HARIESH-SR/Attendance-Calculator).

---

## Overview

Students often need to know two exact answers before skipping or planning upcoming classes:
1. **How many classes can I safely miss** and still stay at or above **75% / 85%**?
2. **How many consecutive classes must I attend** to recover if my current attendance (or predicted attendance after planned absences) drops below the required threshold?

Both the web app and the C program compute exact integer answers (no floating-point rounding drift), visualize class performance with **bar-chart dashboards**, display **Excel-style spreadsheet views**, and export real `.csv` files for Excel or Google Sheets.

---

## Features

### 1. Attendance Margin Calculator & Future Leave Predictor
- Enter **Total Classes Held**, **Classes Attended**, and **Planned Future Absences**.
- Predicts your post-leave attendance percentage immediately.
- Shows exact **75%**, **85%**, and **custom target (50–99% in web app)** verdicts: *Can safely miss X classes* or *Must attend X consecutive classes*.
- Displays a gated progress bar with vertical `75%` and `85%` markers and a **What-If Projection Table** (`+1, +2, +3, +5, +10` classes).
- Quick-load dropdowns for any of the **20 students** or **7 subjects**.

### 2. Bar Chart Dashboard
- KPI summary cards: Class Avg Attendance, Class Avg Marks, Safe (`≥ 85%`), Warning (`75–84%`), At Risk (`< 75%`), Highest/Lowest.
- Horizontal bar chart for all **20 students** with vertical `75%` and `85%` gate lines, sorting, and status filters (web app).
- Subject-wise average attendance % and marks bar charts across all **7 subjects**.
- Attendance distribution histogram (`< 65%`, `65–74%`, `75–84%`, `85–100%`).

### 3. Excel-Like Spreadsheet Format & CSV Export
- Column letters (`A, B, C, ...`), row numbers (`1–20`), conditional color formatting (web app), formula bar inspection (web app), and `AVERAGE / MINIMUM / MAXIMUM` summary rows:
  - **Sheet 1:** Marks Matrix (`20 × 7` + Total, Avg, Grade)
  - **Sheet 2:** Attendance % Matrix (`20 × 7` + Att/Held, Overall %, Status)
  - **Sheet 3:** Margin Summary Sheet (`75%` & `85%` miss/attend actions)
  - **Sheet 4:** All `140` records (`20 students × 7 subjects`)
- Printable **Individual Student Report Card** with per-subject bars.
- One-click export to `attendance_summary.csv` and `attendance_detailed.csv`.

---

## Project Structure

```text
attendance_margin_calculator/
├── attendance_dashboard.c   # Standalone C99 program (CLI menu + ASCII dashboard + CSV export)
├── .env.example             # Optional config placeholders (no secrets required)
├── .gitignore               # Excludes build outputs, .env*, logs, and OS files
├── README.md                # Project documentation
└── web/                     # Zero-dependency web application (works offline)
    ├── index.html
    ├── styles.css
    └── app.js
```

---

## Sample Dataset (7 Subjects, 20 Students, 307 Total Classes Held)

| Code | Subject | Classes Held |
|------|---------|--------------|
| DSA | Data Structures & Alg | 48 |
| OS | Operating Systems | 44 |
| DBMS | Database Management | 46 |
| CN | Computer Networks | 42 |
| DM | Discrete Mathematics | 45 |
| SE | Software Engineering | 40 |
| DLD | Digital Logic Design | 42 |

Includes realistic edge cases right around both thresholds:
- **Aditya Bansal**: `227/307 (73.9%)` — Risk (`Need 14` for 75%)
- **Nikhil Kumar**: `231/307 (75.2%)` — Warn (`Miss 1` for 75%)
- **Kavya Pillai**: `259/307 (84.4%)` — Warn (`Need 14` for 85%)
- **Tanvi Bhat**: `261/307 (85.0%)` — Safe (`Miss 0` for 85%)

---

## Exact Formulas Used

Let effective classes held after planned future absences be `H = held + planned_absences`, and attended classes be `A`. For target percentage `T` (`75`, `85`, or custom):

- **If currently safe** (`100 * A >= T * H`):
  $$\text{Can Miss} = \left\lfloor \frac{100A - TH}{T} \right\rfloor$$
- **If currently short** (`100 * A < T * H`):
  $$\text{Must Attend} = \left\lceil \frac{TH - 100A}{100 - T} \right\rceil$$

---

## How to Run

### Web Application
Open `web/index.html` directly in any modern browser — no build step, server, or internet connection required.

### C Program
```powershell
# Compile (GCC / MinGW / Clang)
gcc -Wall -Wextra -std=c99 -O2 attendance_dashboard.c -o attendance_dashboard.exe

# Interactive menu
.\attendance_dashboard.exe

# Full dashboard + all Excel sheets + CSV export
.\attendance_dashboard.exe --all

# Direct margin calculation: --calc <held> <attended> [planned_absences]
.\attendance_dashboard.exe --calc 100 80 5
```

On MSVC (`Developer Command Prompt`):
```cmd
cl /W4 /O2 attendance_dashboard.c
attendance_dashboard.exe
```

---

## How to Add to GitHub & Deploy (GitHub Pages)

1. Open [`nvaishnavi26cse-star/web-application-development`](https://github.com/nvaishnavi26cse-star/web-application-development).
2. Click **Add file → Upload files**.
3. Upload `attendance_dashboard.c`, `README.md`, and the `web/` folder (`index.html`, `styles.css`, `app.js`), then click **Commit changes**.
4. *(Optional — GitHub Pages)* Move `index.html`, `styles.css`, and `app.js` into the repo root (or a `docs/` folder), then enable **Settings → Pages → Deploy from a branch** (`main`, `/` or `/docs`).

Or using Git CLI:
```bash
git clone https://github.com/nvaishnavi26cse-star/web-application-development.git
cd web-application-development
# Copy attendance_dashboard.c, README.md, and web/ here
git add .
git commit -m "Add Attendance Margin Calculator (Web App + C)"
git push origin main
```

---

## Tech Stack
- **Web:** HTML5, CSS3 (Light/Dark CSS variables, responsive Grid/Flexbox, print CSS), Vanilla JavaScript (`BigInt` exact math, Blob CSV export)
- **Console:** Standard C99 (`<stdio.h>`, `<stdlib.h>`, `<string.h>`)
