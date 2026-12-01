# AGENTS.md

Guidance for coding agents working in this repository. Read this before changing code.

## 1. Project Overview

Fitness-Agent is a full-stack AI fitness application with:

- Email/password registration and login, with JWT authentication stored in an HttpOnly cookie.
- Multi-step onboarding covering profile, fitness goals, body composition, medical history, medications, allergies, food preferences, eating habits, food availability, workout preferences/schedule, exercise restrictions, work-life, personalization, and data-sharing consent.
- Dashboard, profile viewing/editing, body measurement history, and body composition history.
- Daily tracking for food, water, workouts, sleep, sports activities, and body measurements.
- AI food and workout recommendations powered by a local Ollama model, with deterministic nutrition and restriction filtering layered around the model.

Architecture:

```text
React SPA (Vite, :5173)
  -> graphql-request
  -> Express 5 + Apollo Server (:3001/graphql)
  -> thin TypeGraphQL resolvers
  -> services (validation, business logic, TypeORM access)
  -> PostgreSQL

AI recommendation services
  -> build user context from PostgreSQL
  -> prompt local Ollama (:11434)
  -> validate structured output with Zod
  -> deterministically filter restrictions and calculate nutrition
```

The repo is two independent npm projects, not an npm workspace. Root scripts only orchestrate them. Note that the root `dev` script currently depends on `concurrently`, which is not installed at the root; see Section 10 for the working commands.

Repository state note: This document describes the current working tree, not the last commit. The AI recommendation feature (`server/src/AI/`, `server/src/Nutrition/`, `server/src/Resolver/RecommendationResolver.ts`, migration `1793000004000-AddFoodNutritionDetails.ts`, the recommendation pages/API/types, and this file) is currently uncommitted/untracked. Do not run `git clean`, `git reset --hard`, or `git checkout -- .`; preserve these files. A clean checkout of the last commit will not contain them.

Known current gaps:

- No automated tests, test framework, CI, Docker, or deployment configuration.
- No server-side lint script.
- No GraphQL code generation; frontend types and GraphQL documents are maintained manually.
- In the current working tree, `server/src/AI/agents/` and `server/src/AI/data/` exist but are empty. Do not assume agent classes or datasets exist there. They are absent from a checkout of the last commit (see the repository state note).
- `client/README.md` is the default Vite template, not project documentation.
- AI recommendations are generated on demand and are not persisted.

## 2. Technology Stack

| Area | Technology |
| --- | --- |
| Root tooling | npm scripts; the root `dev` script uses `concurrently`, which is currently installed only under `server/` and is not available at the root |
| Client | React 19, TypeScript 6.0, Vite 8.3, MUI 9, MUI X date pickers, React Router 7, TanStack Query 5, `graphql-request` 7, GraphQL 16, dayjs |
| Server | Node.js, Express 5, Apollo Server 5, TypeGraphQL 2 (release candidate), TypeScript 7.0, TypeORM 1.1, `pg` 8, PostgreSQL |
| Authentication | `jsonwebtoken`, `bcryptjs` |
| Validation | Manual service validation; Zod for AI structured output |
| AI | LangChain core 1.3, `@langchain/ollama` 1.3, Ollama, default model `qwen3:4b` |
| Client lint | Oxlint, with no project `.oxlintrc` |
| Tests | None configured |

Version ranges above are intentionally approximate; use the exact versions in `client/package.json` and `server/package.json`. No Node version is pinned in the repo.

## 3. Project Structure

```text
.
├── package.json                 # Root dev/start orchestration
├── client/
│   ├── index.html
│   ├── vite.config.ts
│   └── src/
│       ├── api/                 # GraphQL request wrappers + query keys
│       ├── components/          # Shared and domain components
│       ├── context/             # AuthContext, OnboardingContext
│       ├── graphql/             # Query/ and Mutation/ gql documents
│       ├── pages/               # Route-level pages, grouped by domain
│       ├── types/               # Manually maintained client-side types
│       ├── utils/               # Formatting and calculation helpers
│       ├── validation/          # Form validation helpers
│       ├── App.tsx
│       ├── main.tsx             # Providers, MUI theme, TanStack Query
│       ├── router.tsx           # createBrowserRouter route tree
│       └── theme.ts
└── server/
    ├── migrations/              # Sequential TypeORM migrations, raw SQL
    └── src/
        ├── Arguments/           # GraphQL @InputType classes
        ├── Model/               # TypeORM entities, often also @ObjectType
        ├── Resolver/            # Thin GraphQL resolvers
        ├── Response/            # GraphQL @ObjectType output classes
        ├── Service/             # Validation, business logic, TypeORM access
        ├── AI/
        │   ├── config/          # Ollama model configuration
        │   ├── prompts/         # System/user message builders
        │   ├── services/        # Recommendation workflows
        │   ├── tools/           # User context builders
        │   ├── types/           # Zod schemas and shared AI types
        │   ├── agents/          # Empty placeholder
        │   └── data/            # Empty placeholder
        ├── Nutrition/           # Static food catalog + deterministic calculator
        ├── auth.ts              # JWT/cookie/auth helpers
        ├── database.ts          # TypeORM DataSource + entity registry
        └── server.ts            # Apollo/Express startup
```

Placement rules:

- Route-level UI goes under `client/src/pages/<domain>/`.
- Reusable UI goes under `client/src/components/`, using a domain subfolder when appropriate.
- GraphQL request functions and TanStack query keys go under `client/src/api/`; pages should not build GraphQL requests directly.
- GraphQL operation documents go under `client/src/graphql/Query/` or `client/src/graphql/Mutation/` as uppercase-named `gql` constants.
- Server resolvers stay thin. Authentication, argument reading, transport-level input checks, and response mapping may live in resolvers; business validation, ownership checks, transactions, and business rules belong in services.
- New TypeORM entities must be added to the explicit entity list in `server/src/database.ts` and backed by a migration.

## 4. Coding Conventions

Formatting and TypeScript:

- Use 2-space indentation, semicolons, double quotes, and trailing commas in multiline literals. There is no Prettier/ESLint config, so match neighboring code rather than reformatting.
- Do not reformat unrelated code. Keep diffs focused.
- Use `import type` for type-only imports. This is required by the client's `verbatimModuleSyntax`.
- The client has `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, and `erasableSyntaxOnly`.
- The server has `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`. Handle possibly missing indexed values and optional properties explicitly.
- Prefer concrete types over `any`. Reuse existing response/input types instead of duplicating shapes.
- Keep comments rare; follow the existing self-documenting style.

Naming and exports:

- Types, components, entity classes, resolvers, and response classes use PascalCase.
- Functions, variables, query keys, and methods use camelCase.
- GraphQL operation constants use UPPER_SNAKE_CASE.
- Database columns use snake_case, while TypeORM/GraphQL properties use camelCase.
- Follow the neighboring export pattern: server models/resolvers/services typically use default exports; client pages use default exports; reusable client components and many argument/response classes use named exports.

React/frontend:

- Use functional components and hooks. Keep hooks at the top level of components.
- Use MUI components and the `sx` prop for styling. Use the theme in `client/src/theme.ts` rather than scattered colors where practical.
- Reuse `AppHeader`, onboarding components, `SectionCard`, and existing dialogs/layout components before creating new primitives.
- Use TanStack Query for server state and mutations. Add/invalidate domain query keys from the corresponding `client/src/api/*` module.
- Use React context only for cross-cutting state such as auth session and the in-progress onboarding draft.
- Client validation improves UX but is not authoritative. Mirror important rules on the server.
- Convert GraphQL errors through the existing helpers (`get*ErrorMessage`) so `ClientError` messages are surfaced consistently.

Server/services:

- Resolvers should authenticate when the operation requires it, read arguments, perform transport-level checks, and delegate. Some flows (for example onboarding) delegate the missing-auth check to the service and return `{ success, message }` instead of throwing. Response mapping and simple input checks in resolvers are acceptable; business rules and direct repository logic are not.
- Services own business validation, normalization, ownership checks, TypeORM calls, and transactions.
- TypeGraphQL is configured with `validate: false`, so decorators do not validate input. Manual service validation is mandatory.
- Follow existing error style:
  - Authentication/onboarding/tracking/profile update flows commonly return `{ success, message }` for expected failures.
  - Protected query and recommendation failures throw `GraphQLError` with extension codes.
  - Onboarding-style flows may handle missing authentication in the service and return `{ success: false }`.
- Normalize emails to lowercase and trim user text before storage.
- Convert nullable numeric database values to numbers in response mapping helpers, and back to decimal strings when writing.

## 5. Database Conventions

- PostgreSQL is the only configured database. `DB_TYPE` appears in `.env.example` but the DataSource is hardcoded to `postgres`.
- `synchronize` is `false`. Never enable it. Schema changes require a migration in `server/migrations/`.
- Entities are explicitly imported and listed in `server/src/database.ts`; discovery is not automatic.
- Use UUID primary keys via `@PrimaryGeneratedColumn("uuid")`.
- Declare explicit database column names in snake_case with `name: "..."`; keep class properties camelCase.
- `numeric` columns are represented as strings by TypeORM. Convert with service helpers such as `toNumber`/`toInteger` and serialize with a decimal-string helper when writing.
- Dates use `YYYY-MM-DD` strings. Times use `HH:mm` strings. Timestamp columns use `timestamptz`.
- List-like fields are stored as `jsonb` arrays with defaults such as `'[]'`.
- Add indexes for frequent user-scoped and date-scoped lookups, following names like `IDX_<table>_<columns>`.
- User-owned profile/onboarding rows generally use `onDelete: "RESTRICT"`. Tracking rows generally use `CASCADE`. `body_compositions.body_measurement_id` uses `SET NULL`.
- Most mutable entities have `created_at` and `updated_at`; `users` has neither. Some tracking/reference rows only need `created_at`; follow existing models.
- Multi-entity writes must use `database.transaction(...)`. Preserve existing rows on updates and recalculate dependent values only when required.
- Migrations are sequential, raw SQL, and implement both `up` and `down`. Existing names use `1793000000000-...` through `1793000004000-...`; create a later timestamp for new migrations.
- Do not rewrite an already-applied migration destructively. Add a new migration for further schema/data changes.
- Migrations are not run at server startup. Run them explicitly before starting a version that depends on them.
- There is no database seed process. Food nutrition data is a static TypeScript catalog in `server/src/Nutrition/foodCatalog.ts`.

## 6. GraphQL Conventions

- The schema is code-first via TypeGraphQL and generated at server startup. There is no checked-in SDL file.
- `buildSchema` uses `validate: false`; input decorators are not validation. Validate in services.
- Organize server GraphQL types by role:
  - `Arguments/` for `@InputType`.
  - `Response/` for `@ObjectType` outputs.
  - `Model/` for TypeORM entities, with `@ObjectType`/`@Field` only where intentionally exposed.
  - `Resolver/` for query/mutation entry points.
- Query fields generally use `get*` naming; current exceptions are `health` and `previewFoodNutrition`. Mutations use action verbs such as `createUser`, `completeOnboarding`, `updateMyProfile`, `addFoodIntake`, `recommendFood`.
- Use explicit GraphQL types (`ID`, `Int`, `Float`, `String`, `Boolean`) and explicitly mark nullable fields. Do not rely on inference.
- Never expose sensitive columns. In particular, `User.password` has no `@Field`.
- The Apollo context is `{ userId, res }`. `userId` comes only from verified JWT; it is not a GraphQL input.
- Every user-specific operation must scope reads/writes by the authenticated user. Services use ownership lookups such as `findOwned` before update/delete.
- Use `GraphQLError` extension codes consistently: `UNAUTHENTICATED`, `NOT_FOUND`, `BAD_USER_INPUT`, `AI_SERVICE_UNAVAILABLE`.
- Mutation responses commonly include `success`, `message`, and sometimes `id`. Preserve these shapes when extending operations.

Main operations:

- Auth: `health`, `createUser`, `loginUser`, `logoutUser`.
- Onboarding: `completeOnboarding`.
- Profile: `getMyProfile`, `getDashboard`, `updateMyProfile`.
- Tracking: `getDailyTracking`, food/water/workout/sleep/sports CRUD, `getBodyMeasurementHistory`, body measurement CRUD.
- Recommendations: `getFoodCatalog`, `previewFoodNutrition`, `recommendFood`, `recommendWorkout`.

Client GraphQL:

- Store queries/mutations as `gql` constants under `client/src/graphql/{Query,Mutation}/`.
- Put request functions in `client/src/api/` and export domain query-key objects there.
- Keep frontend types in `client/src/types/` in sync with the GraphQL response shape manually.
- There is no codegen. When changing an operation, update the document, API types/wrappers, and consuming UI together.
- Prefer variables over string interpolation. Request only the fields the UI needs.

Adding an operation requires coordinated changes:

1. Server argument/input class.
2. Server response class.
3. Resolver method with authentication and delegation.
4. Service logic and validation.
5. Client GraphQL document.
6. Client API wrapper and types.
7. UI integration and TanStack Query invalidation where relevant.

## 7. Authentication and Security Boundaries

- The JWT cookie is named `fitness_agent_token`.
- Cookie options: `httpOnly`, `sameSite: "lax"`, `path: "/"`, and `secure` only when `NODE_ENV === "production"`.
- Registration tokens default to 7 days; login tokens are 1 day, or 30 days with `rememberMe`.
- A Bearer-token fallback exists on the server, and the client has helpers for it in `client/src/api/auth.ts`; `graphqlClient` sends an `Authorization` header when a token is present. Current login/register flows do not store a token in localStorage, and `AuthContext` only clears the stored value, so the client Bearer path is effectively dormant. Treat the HttpOnly cookie as the active session mechanism.
- `JWT_SECRET` is required. Passwords are hashed with bcryptjs using 10 salt rounds. Never log or return raw passwords or secrets.
- `context.userId` is derived from a verified token only. Never accept a caller-supplied user ID as authorization.
- Any service that updates/deletes a user-owned record must verify ownership before mutation.
- CORS is fixed to `http://localhost:5173` with credentials enabled. If ports change, update CORS and the client GraphQL endpoint together.
- The client GraphQL endpoint is hardcoded to `http://localhost:3001/graphql`. Server port changes must be reflected there.
- `.env` files are ignored. The current root `.gitignore` also ignores `.env.example`, and `server/.env.example` exists locally but is untracked, so a fresh clone may not contain it. Never commit real secrets. If a tracked placeholder template is needed, add it deliberately after confirming it contains only placeholders.
- AI safety is a security boundary:
  - Deterministic code must enforce recorded allergies, intolerances, dislikes, injuries, and exercise restrictions.
  - Never trust the model to calculate nutrition or guarantee restriction compliance.
  - Do not add diagnostic or medication-change advice to prompts or generated output.

## 8. AI Implementation Conventions

- Use `ChatOllama` from `@langchain/ollama` through `createOllamaModel()` in `server/src/AI/config/ollama.ts`.
- Model configuration:
  - `OLLAMA_MODEL` defaults to `qwen3:4b`.
  - `OLLAMA_BASE_URL` defaults to `http://localhost:11434`.
  - `temperature` is 0.3, `think` is disabled, context window is 16384, and prediction cap is 2048.
- AI code is split by responsibility:
  - `prompts/`: system rules and message builders.
  - `types/`: Zod output schemas and shared AI types.
  - `tools/`: user context loaded from PostgreSQL.
  - `services/`: orchestration and deterministic post-processing.
- Current recommendation flow:
  1. Build user context scoped to the authenticated user.
  2. Invoke the Ollama model with `.withStructuredOutput(zodSchema)`.
  3. Treat the result as untrusted.
  4. Filter conflicts deterministically and add warnings.
  5. Calculate nutrition from the static catalog, never from model-provided numbers.
  6. Normalize allowed enum values and return the GraphQL response.
- Food context includes profile, goal, body data, food preferences, eating habits, availability, allergies, active medical conditions, medications, exercise restrictions, avoid terms, today's intake, and the catalog.
- Workout context includes profile, goal, body data, workout preferences/schedule/restrictions, active medical conditions, recent workouts, sleep, and sports activity. Recent workouts use 14 days; recovery data uses 7 days.
- Food post-processing:
  - Remove ingredients conflicting with allergies, intolerances, dislikes, or mapped allergen keywords.
  - Resolve catalog items by ID or name.
  - Exclude unmatched ingredients from nutrition totals and warn.
  - Do not state model-generated calorie/macronutrient values as facts.
- Workout post-processing:
  - Parse restrictions/injuries/dislikes and remove conflicting exercises.
  - Add safety precautions for joint pain, injuries, and doctor-provided restrictions.
- Recommendation requests are limited to 1000 characters. Catalog search is capped at 200 items.
- Current error mapping: `RecommendationError` maps to `BAD_USER_INPUT`. The recommendation services wrap model/Ollama invocation failures in `RecommendationError`, so an unavailable Ollama currently returns `BAD_USER_INPUT` with a model-availability message. `AI_SERVICE_UNAVAILABLE` is reserved for unexpected non-`RecommendationError` failures.
- `getFoodCatalog` and `previewFoodNutrition` are deterministic and do not require Ollama. Only recommendation generation does.
- Do not weaken prompt safety rules or bypass deterministic filtering when adding features.
- Do not invent agent classes in `AI/agents/` or data files in `AI/data/`; those directories are currently placeholders.

Adding a new AI feature should include a prompt builder, Zod schema, service, user-context loader, response type, resolver method, frontend document/API/type, and explicit deterministic validation.

## 9. Development Boundaries

- Do not enable TypeORM `synchronize`.
- Do not change the database schema without a migration, and do not alter applied migrations destructively.
- Do not bypass authentication, trust client-provided user IDs, or weaken ownership checks.
- Do not move business logic into resolvers or GraphQL request wrappers.
- Do not duplicate nutrition values or manually estimate nutrition in UI/AI code; use `NutritionService` and the catalog.
- Do not let the LLM compute or be the source of truth for nutrition, restrictions, or medical safety.
- Do not commit `.env`, credentials, tokens, or real secrets.
- Do not change ports/endpoints/CORS in only one place; keep server, CORS, and client configuration consistent.
- Do not add dependencies casually. Check the relevant `package.json` first and use the existing stack where possible.
- Do not add a test framework, formatting stack, codegen, Docker, or CI unless the task calls for it.
- Do not refactor unrelated modules or reformat large files as part of a focused fix.
- Do not assume uncommitted work is yours. Preserve existing working-tree changes; see the repository state note in Section 1 before running Git commands.
- There is no automated test safety net; changes to auth, onboarding, tracking, migrations, or AI filtering need manual verification.

## 10. Testing and Validation

There is no automated test suite. Root and server `test` scripts are failing placeholders; the client has no test script. Never claim tests passed when only a build or manual check was run.

Install dependencies separately; the root project currently has no dependencies or lockfile. Its `dev` script therefore needs `concurrently` on `PATH`, which the current setup does not provide:

```bash
npm install --prefix client
npm install --prefix server
```

Run production builds and the client linter:

```bash
npm run build --prefix server   # tsc, including src and migrations
npm run build --prefix client   # tsc -b && vite build
npm run lint --prefix client    # oxlint with default configuration
```

Start development with two terminals:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

The root `package.json` also defines `npm run dev`, which is intended to run both commands with `concurrently`. In the current repository `concurrently` is not available at the root (it is installed only under `server/node_modules`), so the root command fails with `concurrently: command not found`. Use the two-terminal commands above, or install `concurrently` at the root if you are intentionally changing project configuration.

The server uses `tsx watch src/server.ts`; the client uses Vite and expects port 5173 because of CORS. From the repo root, `npm run start` delegates to `npm run start --prefix server` and runs TypeScript directly with `tsx`.

Database migrations:

```bash
cd server
npm run migration:run
# or
npm run migration:revert
```

Required server environment comes from `server/.env`. In the current working tree, `server/.env.example` exists locally but is ignored and untracked, so a fresh clone may not include it; create `server/.env` manually from the template if it is present:

```text
DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
PORT (optional, defaults to 3001)
JWT_SECRET (required)
OLLAMA_BASE_URL (optional, defaults to http://localhost:11434)
OLLAMA_MODEL (optional, defaults to qwen3:4b)
```

Run server commands from `server/` (or via `--prefix server`) so `dotenv.config()` loads `server/.env`.

Quick server health check after startup:

```bash
curl -s http://localhost:3001/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"{ health }"}'
```

Manual validation checklist for relevant changes:

- Register, log in, reload, and log out; confirm protected routes redirect correctly.
- Complete onboarding while authenticated; confirm `onboardingCompleted` updates.
- Load dashboard/profile and edit profile sections.
- Add/update/delete food, water, workout, sleep, sports activity, and body measurements; confirm daily totals update.
- Search the food catalog, preview nutrition for valid and invalid quantities/units, and add a catalog item to tracking.
- For AI changes, ensure Ollama is running and the configured model is available, then test recommendations, feedback-based alternatives, and restriction filtering.
- For schema changes, run the migration and verify both the affected feature and an existing user's data.

Notes:

- `vite preview` defaults to port 4173, which does not match the server's fixed CORS origin (`http://localhost:5173`). Use the dev server or update CORS deliberately.
- The server `start` script runs TypeScript directly with `tsx`; it does not serve `dist`.
- When Ollama is unavailable, recommendation generation currently returns `BAD_USER_INPUT` because model invocation failures are wrapped in `RecommendationError`; `AI_SERVICE_UNAVAILABLE` is used only for unexpected non-`RecommendationError` failures. Catalog and nutrition preview requests still work.
