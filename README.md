# VazhiKaatti (வழிகாட்டி)

**AI-powered school dropout risk prediction system for Tamil Nadu government schools.**

VazhiKaatti analyses student data uploaded as a CSV (in the Tamil Nadu EMIS export format),
predicts which students are at risk of dropping out using a transparent, rule-based scoring
engine, matches at-risk students with relevant government welfare schemes, and generates
ready-to-send Tamil WhatsApp messages to parents.

> **No paid AI APIs are used anywhere in this project.** Risk scoring and scheme matching are
> implemented as deterministic Java/JavaScript algorithms. The only external services called
> are free, keyless public APIs (OpenStreetMap Nominatim, data.gov.in Open Government Data,
> the free unofficial Google Translate endpoint, and the free `wa.me` WhatsApp deep link).

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18 + Vite + Tailwind CSS |
| Backend    | Spring Boot 3.2 (Java 17) |
| Database   | MySQL (via MySQL Workbench) |
| ORM        | Spring Data JPA + Hibernate |
| Auth       | JWT (jjwt) |
| Build      | Maven (backend), Vite (frontend) |
| Charts     | Recharts |
| PDF Export | jsPDF + html2canvas (client-side, no server PDF library) |
| CSV Parse  | PapaParse-compatible format on the frontend, OpenCSV on the backend |
| Icons      | lucide-react |
| Animation  | framer-motion |
| Toasts     | react-hot-toast |
| HTTP       | Axios |

### Free external APIs used

| API | Purpose | Auth |
|-----|---------|------|
| [Nominatim (OpenStreetMap)](https://nominatim.openstreetmap.org/) | Find the nearest PHC / government school from a village name | None |
| [data.gov.in](https://data.gov.in/) | Tamil Nadu district-wise dropout statistics for the Reports page | Public demo key (falls back to published reference stats if unavailable) |
| WhatsApp deep link (`wa.me`) | Send Tamil intervention messages to parents | None |
| Google Translate (unofficial `gtx` endpoint) | Optional server-side translation helper | None |

---

## Project Structure

```
vazhikaatti/
├── frontend/          React + Vite + Tailwind CSS
│   └── src/
│       ├── pages/          Landing, Login, Register, Dashboard, Upload, Students,
│       │                   StudentDetail, Interventions, Schemes, Reports
│       ├── components/     RiskBadge, RiskBar, StatCard, StudentCard, SchemeCard,
│       │   └── layout/     WhatsAppGenerator, ProtectedRoute, Sidebar, Navbar
│       ├── services/       api.js (Axios instance + interceptors)
│       ├── utils/          riskScoring.js, schemesMatcher.js, whatsapp.js
│       └── context/        AuthContext.jsx
│
├── backend/            Spring Boot 3.2 (Java 17)
│   └── src/main/java/com/vazhikaatti/
│       ├── config/         SecurityConfig, CorsConfig, JwtConfig, DataSeeder
│       ├── controller/      Auth, Student, Upload, Intervention, Report, Dashboard, Health
│       ├── service/         RiskEngine, SchemesMatcher, CsvParserService,
│       │                    TranslationService, NominatimService, DataGovService,
│       │                    WhatsAppMessageService, AuthService, StudentService,
│       │                    UploadService, DashboardService, InterventionService, ReportService
│       ├── repository/      School/Student/Upload/InterventionRepository (Spring Data JPA)
│       ├── model/           School, Student, Upload, Intervention (JPA entities)
│       ├── dto/              Request/response payloads
│       ├── security/         JwtTokenProvider, JwtAuthFilter, UserDetailsServiceImpl
│       └── exception/        GlobalExceptionHandler, ResourceNotFoundException
│
└── README.md
```

---

## Getting Started

### 1. Database setup (MySQL Workbench)

```sql
CREATE DATABASE vazhikaatti_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Using `utf8mb4` ensures Tamil script is stored correctly in every table.

Update `backend/src/main/resources/application.properties` with your local MySQL
username/password if they differ from the defaults (`root` / `root`).

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

Runs on **http://localhost:8080**. On first startup (when the `school` table is empty),
`DataSeeder` automatically:

- Creates the demo headmaster account and the admin account (see credentials below)
- Loads `sample_emis_data.csv` (30 students) for the demo school so the dashboard is
  pre-populated with real risk scores and matched schemes

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**. Copy `.env.example` to `.env` if you need to point at a
different API base URL.

**Both the backend and frontend must be running at the same time.**

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Demo Headmaster (pre-populated with 30 students) | `demo@vazhikaatti.com` | `Demo@123` |
| Admin | `admin@vazhikaatti.com` | `Admin@123` |

The Login page has a **"Use Demo Credentials"** shortcut button that fills these in for you.

---

## Uploading a CSV

1. Go to **Upload CSV** in the sidebar.
2. Click **"Download Sample CSV Template"** to see the exact expected format, or drag-and-drop
   your own Tamil Nadu EMIS export.
3. Click **Upload and Analyse**. The backend will:
   - Parse the CSV with OpenCSV
   - Calculate a risk score (0–100) and risk level (Low/Moderate/High/Critical) for every
     student using `RiskEngine`
   - Match each student against Tamil Nadu government welfare schemes using `SchemesMatcher`
   - Save everything to MySQL and update the school's `totalStudents` / `lastUploadDate`
4. You'll see a results summary (🔴🟠🟡🟢 counts) and can jump straight to the Students list.

### Sample CSV format

`sample_emis_data.csv` (30 rows) lives in both `backend/src/main/resources/` (used by the
seeder) and `frontend/public/` (used by the "Download Sample CSV Template" button).

Header row (21 columns):

```
RollNo,StudentName,StudentNameTamil,Gender,Class,Section,Age,Community,
FirstGenLearner,DistanceKm,Siblings,AttendancePercent,PrevAttendancePercent,
Term1Marks,Term2Marks,CurrentMarks,FeeStatus,MonthsFeeDue,Scholarship,
MidDayMeal,ParentOccupation
```

The sample file contains a realistic mix of Tamil Nadu names (English + Tamil script),
genders, communities, and classes 6–9, distributed as:

- **3** Critical-risk students
- **7** High-risk students
- **10** Moderate-risk students
- **10** Low-risk students

---

## Risk Scoring Model

`RiskEngine` (backend, Java) and `riskScoring.js` (frontend, JS preview) implement the same
deterministic, weighted-signal algorithm — **no AI or paid API is involved**:

| Signal | Max Points |
|--------|-----------|
| Attendance (level + recent drop) | 40 |
| Academic performance (marks + drop) | 35 |
| Not collecting mid-day meal | 20 |
| Fee payment status | 15 |
| Demographics (first-gen learner, distance, siblings, gender/class, community) | 10 |

Final score is capped at 100 and mapped to a risk level:

- **Critical**: score ≥ 75
- **High**: score ≥ 55
- **Moderate**: score ≥ 30
- **Low**: score < 30

## Government Scheme Matching

`SchemesMatcher` rule-matches every student against 9 real Tamil Nadu / national welfare
schemes (Pudhumai Penn, Free Bicycle Scheme, SC/ST Post-Matric Scholarship, Moovalur
Ramamirtham Ammaiyar Ninaivu Scheme, Free Textbooks & Uniforms, Chief Minister's Nutritious
Meal Scheme, State Fee Waiver Scholarship, NMMS, and Free Bus Pass) based on gender, class,
distance from school, community, fee status, and academic performance — again, pure rule-based
logic with no AI involved.

---

## API Endpoints

### Auth
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | JWT |

### Upload
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/upload/csv` | JWT |
| GET | `/api/upload/history` | JWT |

### Students
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/students?riskLevel=&class=&search=&page=&size=&sort=` | JWT |
| GET | `/api/students/:id` | JWT |
| GET | `/api/students/:id/whatsapp-message` | JWT |
| PUT | `/api/students/:id/contact` | JWT |
| GET | `/api/students/export/csv` | JWT |
| GET | `/api/students/:id/nearest-phc?village=&district=` | Public |

### Dashboard
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/dashboard/stats` | JWT |

### Interventions
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/interventions?status=` | JWT |
| POST | `/api/interventions` | JWT |
| PUT | `/api/interventions/:id` | JWT |

### Reports
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/reports/pdf` | JWT (returns JSON report data; PDF is rendered client-side with jsPDF) |
| GET | `/api/reports/district-stats` | Public |

---

## Verification Checklist

- [ ] Register a new school → login → see empty dashboard with an upload prompt
- [ ] Download the sample CSV → upload it → see 30 students processed → dashboard shows correct risk counts
- [ ] Filter students by Critical → see 3 students → click one → see full detail with schemes
- [ ] Click "Send via WhatsApp" → WhatsApp opens with a pre-filled Tamil message
- [ ] Click "Apply Now" on a scheme → the relevant government website opens
- [ ] Login as `demo@vazhikaatti.com` / `Demo@123` → see the pre-populated dashboard with 30 students
- [ ] Generate a PDF report → PDF downloads with correct data
- [ ] Reports page loads Tamil Nadu dropout statistics (live from data.gov.in, or fallback reference data if the live dataset is unavailable)
- [ ] Tamil text renders correctly everywhere (names, WhatsApp messages, scheme names)
- [ ] Mobile view: sidebar collapses into a bottom navigation bar

---

## License / Attribution

Built entirely on free and open-source tooling. External data sources: OpenStreetMap
Nominatim, data.gov.in Open Government Data Platform India, and publicly available Tamil
Nadu / national government scheme information.
