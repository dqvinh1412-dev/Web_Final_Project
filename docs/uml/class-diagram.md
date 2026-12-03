# UML Class Diagram & Architecture Specification

**Project:** Anime Sub — Frontend Web Platform (`fe-web-project`)  
**Standard:** UML 2.x  
**Author:** Winston — Senior Software Architect  
**Source Diagram:** [`class-diagram.puml`](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/docs/uml/class-diagram.puml)  
**Rendered Diagram:** [`class-diagram.svg`](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/docs/uml/class-diagram.svg)  

---

## 1. Executive Architecture Summary

The `FE_Web_Project` is an interactive Single Page Application (SPA) built using **React 19**, **TypeScript**, **React Router v7**, **Zustand v5** with persistence middleware, and **Tailwind CSS v4**.

The authentication module adheres to a clean **Layered Architecture** featuring the **Strategy Pattern** for data-service abstraction. This permits fluid switching between a local, zero-backend mock engine (`MockAuthService` backed by `localStorage` and simulated JWT tokens) and a live remote REST backend (`RestAuthService` communicating via `fetch`).

```
┌─────────────────────────────────────────────────────────────┐
│              Presentation Layer (Pages & UI)                │
│  LoginPage, RegisterPage, ForgotPasswordPage, HomePage ... │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
┌───────────────────────────────┐ ┌───────────────────────────┐
│     State Management Layer    │ │   Service Contract Layer  │
│  useAuthStore (Zustand Store) │ │    AuthService (Interface) │
└──────────────┬────────────────┘ └─────────────┬─────────────┘
               │                                │
               └───────────────┬────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              Data & Persistence Providers                   │
│   MockAuthService (Local JWT)  │  RestAuthService (HTTP API)│
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Package Organization & Detected Types

The codebase entities are decomposed into 5 structural packages:

### 2.1 Core Types & Domain Models (`src/types/auth.ts`, `src/lib/utils.ts`)

| Entity | UML Stereotype | Responsibilities | Key Attributes & Methods |
| :--- | :--- | :--- | :--- |
| **`User`** | `<<interface>>` | Core authenticated entity identity | `id: string`, `fullName: string`, `email: string`, `provider: 'credentials' \| 'google'` |
| **`AuthProvider`** | `<<enumeration>>` | Identity authentication provider discriminator | `'credentials'`, `'google'` |
| **`RegisterPayload`** | `<<interface>>` | DTO for user account creation | `fullName: string`, `email: string`, `password: string` |
| **`LoginPayload`** | `<<interface>>` | DTO for credential validation | `email: string`, `password: string` |
| **`AuthResponse`** | `<<interface>>` | Composite response containing token and user profile | `user: User`, `accessToken: string` |
| **`ForgotPasswordResponse`**| `<<interface>>` | Confirmation message and optional token for mock demo | `message: string`, `mockResetToken?: string` |
| **`ResetPasswordPayload`** | `<<interface>>` | DTO submitting updated password token | `token: string`, `newPassword: string` |
| **`PasswordRuleEvaluation`** | `<<interface>>` | Value object containing 3-factor rule check | `minLength: boolean`, `hasLetter: boolean`, `hasNumber: boolean`, `isValid: boolean` |
| **`PasswordRuleValidator`**| `<<utility>>` | Deterministic validation functions | `evaluatePasswordRules(password)`, `EMAIL_PATTERN` |

### 2.2 Service Layer & Persistence (`src/services/authService.ts`)

| Entity | UML Stereotype | Responsibilities | Key Attributes & Methods |
| :--- | :--- | :--- | :--- |
| **`AuthService`** | `<<interface>>` | Service contract defining all authentication operations | `register()`, `login()`, `logout()`, `requestPasswordReset()`, `validateResetToken()`, `resetPassword()`, `getGoogleOAuthRedirectUrl()`, `resolveOAuthCallbackToken()`, `getCurrentUser()` |
| **`AuthApiError`** | `<<exception>>` | Specialized error extending built-in `Error` | `status: number`, `name: string`, `constructor(message, status)` |
| **`MockAuthService`** | `<<service>>` | In-browser simulated authentication engine | Manages `localStorage` mock users, validates hashes, issues mock JWTs |
| **`RestAuthService`** | `<<service>>` | Remote HTTP REST client | Calls `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/forgot-password`, `/auth/reset-password` |
| **`AuthServiceFactory`** | `<<factory>>` | Environment-aware selector singleton | Evaluates `VITE_USE_MOCK_AUTH` and exports `authService` instance |
| **`StoredMockUser`** | `<<interface>>` | Internal mock storage model extending `User` | Inherits `User`, adds `passwordHash: string` |
| **`StoredResetToken`** | `<<interface>>` | Internal mock token entity | `email: string`, `token: string`, `expiresAt: number` |

### 2.3 State Management Layer (`src/store/authStore.ts`)

| Entity | UML Stereotype | Responsibilities | Key Attributes & Methods |
| :--- | :--- | :--- | :--- |
| **`AuthState`** | `<<interface>>` | State snapshot contract and action signatures | `user: User \| null`, `accessToken: string \| null`, `isAuthenticated: boolean`, `isHydrating: boolean`, `setSession()`, `clearSession()`, `logout()`, `hydrateSession()` |
| **`useAuthStore`** | `<<store / hook>>` | Zustand reactive singleton with `persist` middleware | Synchronizes session to `localStorage` key `'wnd-auth-session'`, triggers store subscriber re-renders |

### 2.4 UI Presentation Primitives (`src/components/ui/auth-primitives.tsx`)

| Component | UML Stereotype | Responsibilities |
| :--- | :--- | :--- |
| **`SplitStageAuthShell`** | `<<component>>` | Responsive split-layout shell (showcase stage left, obsidian form right). |
| **`BrandWordmark`** | `<<component>>` | Brand logo mark and typography lockup. |
| **`AuthTextInput`** | `<<component>>` | Accessible form text input with Radix UI Label and error slot. |
| **`PasswordInput`** | `<<component>>` | Form password field featuring interactive show/hide toggle. |
| **`PasswordRequirementChips`** | `<<component>>` | Real-time requirement chip list (8+ characters, 1 letter, 1 number). |
| **`PrimaryCtaButton`** | `<<component>>` | Primary action button with spinner state and hover glow. |
| **`GoogleOAuthButton`** | `<<component>>` | Multi-color Google SVG icon button for SSO flow. |
| **`AuthStatusBanner`** | `<<component>>` | Feedback banner handling `'info'` and `'error'` alert variants. |
| **`AuthDivider`** | `<<component>>` | Separator line with text label ("or continue with email"). |

### 2.5 Presentation - Pages & Routing (`src/App.tsx`, `src/pages/*`)

| Entity | UML Stereotype | Responsibilities |
| :--- | :--- | :--- |
| **`App`** | `<<entrypoint>>` | Top-level application component wrapping `BrowserRouter`. |
| **`AppRoutes`** | `<<router>>` | Declarative route definition table with path matching. |
| **`ProtectedRoute`** | `<<guard>>` | Higher-order wrapper verifying valid `accessToken` and session hydration before rendering child routes. Redirects guests to `/login`. |
| **`GuestRoute`** | `<<guard>>` | Guard wrapper preventing already authenticated users from accessing sign-in / registration screens. Redirects to `/`. |
| **`LoginPage`** | `<<page>>` | Credential sign-in screen, Google OAuth trigger, navigates to `/` on success. |
| **`RegisterPage`** | `<<page>>` | Registration screen with live password requirement validation, navigates to `/login` with pre-filled email. |
| **`ForgotPasswordPage`** | `<<page>>` | Password recovery initiation form; provides instant mock link in demo mode. |
| **`ResetPasswordPage`** | `<<page>>` | Password renewal form with automatic token validity check upon mounting. |
| **`OAuthCallbackPage`** | `<<page>>` | Handler for `/auth/callback?token=...`, resolving token and setting session store. |
| **`SessionHydratingScreen`** | `<<component>>` | Centered loading screen displayed while validating persistent tokens. |
| **`ProtectedHomePage`** | `<<page>>` | Authenticated user dashboard displaying user profile, active media continue rail, and sign-out control. |

---

## 3. Relationships & Cardinalities

```mermaid
classDiagram
    direction TB

    class User {
        +string id
        +string fullName
        +string email
        +AuthProvider provider
    }

    class AuthResponse {
        +User user
        +string accessToken
    }

    class AuthService {
        <<interface>>
        +register(RegisterPayload)
        +login(LoginPayload)
        +logout(string)
        +getCurrentUser(string)
    }

    class MockAuthService {
        +register()
        +login()
        +logout()
    }

    class RestAuthService {
        +register()
        +login()
        +logout()
    }

    class AuthState {
        <<interface>>
        +User user
        +string accessToken
        +boolean isAuthenticated
        +setSession()
        +logout()
    }

    class useAuthStore {
        <<store>>
        +getState()
        +setState()
    }

    class LoginPage {
        <<page>>
        +onSubmit()
        +handleGoogleSignIn()
    }

    AuthResponse "1" *-- "1" User : Composition
    MockAuthService ..|> AuthService : Realization
    RestAuthService ..|> AuthService : Realization
    useAuthStore ..|> AuthState : Realization
    AuthState "1" o-- "0..1" User : Aggregation
    useAuthStore ..> AuthService : Dependency (logout, hydrate)
    LoginPage ..> AuthService : Dependency (login)
    LoginPage ..> useAuthStore : Dependency (setSession)
```

### 3.1 Realization (Interface Implementation)
- `MockAuthService` $\xrightarrow{\text{implements}}$ `AuthService`
- `RestAuthService` $\xrightarrow{\text{implements}}$ `AuthService`
- `useAuthStore` $\xrightarrow{\text{implements}}$ `AuthState`

### 3.2 Generalization (Inheritance)
- `AuthApiError` $\xrightarrow{\text{extends}}$ `Error` (Standard JavaScript `Error`)
- `StoredMockUser` $\xrightarrow{\text{extends}}$ `User` (Appends `passwordHash` for private storage)

### 3.3 Composition ($1 \to 1$)
- `AuthResponse` $\blacklozenge\hspace{-3pt}\longrightarrow$ `User`: An authentication response strictly encapsulates exactly one user entity.
- `App` $\blacklozenge\hspace{-3pt}\longrightarrow$ `AppRoutes`: `App` owns the child `AppRoutes` tree directly.

### 3.4 Aggregation ($1 \to 0..1$)
- `AuthState` $\lozenge\hspace{-3pt}\longrightarrow$ `User`: The state store holds a reference to the active `User` if logged in, or `null` if unauthenticated. The `User` domain model can exist independently of the session store.

### 3.5 Direct Dependencies
- `useAuthStore` $\dashrightarrow$ `AuthService`: Invokes `authService.logout(currentToken)` and `authService.getCurrentUser(token)`.
- `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `OAuthCallbackPage` $\dashrightarrow$ `AuthService`: Each page directly triggers service operations corresponding to their workflow.
- `ProtectedRoute`, `GuestRoute`, `LoginPage`, `OAuthCallbackPage`, `ProtectedHomePage` $\dashrightarrow$ `useAuthStore`: Interact with reactive auth state.

---

## 4. Architectural Decisions & Trade-Offs

1. **Pluggable Mock Engine vs. Remote API (Strategy Pattern)**:
   - *Rationale*: Frontend features can be fully developed, previewed, and tested with realistic JWT behavior without requiring a backend server or database during early-stage iterations.
   - *Trade-off*: Additional client-side code volume in `authService.ts`. Mitigated by keeping mock helpers localized and tree-shakeable.
2. **Micro-Store with Zustand & Persistence Middleware**:
   - *Rationale*: Zustand provides zero-boilerplate, hook-based reactivity with no context provider wrapping necessary. `persist` handles local storage synchronization natively.
   - *Trade-off*: Session tokens remain in `localStorage`. In high-security production environments, HttpOnly cookie authentication via `RestAuthService` is recommended.
3. **Decoupled UI Primitives**:
   - *Rationale*: `auth-primitives.tsx` concentrates UI styling, accessibility attributes (ARIA), and layout structure, ensuring that `LoginPage`, `RegisterPage`, etc., only deal with routing and form orchestration.

---

## 5. Instructions for Viewing and Editing

### 5.1 Viewing the Diagram
- **SVG Format**: Open [`docs/uml/class-diagram.svg`](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/docs/uml/class-diagram.svg) directly in any modern browser, VS Code image viewer, or Markdown previewer.
- **PlantUML Source**: Open [`docs/uml/class-diagram.puml`](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/docs/uml/class-diagram.puml) in VS Code with the **PlantUML** extension (`jebbs.plantuml`), or paste the content into any online viewer such as [PlantText](https://www.planttext.com/) or [PlantUML Web Server](http://www.plantuml.com/plantuml/uml/).

### 5.2 Editing the Diagram
1. Modify [`docs/uml/class-diagram.puml`](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/docs/uml/class-diagram.puml) to reflect new classes, interfaces, or relationship changes.
2. If using the VS Code PlantUML extension, press `Alt + D` to preview changes in real time.
3. Export updated vector diagrams using `PlantUML: Export Current Diagram` (selecting SVG or PNG).
