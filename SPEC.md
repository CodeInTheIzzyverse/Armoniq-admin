# Armoniq Admin Specification

> **Project:** Armoniq  
> **Repository:** `admin`  
> **Application type:** Administrative web application  
> **Stack:** Next.js, React, TypeScript, SCSS, pnpm

## 1. Overview

Armoniq Admin is the independent administrative web application used to operate the Armoniq ecommerce platform.

It communicates with the centralized Armoniq API and provides authorized administrators with tools for managing products, categories, content, customers, orders, reviews, store branding, and dashboard information.

The application must be professional, responsive, modular, secure, accessible, and suitable for demonstrating production-oriented frontend development practices.

## 2. Product Vision

Provide a clean and efficient administration panel that allows store administrators to manage the Armoniq ecommerce ecosystem from a centralized interface.

The Admin application must prioritize:

- Clear information architecture.
- Efficient CRUD workflows.
- Reusable UI components.
- Strong form validation.
- Responsive design.
- Secure authenticated access.
- Consistent loading, error, empty, and confirmation states.
- Good accessibility.
- Maintainable TypeScript.
- Automated testing.
- CI/CD.

The application is a portfolio and learning project and must remain within free-tier infrastructure limits.

## 3. Functional Overview

Administrators must be able to:

- Authenticate securely.
- Access a protected dashboard.
- View business statistics.
- Manage products.
- Upload and manage product images.
- Manage categories and subcategories.
- Manage promotional banners.
- Manage homepage slides.
- Manage orders.
- Update order statuses.
- Manage tracking numbers.
- View registered users.
- Manage authorized user information.
- Moderate product reviews.
- Manage blog posts.
- Manage store branding.
- Manage store name.
- Manage isotipo.
- Manage header logo.
- Manage footer logo.
- Manage contact and social information.

The Admin application must consume the API rather than directly accessing MongoDB or third-party backend credentials.

## 4. Core Features

### 4.1 Authentication

Implement:

- Admin login.
- Session management.
- Access token handling.
- Refresh token handling.
- Logout.
- Session expiration handling.
- Protected routes.
- Authorization-aware UI.

Frontend protection must complement, never replace, backend authorization.

### 4.2 Dashboard

Display relevant operational information such as:

- Orders.
- Revenue.
- Customers.
- Products.
- Recent orders.
- Order status distribution.
- Sales trends.
- Relevant catalog statistics.

Use charts where they improve understanding.

### 4.3 Product Management

Provide:

- Product listing.
- Search.
- Filtering.
- Sorting.
- Pagination.
- Product creation.
- Product editing.
- Product deletion.
- Product media upload.
- Media ordering.
- Featured-product management.
- Validation.
- Confirmation dialogs.

### 4.4 Category Management

Provide:

- Category listing.
- Category creation.
- Category editing.
- Category deletion.
- Subcategory creation.
- Subcategory editing.
- Subcategory deletion.
- Category/subcategory relationships.
- Validation of dependent resources.

### 4.5 Banner Management

Provide CRUD functionality for promotional banners.

Administrators must be able to configure:

- Image.
- Title.
- Description.
- Destination URL.
- Active state.
- Display order.

### 4.6 Homepage Slide Management

Provide CRUD functionality for homepage slides.

Administrators must be able to configure:

- Image.
- Title.
- Description.
- CTA.
- Destination.
- Active state.
- Display order.

### 4.7 Order Management

Provide:

- Order listing.
- Search.
- Filtering.
- Sorting.
- Pagination.
- Order details.
- Order status updates.
- Payment status visibility.
- Shipping information.
- Tracking number management.

### 4.8 User Management

Provide:

- User listing.
- Search.
- Pagination.
- User details.
- Account information.
- Addresses.
- Order history.
- Role information.
- Authorized account actions.

### 4.9 Review Management

Provide:

- Review listing.
- Filtering.
- Rating visibility.
- Product association.
- Customer association.
- Review moderation.
- Authorized review deletion.

### 4.10 Blog Management

Provide:

- Blog listing.
- Search.
- Filtering.
- Pagination.
- Create post.
- Edit post.
- Delete post.
- Draft/published states.
- Slug.
- Cover image.
- Content.
- Metadata.

### 4.11 Store Settings

Administrators must be able to manage:

- Store name.
- Isotipo.
- Header logo.
- Footer logo.
- Contact information.
- Social links.

The UI must provide suitable previews and clear save/update feedback.

## 5. Requirements

Functional and non-functional requirements are defined in:

- [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)

The Admin application must comply with those requirements.

## 6. MVP

The MVP includes:

- Admin authentication.
- Protected routes.
- Dashboard.
- Product CRUD.
- Product media management.
- Category CRUD.
- Subcategory CRUD.
- Banner CRUD.
- Homepage slide CRUD.
- Order management.
- User listing.
- Review moderation.
- Blog CRUD.
- Store branding/settings.
- Responsive layout.
- Reusable UI components.
- Form validation.
- API integration.
- Unit/component testing.
- E2E testing for critical workflows.
- CI/CD.
- Vercel deployment.

## 7. Important Features

If time allows, prioritize:

- Advanced dashboard analytics.
- Drag-and-drop banner/slide ordering.
- Advanced data-table filtering.
- Bulk product operations.
- Bulk order operations.
- Rich blog editor.
- Audit log visualization.
- Better media management.
- Advanced user search.
- Export functionality.

## 8. Stretch Features

Optional enhancements:

- CSV product import/export.
- CSV order export.
- Scheduled blog publishing.
- Bulk image operations.
- Inventory alerts.
- Advanced analytics.
- Product variant management.
- Coupon management.
- Notification center.
- Real-time administrative notifications.

## 9. Out of Scope

- Direct database access.
- Direct payment-provider secret handling.
- Microservices.
- Kubernetes.
- Theme builder.
- Arbitrary store color palette customization.
- Customer-facing ecommerce functionality.
- Features unrelated to store administration.
- Enterprise-grade multi-tenant administration.
- Full CMS/page-builder functionality.

## 10. Constraints

- Next.js + React + TypeScript.
- pnpm only.
- SCSS only for styling; no Tailwind CSS.
- Mobile-first responsive design.
- Reusable UI and feature components.
- API communication through the Armoniq API.
- Environment variables must not be exposed.
- `.env.example` must be included.
- Authentication state must be handled securely.
- Forms must use React Hook Form and Zod where applicable.
- Server state must use TanStack Query where applicable.
- Client state may use Zustand.
- Icons must use Lucide React.
- Charts may use Recharts.
- Media upload UI should use React Dropzone.
- Testing must use Vitest, Testing Library, and Playwright.
- Quality tooling includes ESLint, Prettier, Husky, lint-staged, Commitlint, and SonarCloud.
- CI/CD must use GitHub Actions.
- Deployment is independent from the API and Storefront.
- Planned deployment platform: Vercel.

## 11. Technology Stack

- Next.js.
- React.
- TypeScript.
- SCSS.
- Axios.
- Zustand.
- TanStack Query.
- React Hook Form.
- Zod.
- Lucide React.
- date-fns.
- Recharts.
- React Dropzone.
- Vitest.
- Testing Library.
- Playwright.
- GitHub Actions.
- Vercel.

## 12. Architecture Principles

The application should separate:

- App routes/pages.
- Layout components.
- UI components.
- Feature components.
- API services.
- Hooks.
- Client state.
- Server state.
- Types.
- Constants.
- Utilities.
- Styles.
- Tests.

Components should remain focused and reusable.

Business logic that belongs to the backend must not be duplicated unnecessarily in the frontend.

## 13. UX and Accessibility

The application must provide:

- Responsive navigation.
- Keyboard-accessible controls.
- Visible focus states.
- Semantic HTML.
- Accessible forms.
- Accessible dialogs.
- Proper labels.
- Clear validation errors.
- Loading states.
- Empty states.
- Error states.
- Confirmation for destructive operations.

## 14. Definition of Done

An Admin feature is complete when:

- UI is implemented.
- API integration works.
- Loading, error, empty, and success states exist.
- Forms are validated.
- Authorization behavior is respected.
- Responsive behavior is verified.
- Accessibility considerations are addressed.
- Unit/component tests exist where applicable.
- E2E coverage exists for critical flows.
- Documentation is updated where necessary.
- Linting passes.
- Type checking passes.
- Tests pass.
- Production build succeeds.

## 15. Documentation References

- [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/TESTING.md`](docs/TESTING.md)

The API repository is the authoritative source for backend API, authentication, database, security, and deployment specifications.
