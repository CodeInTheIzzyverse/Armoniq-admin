# Armoniq Admin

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
| Framework | Next.js |
| UI Library | React |
| Language | TypeScript |
| Package Manager | pnpm |
| Styling | SCSS |
| HTTP Client | Axios |
| Server State | TanStack Query |
| Client State | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Icons | Lucide React |
| Date Utilities | date-fns |
| Charts | Recharts |
| File Upload UI | React Dropzone |
| Unit/Component Testing | Vitest |
| Component Testing | Testing Library |
| E2E Testing | Playwright |
| Code Quality | ESLint + Prettier |
| Git Hooks | Husky + lint-staged + Commitlint |
| Code Analysis | SonarCloud |
| CI/CD | GitHub Actions |
| Deployment | Vercel |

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
| [`docs/TESTING.md`](docs/TESTING.md) | Testing strategy |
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
