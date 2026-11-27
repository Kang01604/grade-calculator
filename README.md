# Grade Calculator (SQE Final Project: React CI/CD with Jenkins)

A small React app that turns a 0-100 score into a letter grade, remark and pass/fail
(passing mark 75). Testing, code analysis, building and deployment are automated with
GitHub, Jenkins, SonarQube and Docker.

| Score       | Letter | Remark    | Passed |
|-------------|--------|-----------|--------|
| 90 - 100    | A      | Excellent | yes    |
| 80 - 89.99  | B      | Very Good | yes    |
| 75 - 79.99  | C      | Passed    | yes    |
| 0 - 74.99   | F      | Failed    | no     |
| < 0, > 100, not a number | - | error shown | - |

## Tech stack

- React 19 + Vite (production build in `dist/`)
- Vitest + Testing Library (tests), `@vitest/coverage-v8` (LCOV coverage)
- Jenkins Multibranch Pipeline (CI) + parameterized Pipeline (CD)
- SonarQube Community Build (analysis + quality gate: overall coverage >= 80%)
- Docker + nginx (runtime image)

## Repository layout

| Path | Purpose |
|------|---------|
| `src/grade.js` | `computeGrade(score)`: the tested business logic |
| `src/App.jsx` | Form UI that calls `computeGrade` |
| `src/grade.test.js` | Unit tests: valid input, failing outcome, boundaries, invalid input |
| `src/App.test.jsx` | UI tests: valid score, failing score, out-of-range and empty input |
| `vite.config.js` | Vite build + Vitest/coverage settings |
| `sonar-project.properties` | SonarQube project key, sources, tests, LCOV path |
| `Jenkinsfile` | CI pipeline (Multibranch job `grade-calculator-ci`) |
| `Jenkinsfile.cd` | CD pipeline (job `grade-calculator-cd`) |
| `Dockerfile` | nginx image that serves the `dist/` build |

## Run locally

Requires Node.js 20+ and npm.

```bash
npm ci            # install exact versions from package-lock.json
npm run dev       # dev server at http://localhost:5173
npm test          # run all tests once
npm run coverage  # tests + coverage report in coverage/ (lcov.info for SonarQube)
npm run build     # production build in dist/
npm audit         # dependency security check
```

## Branches and CI behavior

| Branch | Purpose | Stages that run |
|--------|---------|-----------------|
| `main` | Stable application | Checkout, Install and Test, Coverage, Dependency Audit, SonarQube Analysis, Quality Gate, Build, Archive Artifact |
| `develop` | Integration of changes | Checkout, Install and Test, Coverage, Dependency Audit, Build |
| `feature/<name>` | Feature development | Checkout, Install and Test, Coverage, Dependency Audit |

- A failing test fails **Install and Test** and stops the pipeline on any branch.
- **Dependency Audit** runs `npm audit --audit-level=high`: a high or critical
  vulnerability in `package-lock.json` fails the build on any branch.
- On `main`, a failed quality gate aborts the pipeline at **Quality Gate**, so **Build**
  and **Archive Artifact** are skipped.
- Jenkins polls GitHub for new branches and commits every minute
  (Scan Multibranch Pipeline Triggers).

## Versioned artifact

The main-branch job archives `react-app-<CI build number>.tar.gz`, which contains only
`dist/` and the `Dockerfile` (no `node_modules`, no source).

## CD pipeline

Job `grade-calculator-cd`, script `Jenkinsfile.cd`, parameters:

| Parameter | Purpose |
|-----------|---------|
| `CI_BUILD_NUMBER` | Main-branch CI build whose artifact is deployed |
| `ENVIRONMENT` | DEV, TEST, ACC or PROD |

Steps: copy the artifact from `grade-calculator-ci/main` build `CI_BUILD_NUMBER`,
extract it, `docker build` from its Dockerfile, ask for manual approval (PROD only,
aborts after 15 minutes), replace that environment's container, wait until Docker
reports it `healthy`, then publish the image to GitHub Container Registry as
`ghcr.io/<owner>/grade-calculator:ci-<N>` and `:<environment>`. The React source is
not rebuilt.

The `Dockerfile` has a `HEALTHCHECK` that requests the page from nginx every 5 seconds.
Artifacts built before the health check existed are verified by requesting the page
directly instead.

| Environment | Container | URL |
|-------------|-----------|-----|
| DEV | `grade-calculator-dev` | http://localhost:8081 |
| TEST | `grade-calculator-test` | http://localhost:8082 |
| ACC | `grade-calculator-acc` | http://localhost:8083 |
| PROD | `grade-calculator-prod` | http://localhost:8084 |

In GitHub Codespaces, open the forwarded URL of the port instead of localhost.

## Jenkins names this repo expects

| Jenkins setting | Name |
|-----------------|------|
| Multibranch CI job | `grade-calculator-ci` |
| CD pipeline job | `grade-calculator-cd` |
| NodeJS installation (Tools) | `node22` |
| SonarQube Scanner installation (Tools) | `sonar-scanner` |
| SonarQube server (System) | `sonarqube` |
| GitHub credential (branch scan, checkout, GHCR push) | `github-pat` (token scopes: `repo`, `write:packages`) |
| SonarQube token credential | `sonar-token` |

## Coverage scope

Coverage is measured on every file in `src/` except `main.jsx` (it only mounts `<App />`
into the page) and test files. Coverage shows which lines ran during tests; it does not
prove the software is defect-free, so each test asserts a specific expected result.
