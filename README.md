# Digital Inheritance Vault — Frontend

Vite + React + TypeScript + Tailwind frontend for the Digital Inheritance Vault,
fully integrated with the Express/Prisma backend.

## Stack
- React 18, Vite 5, TypeScript, Tailwind CSS
- React Router v6 (role-aware route guards; backend is the real authority)
- TanStack Query for server state, Axios for HTTP (HTTP-only cookies, silent 401 refresh)
- React Hook Form + Zod for forms/validation
- Recharts for dashboard charts, Lucide for icons

## Getting started
```bash
npm install
cp .env.example .env   # adjust VITE_API_PROXY_TARGET if your backend isn't on :4000
npm run dev
```

The dev server proxies `/api/*` to your backend (see `vite.config.ts`), so no CORS
configuration is needed locally as long as the backend runs on the proxied port.

## Build
```bash
npm run build   # type-checks with tsc -b, then builds to dist/
npm run preview
```

## Structure
```
src/
├── api/          # one module per backend resource; all HTTP calls live here
├── components/   # common/, dashboard/, vault/, scanner/, nominee/, admin/
├── context/      # AuthContext, ToastContext
├── layouts/      # PublicLayout, DashboardLayout (USER/NOMINEE), AdminLayout
├── pages/        # public/, user/, nominee/, admin/
├── routes/       # ProtectedRoute, RoleRoute
├── types/        # shared TS types mirroring backend models
├── utils/        # formatting helpers + shared constants
└── App.tsx        # route tree
```

## Security note
Route guards here (`ProtectedRoute`, `RoleRoute`) are UX conveniences only. Every
real authorization decision — role, resource ownership, and the nominee
three-condition access matrix (`isDeceased && verification.status === 'VERIFIED'
&& nominee.status === 'ACTIVE'`) — is enforced server-side on every request.
