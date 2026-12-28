# CivicLens AI

**AI-powered civic issue reporting and management platform**

![License](https://img.shields.io/badge/License-MIT-green.svg) ![React](https://img.shields.io/badge/Frontend-React-blue) ![Node.js](https://img.shields.io/badge/Backend-Node.js-green) ![AI](https://img.shields.io/badge/AI-YOLOv8-orange)

[Live Demo](https://civic-lens-blush.vercel.app/) · [Report a Bug](https://github.com/RohitV33/CivicLens/issues) · [Request a Feature](https://github.com/RohitV33/CivicLens/issues)

## Overview

CivicLens is an open-source civic technology project developed for the Ideas for India Innovation Challenge 2026. It aims to make reporting infrastructure problems easier and help administrators manage complaints through a transparent resolution workflow.

Citizens can submit photographs and location information for issues such as potholes, waste accumulation, damaged roads, broken streetlights and water leakage. AI-assisted image verification supports waste and pothole detection.

## Key Features

- Photo-based reporting with GPS coordinates
- YOLOv8-powered image verification
- Complaint tracking and SLA monitoring
- Administrative analytics and officer assignment
- Status-change audit history
- Community upvotes and comments
- Notifications and interactive issue maps
- Google OAuth and email/password authentication
- Dark mode

## Complaint Workflow

```mermaid
flowchart LR
    A[Pending] --> B[Reviewing] --> C[Assigned] --> D[In Progress] --> E[Resolved]
```

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, GSAP, Leaflet |
| Backend | Node.js, Express, Prisma ORM, JWT, Nodemailer |
| Database | PostgreSQL |
| AI service | Python, FastAPI, YOLOv8, Pillow |
| Image storage | Cloudinary |
| Deployment | Vercel, Render |

## System Architecture

```mermaid
flowchart TD
    U[Citizen / Administrator] --> F[React Frontend]
    F --> B[Express REST API]
    B --> P[Prisma ORM]
    P --> D[(PostgreSQL)]
    B -. Image analysis integration .- A[FastAPI / YOLOv8]
    B -. Image storage integration .- C[Cloudinary]
```

This is a conceptual overview of the service architecture.

## Repository Structure

```text
CivicLens/
├── AI/               # Python AI service
├── Client/           # React application
├── Server/           # Express backend
├── CONTRIBUTING.md   # Contribution guidelines
├── LICENSE           # MIT license
└── README.md         # Project documentation
```

## Getting Started

### Prerequisites

- Git
- Node.js and npm
- Python and pip
- PostgreSQL database
- Credentials for configured external services

### 1. Clone the repository

```bash
git clone https://github.com/RohitV33/CivicLens.git
cd CivicLens
```

### 2. Configure the environment

Before starting the services, inspect the configuration and environment-variable references in `Client`, `Server` and `AI`. Configure the database connection, authentication secrets, service URLs and any required Cloudinary, email or OAuth credentials. Use the exact variable names expected by the source code. Never commit real credentials or private `.env` files.

### 3. Start the backend

From the repository root:

```bash
cd Server
npm install
npx prisma migrate dev
npm run dev
```

Use a local development database for migrations.

### 4. Start the AI service

In a separate terminal, from the repository root:

```bash
cd AI
python -m venv .venv
```

Activate the environment on Windows PowerShell with `.venv\Scripts\Activate.ps1`, or on macOS/Linux with `source .venv/bin/activate`.

```bash
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

### 5. Start the frontend

In another terminal, from the repository root:

```bash
cd Client
npm install
npm run dev
```

Open the local URL printed by Vite. Ensure the frontend and backend are configured to communicate with the running services.

## AI-Assisted Verification

The AI service uses computer vision to support image verification for waste and pothole reports. Predictions are intended to assist complaint review, not replace human judgment. Improving classification accuracy and handling uncertain predictions are ongoing development goals.

## Future Roadmap

- [ ] Detect potentially duplicate complaints using images, descriptions and location
- [ ] Improve AI classification accuracy and image preprocessing
- [ ] Introduce automated API and integration tests
- [ ] Strengthen input validation and application security
- [ ] Explore intelligent complaint prioritization
- [ ] Expand civic analytics and developer documentation

Follow the [GitHub Issues](https://github.com/RohitV33/CivicLens/issues) for planned work and discussion.

## Contributing

Contributions are welcome, including bug fixes, documentation, testing, accessibility, backend improvements and AI research.

1. Review the open issues and discuss substantial changes before implementation.
2. Fork the repository and create a feature branch.
3. Implement and test your changes.
4. Open a pull request explaining the changes and how they were tested.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## Security and Privacy

Do not publish credentials, private citizen information or sensitive location data in issues or pull requests. If you discover a vulnerability, contact the maintainer privately before publicly disclosing technical details.

## Maintainer

**Rohit Verma** — B.Tech Computer Science, KIET Group of Institutions.

[GitHub Profile](https://github.com/RohitV33)

## License

CivicLens is released under the [MIT License](LICENSE).
