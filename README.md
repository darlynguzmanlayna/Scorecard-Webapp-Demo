# 📊 Department Key Performance Indicator (KPI) Scorecard

The multi-department KPI scorecard web app turns weekly and monthly results into one 1–10 score per person, location and department. Leaders can see who is on target, what is slipping and what to do about it.

> **Portfolio demo.** This copy runs entirely in the browser on **fictitious data**. All people, locations and numbers are generated. The production version runs on Firebase with Google sign-in and real company data, and none of that is included here.

**▶ Live demo:** [`https://darlynguzmanlayna.github.io/team-performance-scorecard/`](https://darlynguzmanlayna.github.io/Scorecard-Webapp-Demo/)

![Company performance](docs/screenshots/home.png)

---

## The problem

No single, consistent way to see how individual moving parts within departments are performing. Department KPI dashboards display information that applied to the performance of specific section of the company, but not the individual forces driving them.

## What I built

One scorecard for different job roles within **Sales and Operations**, with the same scoring method across departments. An estimates tab was added per ad hoc request from leadership in order to facilitate estimate accuracy performance. 

- **Weighted 1–10 scores.** Each KPI is compared with its target (higher- or lower-is-better), turned into a 1–10 score and weighted. **KPIs are always listed from most to least important** by scorecard weight.
- **Department pages.** Performance overview, scorecard table, person detail, side-by-side comparison and data entry for each department.
- **Automatic insights.** "Top 5 going well" and "Top 5 needs attention" for top performers, weakest locations, KPIs most often missed, people slipping and missing results.
- **Crew leader KPIs calculated from job data.** Revenue per labor hour, estimated vs. actual hours, roll-over days, service calls and damages are rolled up from closed-job and labor-cost reports. Hours and dollars are totaled first and then divided, never averaged from averages.
- **Estimates analysis.** Weighted average multipliers, discounts, labor/material cost shares and closing ratios by branch, with sold vs. lost views.
- **Action plans.** Follow-ups tied to a person, role and location, with status, priority and due dates.
- **Reports and audit log.** Drill down by person, location, region or state, export to CSV or Excel, save report templates, and keep a full history of admin changes.
- **Access control.** Master admin, admin, data entry and view-only levels, scoped by department, location and job title. Database security rules enforce the same scopes (see [`firebase/firestore.rules`](firebase/firestore.rules)).
- **Headcount tracking.** Live headcount and monthly snapshots used for per-rep targets (for example, Avg Sale target = $150,000 ÷ reps at that location).

## My role

I am the main developer and data owner for the app. I:
- built the **metric calculations** from the specs management defined, and checked every import twice (before and after)
- cleaned and imported employee-level data from the HR system and the CRM
- **audited** the live site and kept an audit log and a future-enhancements log
- managed releases with **GitHub branches and pull requests** into a separate test site before production

## Tech

| Layer | Production | This demo |
|---|---|---|
| Front end | One-page HTML/CSS/JavaScript app, Chart.js | Same code |
| Data | Cloud Firestore (one document per person per year to stay inside the free tier) | In-memory stand-in ([`demo-backend.js`](demo-backend.js)) |
| Sign-in | Firebase Auth (Google + email) | Auto-signed in as a demo admin |
| Security | Firestore rules by level, department, location and role | Included for reference |
| Hosting / CI | Firebase Hosting, GitHub Actions deploying `dev` → test site and `main` → live site | GitHub Pages |

## How the demo works

- `index.html`: the app
- `demo-backend.js`: a small fake of the Firebase Auth and Firestore APIs, so the real app code runs unchanged
- `demo-data.js`: generates a fictitious company (7 branches, about 110 employees, 12+ months of weekly and monthly results, estimates, crew-leader job data, action plans, users and an audit log). The data uses a fixed random seed and is dated relative to today, so it always looks current.
- `layout-tabs.css` / `layout-tabs.js`: the "Clean Tabs" layout, with department tabs across the top and a row of page tabs below

Edits you make in the demo stay in memory and reset when you reload the page.

**Run it locally:** open the folder with any static server, for example `npx serve .` or VS Code Live Server, and go to `index.html`.

## Screenshots

| | |
|---|---|
| ![Sales performance](docs/screenshots/sales-overview.png) | ![Operations performance](docs/screenshots/operations-overview.png) |
| ![Employee detail](docs/screenshots/employee-detail.png) | ![Estimates performance](docs/screenshots/estimates-overview.png) |
| ![Action plans](docs/screenshots/action-plans.png) | ![Reports](docs/screenshots/reports.png) |

---

## Skills shown

JavaScript / HTML / CSS single-page app · Chart.js data visualization · KPI scorecard design (weighted 1–10 scores, targets, higher/lower-is-better rules) · click-to-drill reporting with source-data views and CSV export · Firebase (Firestore data modeling, Authentication, security rules, Hosting) · role-based access control · GitHub branches, pull requests and GitHub Actions (test site → live site) · data import, cleanup and auditing · building a working demo with a mock backend and generated data
---
Built by **Darlyn Guzman Layna** · ![Linkedin] www.linkedin.com/in/darlyn-guzman-layna-600518265
