# Armoniq Admin

[![CI/CD Pipeline](https://github.com/CodeInTheIzzyverse/Armoniq-admin/actions/workflows/build.yml/badge.svg)](https://github.com/CodeInTheIzzyverse/Armoniq-admin/actions/workflows/build.yml) [![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Bugs](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=bugs)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=coverage)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=ncloc)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin) [![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=CodeInTheIzzyverse_Armoniq-admin&metric=sqale_index)](https://sonarcloud.io/summary/new_code?id=CodeInTheIzzyverse_Armoniq-admin)

> Administrative web application for managing the Armoniq music store ecommerce platform, built with Next.js, React, TypeScript, SCSS, and pnpm.

**Status:** In Development  
**Platform:** Web Application  
**Language:** TypeScript  
**Repository:** [GitHub](https://github.com/Isa-Bedoya-UdeA/Armoniq-admin)

## Overview

Armoniq Admin is the private administration panel for the Armoniq ecommerce ecosystem.

It provides authorized administrators with tools to manage the store catalog, customers, orders, promotional content, blog content, home slides, banners, and store branding/settings.

The Admin is an independent Next.js application and communicates with the Armoniq API rather than accessing the database directly.

## Features

- Secure administrator login.
- Dashboard with ecommerce metrics.
- Product CRUD.
- Category and subcategory CRUD.
- Order management.
- Customer/user listing and management.
- Blog post CRUD.
- Promotional banner CRUD.
- Home slide CRUD.
- Store name management.
- Isotype and header/footer branding management.
- Product image upload through the API and Cloudinary integration.
- Search, filtering, sorting, pagination, and data tables where appropriate.
- Form validation.
- Loading, empty, error, and success states.
- Responsive administrative interface.
- API integration through Axios and TanStack Query.
- Client state management with Zustand where appropriate.
- Automated testing.
- CI/CD through GitHub Actions.

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | ![Next JS](https://img.shields.io/badge/Next-black.svg?style=for-the-badge&logo=next.js&logoColor=white) |
| UI Library | ![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) |
| Language | ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) |
| Package Manager | ![PNPM](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=for-the-badge&logo=pnpm&logoColor=f69220) |
| Styling | ![SASS](https://img.shields.io/badge/SASS-hotpink.svg?style=for-the-badge&logo=SASS&logoColor=white) |
| HTTP Client | Axios |
| Server State | TanStack Query |
| Client State | Zustand |
| Forms | ![React Hook Form](https://img.shields.io/badge/React%20Hook%20Form-%23EC5990.svg?style=for-the-badge&logo=reacthookform&logoColor=white) |
| Validation | ![Zod](https://img.shields.io/badge/zod-%233068b7.svg?style=for-the-badge&logo=zod&logoColor=white) |
| Icons | Lucide React |
| Date Utilities | date-fns |
| Charts | Recharts |
| File Upload UI | React Dropzone |
| Unit/Component Testing | ![Vitest](https://img.shields.io/badge/-Vitest-252529?style=for-the-badge&logo=vitest&logoColor=FCC72B) |
| Component Testing | ![Testing Library](https://img.shields.io/badge/-TestingLibrary-%23E33332?style=for-the-badge&logo=testing-library&logoColor=white) |
| E2E Testing | Playwright |
| Code Quality | ![ESLint](https://img.shields.io/badge/ESLint-4B3263?style=for-the-badge&logo=eslint&logoColor=white) + ![Prettier](https://img.shields.io/badge/prettier-%23192a32?style=for-the-badge&logo=prettier&logoColor=dc524a) |
| Git Hooks | Husky + lint-staged + Commitlint |
| Code Analysis | ![SonarQube](https://img.shields.io/badge/sonarqube-%23126ED3.svg?style=for-the-badge&logo=sonarqubecloud&logoColor=white) |
| CI/CD | ![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white) |
| Deployment | ![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white) |

## Architecture

The Admin follows a **feature-oriented frontend architecture using the Next.js App Router**.

Responsibilities are separated between:

- Route/page composition.
- Feature components.
- Reusable UI components.
- Layout components.
- Hooks.
- API/service integration.
- Client state.
- Server state.
- Types.
- Constants.
- Utilities.
- SCSS styles.
- Tests.

Detailed architectural decisions are documented in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Project Structure

```text
app/
├── banners/
├── blog/
├── categories/
├── dashboard/
├── login/
├── orders/
├── products/
├── settings/
├── slides/
├── users/
├── error.tsx
├── layout.tsx
├── loading.tsx
├── not-found.tsx
└── page.tsx

components/
├── Feature/
├── Layout/
└── UI/

constants/
hooks/
lib/
public/
services/
store/
styles/
tests/
types/
docs/
```

## Getting Started

### Prerequisites

Install:

- Node.js LTS.
- pnpm.
- Git.

The Admin also requires access to a running/deployed Armoniq API.

### Clone the Repository

```bash
git clone https://github.com/Isa-Bedoya-UdeA/Armoniq-admin.git
cd Armoniq-admin
```

### Install Dependencies

```bash
pnpm install
```

### Configure Environment Variables

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Never commit real credentials or private environment variables.

For configuration and related backend services, consult:

- [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- API documentation in the [`Armoniq API`](https://github.com/Isa-Bedoya-UdeA/Armoniq-api) repository.

### Run the Application

```bash
pnpm dev
```

Production:

```bash
pnpm build
pnpm start
```

## Documentation

| Document | Description |
| --- | --- |
| [`SPEC.md`](SPEC.md) | Product and technical specification |
| [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) | Functional and non-functional requirements |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Frontend architecture and design decisions |
| [`docs/TESTING.md`](docs/TESTING.md) | Testing strategy & quality gate standards |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Local development, environment variables, CI/CD & Vercel deployment |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Contribution and development workflow |
| [`LICENSE`](LICENSE) | MIT license |

## Screenshots

### Desktop

![Admin dashboard desktop](docs/assets/screenshots/dashboard-desktop.png)

![Product management desktop](docs/assets/screenshots/products-desktop.png)

![Order management desktop](docs/assets/screenshots/orders-desktop.png)

### Mobile

![Admin dashboard mobile](docs/assets/screenshots/dashboard-mobile.png)

![Product management mobile](docs/assets/screenshots/products-mobile.png)

> Screenshots are placeholders and should be replaced with real captures as development progresses.

## Demo

Store the Admin demo video under:

```text
docs/assets/demo/
```

Example:

![Admin demo](docs/assets/demo/admin-demo.mp4)

## Development

Development is managed through GitHub using:

- Source control.
- Issues.
- Milestones.
- Pull Requests.
- Releases when appropriate.
- GitHub Actions.
- SonarCloud.

Design and documentation tooling includes:

- Figma for UI design, palettes, typography, logos, and visual assets.
- Lucidchart for architecture and database diagrams.

Development principles include:

- SOLID.
- Separation of Concerns.
- Reusable UI components.
- DRY where appropriate.
- KISS where appropriate.
- Consistent component composition.
- Typed API contracts.
- Accessibility.
- Mobile-first responsive design.
- Maintainable SCSS architecture.

See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Testing

The Admin uses:

- Vitest.
- Testing Library.
- Testing Library DOM matchers.
- Testing Library User Event.
- Playwright.

Testing should cover:

- UI components.
- Forms.
- Authentication.
- Product management.
- Categories.
- Orders.
- Users.
- Blog.
- Banners.
- Slides.
- Settings.
- Critical administrative flows.

Typical checks:

```bash
pnpm lint
pnpm test
pnpm build
```

## CI/CD

GitHub Actions should validate:

1. Dependency installation.
2. Linting.
3. Type checking.
4. Unit/component tests.
5. Production build.
6. E2E tests where configured.
7. Quality checks where configured.

The Admin is deployed independently from the API and Storefront.

## Security

The Admin must never access MongoDB directly.

Authentication and authorization are delegated to the Armoniq API. Sensitive environment variables must remain server-side or otherwise protected according to Next.js environment-variable rules.

Administrative routes and actions must require appropriate authorization from the API.

## Deployment

The Admin is intended to be independently deployed on Vercel.

Deployment configuration and environment requirements are documented in the project documentation and the API integration documentation.

The project is designed to remain within free-tier limits suitable for portfolio use.

## License

This project is licensed under the MIT License.

See [`LICENSE`](LICENSE).

## Contributors

Developed by **Isabela Bedoya Gaviria**.
