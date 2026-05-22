# Professional Frontend Engineering Research Guide

Download the Markdown file: [professional_frontend_engineering_research_guide.md](sandbox:/mnt/data/professional_frontend_engineering_research_guide.md)

## Executive Summary

Professional frontend engineering is not defined by how quickly a demo can be assembled or how impressive a landing page looks in a static screenshot. It is defined by how reliably a product behaves as requirements change, real data arrives, latency appears, accessibility defects are discovered, and multiple engineers need to extend the codebase without introducing fear, regressions, or incoherent UX. Mature frontend teams therefore optimise for modularity, deliberate state boundaries, design-system consistency, accessibility, observability, and automated quality gates rather than visual novelty alone. citeturn11search2turn27search5turn18search10turn14search3turn15search7

Production-ready frontend differs from prototype-quality frontend in predictable places. State is modelled intentionally instead of opportunistically. Routing and URL state are treated as product contracts. Server data is cached and invalidated deliberately. UI covers loading, error, permission, and empty states. Accessibility is built into semantics, focus order, and interaction design. Performance is measured with user-centred metrics rather than guessed from local-machine smoothness. Framework conventions such as Next.js `loading.js`, `error.js`, and `not-found.js`, combined with Storybook, query caching, and WCAG-aligned patterns, all point to the same conclusion: robust software spends effort on edge cases, not just the happy path. citeturn31search6turn30search1turn31search0turn24search10turn18search0turn14search8

A frontend often looks “AI-generated” when it optimises for surface area instead of coherence: duplicated cards and sections, generic naming, unrealistic dashboards, decorative motion with weak semantics, no credible empty or error states, and a lack of domain language in the UI and code. Recent GitClear research on AI-assisted code quality found higher prevalence of duplicated code and short-term churn, while GitHub’s own guidance stresses that generated code still needs careful human review for readability and maintainability. This guide treats “non-AI-looking frontend” as a quality outcome: specific, product-shaped, resilient, and evidently built by engineers who understand users and domain constraints. citeturn25search0turn25search7turn25search14

The recommendations below synthesise official framework documentation, web-platform guidance, accessibility standards, performance guidance, and established design systems. They are intended to function as an engineering quality guide for a serious product team, not as a trend list. citeturn18search11turn26search5turn34search3turn14search8turn20search14

## Engineering Foundations

### What Makes Frontend Code Professional

Professional frontend code is intentional. Components are small enough to understand in one pass, large enough to own a meaningful responsibility, and structured to match product behaviour rather than tutorial patterns. React’s guidance to extract components, avoid redundant state, lift shared state to the nearest common owner, and remove unnecessary effects aligns closely with the habits of high-performing teams: reduce surprise, reduce duplication, and make change safer. citeturn11search14turn11search1turn27search19turn11search16

Professional frontend also treats readability as an engineering feature. Another engineer should be able to answer, quickly: what this component owns, where its data comes from, which states it can enter, and how it fails. When Redux describes its sweet spot as larger codebases with complex, frequently updated, widely shared state and many contributors, it is effectively describing the same principle: choose structures that remain predictable under team scale, not just under solo development. citeturn27search5turn27search13turn27search17

Amateur frontend can still “work”, but it typically hides fragility in giant files, duplicated state, ad hoc styling, business logic embedded in rendering expressions, magic numbers, and ambiguous naming. That fragility leaks into UX. A codebase that is hard to change tends to produce inconsistent states, broken responsiveness, weak accessibility, and poor release confidence because every change feels risky. citeturn11search3turn11search1turn22search2turn29search5

The practical distinction is simple: working code proves that a path exists; production-ready code proves that the product can survive real users, real traffic, real change, and real maintenance. citeturn31search6turn30search1turn20search6turn14search3

### What Makes Frontend Look AI-Generated

This section is necessarily a synthesis rather than a formal standard, but the patterns are recognisable. Frontend tends to look AI-generated when it is generic where real products must be specific. Common signals include repeated hero-card-stat layouts, placeholder data structures, implausible dashboards, props designed around abstraction instead of domain language, comments that explain obvious syntax rather than intent, and polished motion layered over missing semantics and missing edge cases. Those patterns map closely to risks identified in recent discussions of AI-assisted code: duplication, churn, and low-context outputs that still require human review for maintainability. citeturn25search0turn25search7turn25search14

UI can also look AI-generated when it over-indexes on contemporary visual tropes without product justification: glassmorphism everywhere, glowing cards, permanent gradients, random animated counters, and decorative 3D scenes that do not communicate anything useful. Strong visual design, by contrast, depends on grid alignment, hierarchy, consistency, and intentional colour use. Material makes the same point from a usability angle: hierarchy, spacing, placement, containment, and scale should emphasise what matters. citeturn26search12turn26search2turn8search2

Code reveals the same problem. If a codebase contains many near-identical sections, shallow naming like `CardSection`, `InfoGrid`, `DataPanelTwo`, and no evidence of realistic loading, empty, or permission states, it reads as generated output that has not yet been product-shaped. Storybook’s emphasis on “hard-to-reach states and edge cases” is useful here: human-built frontend usually shows its maturity in the states that only appear when things go wrong or data is incomplete. citeturn28search7turn18search0turn18search14

### Core Frontend Engineering Principles

Use semantic HTML first, then ARIA only when native semantics are insufficient. WAI’s APG explicitly warns that “No ARIA is better than bad ARIA”, and MDN explains that ARIA supplements HTML rather than replacing it. In practice, that means defaulting to `<button>`, `<label>`, `<table>`, `<nav>`, and `<dialog>`-appropriate patterns before inventing custom div-based widgets. citeturn29search0turn29search1turn29search5turn9search0

Prefer composition over inheritance and explicit state ownership over hidden coupling. React recommends composition instead of inheritance, deliberate state structure, and fewer unnecessary effects. Under review, this translates into a bias towards small composable parts, explicit props and variants, and side effects only when synchronising with an external system. citeturn28search5turn11search1turn11search16

Measure what users actually experience. Core Web Vitals are user-centred quality signals: good LCP is 2.5 seconds or less, good INP is 200 ms or less, and good CLS is 0.1 or less, evaluated at the 75th percentile. This matters because teams often mistake “felt fast on my laptop” for product quality; field data corrects that illusion. citeturn37search3turn37search6turn37search12turn37search4

Treat design consistency as a systems problem, not a willpower problem. Design systems from Atlassian, GOV.UK, and Material exist because consistent interfaces do not emerge accidentally in large organisations; they are operationalised through tokens, components, patterns, documentation, and review culture. citeturn18search11turn26search5turn34search3

### Frontend Team Workflow

Professional teams reduce ambiguity between design, product, frontend, backend, and QA. Figma Dev Mode exists precisely to inspect spacing, colour values, and component properties; Storybook exists to build, document, and test components in isolation; preview deployments exist so stakeholders can review actual behaviour before production. These are not optional niceties in serious teams. They are how alignment is made repeatable. citeturn18search1turn18search5turn18search10turn15search8turn15search16

A healthy workflow usually looks like this: design defines flows, hierarchy, edge states, and token usage; frontend implements components in Storybook or equivalent isolation; backend and frontend agree on API shapes and failure modes; CI runs linting, tests, and audits; preview environments enable design QA and product QA before merge. GitHub Actions, Vercel preview environments, and Netlify deploy previews all support this model directly. citeturn15search7turn15search0turn15search1turn15search5

When designs are incomplete, professional teams do not invent arbitrary UI flair. They close the loop: document assumptions, choose the smallest credible implementation consistent with the design system, and raise design questions early. That restraint is one of the clearest differences between serious product work and template-like frontend. citeturn18search11turn26search5turn18search14

### Final Recommendations

Default to boringly strong fundamentals: semantic HTML, clear state ownership, typed APIs, constrained styling, realistic UI states, and automation in CI. Those choices age well. citeturn29search5turn11search1turn16search4turn15search7

Choose modern tools selectively. The best stack is not the stack with the most libraries. It is the smallest stack that makes the product explicit, maintainable, observable, and performant for the team that will live with it. citeturn27search5turn24search10turn22search7turn3search14

If the frontend feels over-decorated, over-abstracted, or over-explained, simplify it until the product’s real job is clearer than the implementation’s fashion. That single discipline eliminates a large share of AI-looking frontend. citeturn26search12turn25search14turn18search0

## Architecture and Code

### Frontend Project Architecture

For small applications, a modest structure is usually enough. A simple `app/`, `pages/`, `components/`, `hooks/`, `lib/`, `styles/`, and `tests/` layout can remain clean if the app is genuinely small and the team is disciplined. As soon as a product introduces multiple business domains, however, a feature-oriented structure generally scales better because product changes are feature changes, not layer changes. Framework conventions support this shift: Next.js relies on route-segment file conventions, Nuxt uses directory-based routing and server handlers, and React Router formalises nested routes and route-scoped data APIs. citeturn31search8turn31search6turn30search1turn12search6turn4search14

A practical progression is:

```text
src/
  app/
  pages/
  components/
  hooks/
  lib/
  styles/
  tests/
```

for small apps, and:

```text
src/
  app/
    router/
    providers/
  features/
    billing/
      api/
      components/
      hooks/
      screens/
      types/
    users/
      api/
      components/
      hooks/
      screens/
      types/
  shared/
    ui/
    layout/
    forms/
    table/
    lib/
    tokens/
    types/
  tests/
```

for medium or large products.

The advantage of the second structure is not aesthetic. It localises change. A billing engineer can usually stay within `features/billing`; shared platform primitives live in `shared/`; app shell concerns stay in `app/`. This reduces accidental coupling, shortens review scope, and makes the codebase read more like the product. That is a synthesis based on framework conventions and team-scale constraints, not a rigid rule. citeturn11search14turn27search17turn18search10

### Clean Code Rules

Keep components short enough to scan, but do not split them so aggressively that meaning disappears. The useful unit is the smallest piece that owns one clear responsibility. If a component fetches data, tracks multiple UI states, formats business rules, handles layout, and renders 200 lines of nested markup, it is almost certainly too large. React’s own guidance is to extract nested conditional markup when it becomes messy and to extract components into their own files when reuse or clarity benefit. citeturn11search3turn11search14

Avoid storing derivable values in state. React explicitly recommends avoiding redundant and duplicated state because keeping separate copies synchronised is a common source of bugs. Derived values belong in render-time computation or selectors, not in additional `useState` calls. citeturn11search1turn27search3

Bad:

```tsx
function OrderCard({ order }: { order: Order }) {
  const [statusLabel, setStatusLabel] = useState(order.status === 'paid' ? 'Paid' : 'Pending');
  const [totalText, setTotalText] = useState(`£${order.total.toFixed(2)}`);

  useEffect(() => {
    setStatusLabel(order.status === 'paid' ? 'Paid' : 'Pending');
    setTotalText(`£${order.total.toFixed(2)}`);
  }, [order]);

  return <div>{statusLabel} — {totalText}</div>;
}
```

Good:

```tsx
function OrderCard({ order }: { order: Order }) {
  const statusLabel = order.status === 'paid' ? 'Paid' : 'Pending';
  const totalText = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(order.total);

  return <div>{statusLabel} — {totalText}</div>;
}
```

Keep business logic separate from rendering. A good component often reads as: get data, compute view model, render states. If the render body contains dense branching, pricing logic, permission logic, and side-effect triggers, move those concerns into helpers, hooks, or services. citeturn11search16turn24search10

Avoid hardcoded values unless the value is meaningfully constant. Colours, spacing, radii, z-indices, animation timings, breakpoints, and copy labels usually belong to tokens, config, i18n resources, or domain constants. Hardcoding such values across components is how randomness enters a system. citeturn8search6turn34search22turn18search4

### Component Design Best Practices

Good components are designed around composition, states, and variants rather than around endless prop combinations. React recommends composition for reuse, while Radix and Headless UI demonstrate how accessible primitives can provide behaviour and semantics without forcing a visual identity. Professional teams often build their own branded components on top of that kind of primitive layer. citeturn28search5turn28search14turn10search0turn10search13

A useful mental model is to separate:

- **design-system components** such as `Button`, `Input`, `Dialog`, `Badge`, `TableCell`;
- **layout primitives** such as `Stack`, `Inline`, `Cluster`, `Container`, `Grid`;
- **feature components** such as `InvoiceFilters`, `BillingSummary`, `UserRoleTable`;
- **page components** that compose features and route state.

This layered approach prevents both extremes: every component becoming one-off, or every component becoming so abstract that it no longer reflects the product.

Presentational versus container components, or “dumb” versus “smart” components, are still useful concepts if applied lightly. The key idea is not strict dogma but separation of concerns: keep rendering-focused pieces simple and parameterised; let data orchestration, permissions, and side effects live closer to hooks, route loaders, or feature containers. citeturn24search10turn27search5

Controlled and uncontrolled inputs should be chosen deliberately. React documents that an input cannot switch between controlled and uncontrolled, and React Hook Form intentionally embraces uncontrolled inputs for performance while providing `Controller` for third-party controlled components. A professional codebase chooses one intentionally for each field instead of drifting into half-controlled behaviour. citeturn28search4turn28search0turn23search1

Avoid prop explosion. When a component begins to accumulate flags like `isCompact`, `isDense`, `isSlim`, `hasAltBorder`, `showShadow`, `showGradient`, `allowHover`, `enableAnimation`, it is usually hiding missing abstractions. Prefer semantic variants such as `size="sm" | "md" | "lg"`, `tone="neutral" | "success" | "danger"`, or compositional slots. Storybook stories are especially useful here because they force teams to define supported states instead of growing accidental APIs. citeturn28search11turn18search14

### State Management Strategy

Treat local UI state, shared client state, server state, form state, and URL state as different categories. Many frontend systems become messy because developers call all of them “state” and feed them into one global store. React’s state guidance is more disciplined: lift shared state to the nearest common owner, avoid redundant state, and keep the data flow intentional. citeturn27search19turn11search1turn27search3

A practical strategy is:

- **local state** for component-only concerns such as open/closed, active tab, inline draft text;
- **shared client state** for cross-cutting UI or session concerns such as theme, auth display state, sidebar collapse;
- **server state** for remote data that can become stale independently of your UI;
- **URL state** for filters, pagination, sort order, and any state that should be deep-linkable;
- **form state** for validation, dirtiness, touched fields, and submission lifecycle.

TanStack Query’s documentation is useful here because it explicitly frames itself around fetching, caching, synchronising, and updating server state. Zustand, by contrast, presents itself as a small, fast, scalable client-store tool. Redux positions itself as predictable and maintainable global state for complicated, shared application state. Those are different jobs. citeturn24search10turn27search0turn27search2turn27search5

Use global state sparingly. Many products only need a small store for auth/session UI and preference flags, plus a query cache for server data. Overusing global state introduces coupling, stale copies, and unnecessary re-renders. If a value is only needed by a component subtree, prefer local state or context scoped to that subtree. citeturn11search0turn27search19

Model asynchronous state explicitly. Real products need clear distinctions between:

- initial loading,
- background refetch,
- success with empty result,
- partial failure,
- permission denied,
- offline,
- optimistic pending,
- stale-but-usable data.

That state modelling is one of the biggest differences between credible product code and template demos. citeturn24search1turn31search6turn30search1turn8search1

### API Integration and Data Handling

Keep API logic out of UI components. Centralise request code, response typing, authentication concerns, and error normalisation in `api/`, `services/`, or feature-local data modules. TanStack Query encourages a declarative model in which components subscribe to query keys and query functions rather than manually orchestrating fetch lifecycles in every view. citeturn24search5turn24search10

Use cancellation for stale work. `AbortController` exists so requests can be aborted when the user changes route, changes search text, or otherwise invalidates the previous request. Combined with debounce on search inputs, this prevents race conditions and wasted work. citeturn24search2turn24search9

Handle loading, empty, and error states at the same design fidelity as the success state. A filtered table with no rows is not an error. A timed-out search is not the same as a 403. A background refetch should not always blank the entire screen. TanStack Query distinguishes initial pending state from background `isFetching`, and its pagination guidance shows how previous data can remain visible while the next page loads. citeturn24search1turn24search0turn24search16

Use retry logic carefully. TanStack Query’s default retry delay doubles from 1000 ms and caps at 30 seconds, which is reasonable for transient failures but inappropriate for every action. Do not silently retry mutations that create side effects unless the backend contract is idempotent. citeturn24search4

Avoid hardcoded fake data in production paths. Mock data is useful during development and Storybook, but production components should be shaped around real DTOs and real failure modes. Zod is particularly valuable at API boundaries because it validates untrusted data and produces type-safe outputs. citeturn17search15turn17search3

### Modern Frontend Technologies

Use technology by problem class, not by hype cycle.

**React** is appropriate when you want durable component composition, a vast ecosystem, and broad hiring familiarity. citeturn11search2

**Next.js** is appropriate when you want a React framework with route-level loading, error boundaries, not-found handling, URL search parameter conventions, streaming, and mature deployment workflows. It is less appropriate if the application is a very small, purely client-side tool and the framework’s conventions outweigh the benefit. citeturn31search6turn30search1turn31search0turn12search2turn31search10

**Vue** and **Nuxt** are strong when your team prefers the Vue model, single-file components, composables, and clear framework conventions. Nuxt is especially useful when you want full-stack conventions similar to Next. citeturn4search17turn4search18turn4search14

**Angular** is a fit when the team values opinionated structure, DI, framework completeness, and larger-enterprise conventions over lighter ergonomics. citeturn4search15

**Svelte** and **SvelteKit** are useful when you want lighter runtime patterns and an explicit model for handling server/client state boundaries and URL state. citeturn12search1turn5search0

**TypeScript** should be the default for serious apps because strict mode, narrowing, and utility types materially improve correctness and readability under change. citeturn16search4turn16search1turn16search2

**Tailwind CSS** is effective when the team wants utility-first implementation with a disciplined token system and is willing to prevent class-string sprawl through component wrappers and conventions. It is less effective when every screen becomes an unreadable slab of utility classes with no semantic component layer. citeturn22search7turn34search2

**TanStack Query** is usually the first choice for server state. **Zustand** works well for small to medium shared client state. **Redux Toolkit** is justified when state is large, complex, heavily shared, or needs strong predictability and tooling across a larger team. citeturn24search10turn27search2turn27search5turn27search13

**React Hook Form** and **Zod** are an excellent pair for performant, type-safe forms. citeturn23search5turn23search0turn17search15

**Framer Motion** or Motion should be used for subtle interaction design and reduced-motion-aware transitions. **Three.js**, **Spline**, and **Lottie** belong where motion or spatial interaction actually explains the product rather than merely decorating it. citeturn6search4turn5search11turn6search0turn6search13

**Storybook**, **Playwright**, **Cypress**, **Vitest**, and **Jest** each solve different quality problems; use them as layers, not substitutes. citeturn18search10turn20search0turn10search3turn3search14turn3search15

### TypeScript Best Practices

Turn on `strict` and keep `noImplicitAny` enabled. TypeScript documents both as stronger guarantees of program correctness and as protection against missed errors where `any` would otherwise silently spread through a codebase. citeturn16search4turn16search0

Model UI states with discriminated unions instead of loose booleans. TypeScript’s narrowing documentation specifically highlights discriminated unions as useful for network/client-server messaging schemes and state-management scenarios. This is ideal for asynchronous UI state:

```ts
type BillingState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'ready'; invoices: Invoice[] };
```

That pattern is easier to review and harder to misuse than combinations like `isLoading`, `hasError`, `isEmpty`, `data?`. citeturn16search1turn16search5

Use utility types to derive related types from domain models instead of duplicating them manually. `Pick`, `Omit`, `Readonly`, and related utilities reduce drift between edit forms, API DTOs, and display models. citeturn16search2

Differentiate between backend DTOs and frontend models. Backend payloads often optimise for transport; frontend models should optimise for rendering clarity. Validate and map at boundaries. Zod is useful because it gives both validation and inferred types from the validated shape. citeturn17search15turn17search3

Avoid unsafe casts. Every `as any` or broad type assertion is a local productivity win and a future clarity loss. When the type system resists your shape, prefer schema validation, explicit mapping, or better type modelling before overriding it. citeturn16search4turn16search0

### Routing and Navigation

Use route structure to mirror the product’s information architecture, not just the file tree. Nested routes are valuable because they keep shared shells, nav, and context stable while child content changes. React Router documents nested routes through `<Outlet />`, and Next.js route segments provide layout, loading, error, and not-found conventions at segment level. citeturn12search6turn12search10turn31search8turn31search6turn30search1

Store shareable filters and navigation state in the URL. `URLSearchParams` is the platform primitive, and both Next.js and SvelteKit explicitly document URL-state handling. This improves back-button behaviour, deep linking, collaboration, and reload resilience. citeturn12search0turn12search2turn12search1

Implement not-found and access-denied experiences deliberately. Next.js provides `not-found.js` and `global-not-found.js`; your product should also distinguish between “resource absent”, “resource exists but you do not have access”, and “network failed”. Those are different user messages and different remediation paths. citeturn31search0turn31search15turn30search1

Protected routes should improve UX, not pretend to enforce security. UI can redirect unauthenticated users or hide unavailable areas, but the backend remains the actual authorisation boundary. citeturn31search7turn7search1

### Frontend Security

Frontend developers must treat the browser as a hostile environment. Prevent XSS with safe rendering, proper output handling, URL validation, and CSP. OWASP’s XSS and DOM XSS cheat sheets emphasise output safety and URL scheme validation, while MDN documents CSP as a key defence against script injection. citeturn7search0turn7search12turn7search19turn7search22

Respect CSRF protections. OWASP recommends token-based CSRF defences and warns that XSS can defeat CSRF mitigations, which is another reason frontend security cannot be treated as only a backend matter. citeturn7search1turn7search13

Do not store authentication tokens, session IDs, JWTs, or refresh tokens in `localStorage` or `sessionStorage`. OWASP’s session management guidance explicitly warns against this because any JavaScript running in the origin can access those stores. Prefer secure, `HttpOnly`, `Secure`, `SameSite` cookies or a backend-for-frontend pattern. citeturn33search2turn33search21

Never put secrets in the frontend bundle. Next.js documents that `NEXT_PUBLIC_` values are bundled for the browser, and CRA’s environment-variable docs similarly illustrate that client env values are embedded into the build. Frontend environment variables are configuration, not secrets. citeturn32search0turn32search1turn32search12

Treat file uploads as hostile inputs. OWASP’s file-upload guidance exists because unrestricted uploads can become execution or storage abuse vectors. Frontend responsibility includes file-type hints, size checks, and user messaging, but the backend must still validate and scan. citeturn7search2turn7search10turn7search17

## Interface Systems

### UI Implementation Quality

High-quality UI implementation is disciplined, not flashy. Material’s usability guidance emphasises strong visual hierarchy, while NN/g describes good visual design in terms of alignment, hierarchy, intentional colour use, and consistency. Atlassian’s spacing system formalises a base unit, and Carbon’s table guidance prioritises width and readability for dense data. Those ideas converge on the same operational standard: spacing, typography, density, shadow, radius, iconography, and behaviour should feel like one system, not a pile of local decisions. citeturn26search2turn26search12turn8search2turn8search0

Pixel accuracy matters, but not in the shallow “compare screenshots” sense. The deeper requirement is implementation fidelity: spacing relationships stay consistent, text hierarchy matches the design’s intended reading order, controls align across pages, responsive behaviour preserves usability, and component styles remain stable under different data lengths and states. citeturn18search1turn18search5turn18search11

A professional frontend should feel trustworthy. Trust in product UI comes from consistency: buttons behave similarly everywhere, tables scan similarly everywhere, form error messages appear similarly everywhere, and dashboard metrics follow a coherent layout rhythm. That is what makes software feel enterprise-ready. citeturn8search0turn8search13turn8search1

### CSS and Styling Strategy

A clean styling system usually chooses one dominant approach and enforces it. Mixing large amounts of global CSS, utility classes, CSS-in-JS, SCSS partials, and inline styles without a clear contract is how styling becomes unmaintainable. citeturn22search0turn22search1turn22search2turn34search22

**CSS Modules** are strong when you want local scope and component-level CSS without runtime styling overhead. Their core value is predictable scoping and reduced collision risk. citeturn22search0turn22search3

**Tailwind CSS** is strong when you want a utility-first approach with themeable design tokens and first-class dark-mode support. Its main risk is unreadable templates if teams do not wrap repeated patterns into reusable components or encapsulated classes. citeturn22search7turn34search2

**Styled-components** offers automatic critical CSS and theming support through `ThemeProvider`, which can be useful in component-driven React systems. Its main risk is overusing runtime-generated styles for concerns that do not need them. citeturn22search1turn22search9

**SCSS/Sass** remains useful for variables, mixins, and modular stylesheet organisation, but Sass itself warns that overly nested rules become hard to maintain. If you use Sass, use the modern module system and be strict about nesting depth. citeturn22search2turn22search10turn22search6

Use CSS custom properties for tokens, themes, and shared values regardless of the upper styling layer. They are the bridge between design systems and actual runtime theming. citeturn34search0turn34search22turn34search4

### Design Tokens and Theming

Design tokens are named design decisions, not just variables. The Design Tokens Community Group, Material, and Atlassian all describe tokens as a single source of truth or foundational layer for storing and naming design decisions across tooling and code. That is why mature frontend systems do not scatter literal colours and spacing values through components. citeturn18search4turn8search6turn34search22

A practical token taxonomy usually includes:

- colour tokens,
- typography tokens,
- spacing tokens,
- radius tokens,
- border tokens,
- shadow tokens,
- motion tokens,
- z-index tokens,
- breakpoint tokens,
- semantic aliases,
- component tokens.

Example:

```json
{
  "color": {
    "bg": {
      "canvas": "#ffffff",
      "muted": "#f6f8fa",
      "brand": "#0b57d0"
    },
    "text": {
      "primary": "#111827",
      "secondary": "#4b5563",
      "inverse": "#ffffff"
    },
    "border": {
      "default": "#d0d7de",
      "strong": "#8c959f"
    }
  },
  "space": { "2": 4, "4": 8, "6": 12, "8": 16, "12": 24, "16": 32 },
  "radius": { "sm": 6, "md": 10, "lg": 14 },
  "motion": { "fast": 120, "base": 180, "slow": 260 }
}
```

Use semantic aliases on top of primitives. For example, `color.text.primary` is more durable than `gray-900` because semantic names survive rebranding and theme changes more gracefully. citeturn8search6turn18search4

Support light and dark themes through tokens, not by duplicating component CSS. Tailwind’s dark-mode support and CSS custom properties make this especially tractable. citeturn34search2turn34search22

### Layout Engineering

Use flexbox for one-dimensional alignment and grid for two-dimensional page regions. MDN describes flexbox as a one-dimensional layout model optimised for UI alignment, while CSS Grid is explicitly designed for two-dimensional layout and page regions. Picking the right tool reduces complexity and avoids brittle hacks. citeturn38search0turn38search12turn38search1turn38search13

Container queries are increasingly important for professional component systems because they let components adapt to available space, not only viewport width. That produces more reusable components in shells, drawers, cards, and dense dashboards. citeturn38search2turn38search10

Reserve space for media to avoid layout shifts. web.dev explicitly recommends width and height attributes or `aspect-ratio`/space reservation to prevent CLS from images and video. This is a fundamental stability rule, not micro-optimisation. citeturn35search0turn35search2

Handle large tables intentionally. Sticky headers can work, but the implementation details matter; MDN notes sticky table header patterns and caveats. On small screens, the answer is rarely “squash everything smaller”. Depending on the use case, the right answer might be horizontal scrolling, column prioritisation, row expansion, or a dedicated mobile view. citeturn38search7turn38search3

### Typography Implementation

Typography should create hierarchy without theatrics. The web-font performance guidance from web.dev shows that fonts affect both load time and visual stability, so font choice is both a design and performance decision. Use a restrained type scale, preload only critical font assets, specify robust fallbacks, and avoid weight and size chaos across components. citeturn13search0turn13search4turn13search12

A recommended product-oriented type scale might be:

```text
12px  caption / helper text
14px  dense body / table text
16px  default body / inputs / buttons
18px  large body / section lead
20px  small heading
24px  section heading
30px  page heading
36px  rare marketing or landing-page heading
```

The important point is not the exact numbers but the discipline: use a small, explicit scale. Enterprise and SaaS UI usually needs scanability and information hierarchy more than oversized showpiece headings. citeturn26search12turn13search12

Use line height generously for body text, keep button and form text legible at default sizes, and ensure table text remains readable without forcing the entire interface into oversized density. citeturn8search0turn8search13

### Accessibility Guidelines

Accessibility is part of frontend quality, not a compliance add-on. Semantic HTML provides built-in accessibility hooks, landmarks, and heading structures; MDN and web.dev both emphasise using elements according to meaning rather than appearance. citeturn9search0turn29search2

Label every form control properly. WAI’s forms tutorial and labels guidance are unequivocal: labels must describe the control’s purpose and be associated correctly. Client-side validation can improve UX, but WAI also states that validation must still happen server-side because client-side checks can be bypassed. citeturn9search1turn9search5turn23search6

Use ARIA carefully. MDN explains that ARIA can communicate semantics where HTML alone cannot, while APG warns that bad ARIA is worse than no ARIA. Use native HTML first; apply APG patterns for comboboxes, dialogs, tables, and date pickers only when building custom widgets that truly need them. citeturn29search0turn29search1turn9search2turn9search6turn17search0turn17search4

Make keyboard usage first-class. WCAG 2.2 requires visible focus, and the understanding docs define minimum target size expectations of 24 by 24 CSS pixels for many targets. These are not abstract standards; they translate directly into button sizing, focus ring design, and hit-area decisions. citeturn14search1turn14search0turn14search8

Automate some accessibility checks, but do not pretend automation is enough. web.dev, Lighthouse, and axe all support automated testing, yet automated tools cannot fully validate reading order, task flow clarity, or custom interaction semantics. Manual keyboard and screen-reader checks remain necessary. citeturn14search13turn14search3turn14search17

Respect reduced motion. Motion libraries and CSS effects must degrade when users request less motion. citeturn6search4turn6search3

### 3D, Animation, and Modern Visual Effects

Motion should explain, guide, reassure, or focus. Good uses include micro-feedback on button press, revealing spatial hierarchy in navigation, smooth optimistic UI confirmation, or clarifying a modal/side-sheet transition. Motion becomes unprofessional when it exists mainly to prove that animation is possible. citeturn6search3turn26search2

Use CSS transforms and opacity for most UI motion. Avoid animating layout-affecting properties when possible. web.dev notes that layout-affecting animations are associated with worse CLS outcomes, including margin and border-width animations. citeturn37search5

Three.js, WebGL, Spline, and Lottie are legitimate tools, but each introduces cost. Three.js provides control over interactive 3D scenes; Spline provides easier authoring and embedding; Lottie provides vector animation playback. None of them should be a default dependency for business apps. In professional product work, 3D is most defensible when the domain is inherently spatial or demonstrative: mapping, architecture, product configuration, hardware visualisation, simulation, or onboarding that genuinely benefits from spatial storytelling. citeturn6search0turn6search2turn6search13

Rules for business applications:

- use 3D only when it clarifies the product or brand story;
- never let 3D block primary tasks;
- lazy-load or isolate heavy 3D bundles;
- provide non-3D fallbacks or graceful degradation;
- respect reduced-motion and device capability;
- avoid 3D in dense dashboards unless it materially improves interpretation.

That is a synthesis grounded in performance and accessibility guidance rather than a single standard. citeturn13search6turn20search3turn6search3turn14search8

## Quality and Delivery

### Forms and Validation

Professional forms separate field components, orchestration, schema validation, and submission effects. React Hook Form exposes `formState` such as `isDirty`, `errors`, and `isSubmitting`, supports dynamic arrays via `useFieldArray`, and bridges controlled third-party inputs via `Controller`. That combination lets teams build forms that remain performant even as they grow. citeturn23search0turn17search2turn23search1

Use both client-side and server-side validation. WAI explicitly notes that client-side validation improves UX and can reduce server load, but it can be bypassed and must therefore be repeated server-side. Next.js documentation shows the same dual approach: basic HTML validation in the client, schema validation such as Zod on the server. citeturn23search6turn23search7turn23search11

Good form UX includes:

- clear labels and hints,
- validation that appears at the right moment,
- field-level errors tied to the control,
- submit-level summary for multi-error flows,
- disabled and loading states that remain understandable,
- dirty-state awareness for unsaved changes,
- accessible patterns for selects, date pickers, and complex widgets.

WAI’s forms and date-picker patterns are directly relevant to this. citeturn9search1turn17search0turn17search4

Avoid making forms feel fragile. Users should be able to tab through, recover from errors, understand required fields, and retry submission without losing work. citeturn23search14turn23search2

### Tables, Dashboards, and Data-Heavy UI

Good tables privilege readability and decision-making over ornament. Carbon recommends giving tables generous width because dense data needs room. WAI reminds teams that tables are for data relationships, not layout. TanStack Table offers headless control over sorting, filtering, pagination, visibility, and structure without forcing a design language. citeturn8search0turn17search1turn10search2turn36search13

For large datasets, virtualise. Rendering thousands of rows is unnecessary if users can only see a fraction at once. web.dev’s react-window guidance and TanStack’s table virtualisation guidance both support windowing as a pragmatic performance technique. citeturn36search0turn36search3turn36search7

Professional dashboards are selective. They do not show charts or cards because dashboards are “supposed” to have them. Every metric should support an action, a decision, or monitoring need. Fake dashboard logic is one of the quickest ways for software to feel template-like. If the numbers are placeholders, the interactions are shallow, or the filters do not affect real data, users will notice. citeturn8search0turn8search1turn18search0

Useful data-heavy UI tends to include: credible filters, server-backed pagination, stable sort behaviour, empty-state guidance, inline formatting, accessible table semantics, and restrained visual hierarchy that keeps the data primary. citeturn24search0turn17search1turn17search13

### Error, Loading, and Empty States

Secondary states are where maturity shows. Next.js provides `loading.js`, `error.js`, and `not-found.js` because these states are central to product quality, not edge trivia. React error boundaries exist because rendering failures must degrade gracefully instead of blanking the whole interface. citeturn31search6turn30search1turn31search0turn30search0

Prefer skeletons when users are waiting for content whose shape matters. MUI’s skeleton guidance explicitly frames skeletons as perceived-responsiveness tools. Use spinners for short, indeterminate waits rather than as a default answer to all latency. Primer’s spinner guidance positions spinners for moderate-duration processes. citeturn8search7turn30search20

Empty states should guide the next action. Polaris treats empty states as moments to explain what is missing and what the user should do next. That principle generalises well across products. A blank table with “No data” is functionally true but product-poor. citeturn8search1turn8search5

Support assistive technologies during loading. MDN documents `aria-busy` for coordinating live-region updates so screen readers are not spammed with premature announcements. citeturn30search2

A professional application usually distinguishes:

- initial load,
- background refetch,
- no results,
- permission denied,
- expected recoverable error,
- unexpected crash,
- offline or retry-needed state.

That taxonomy makes the product feel real, because real usage produces all of those conditions. citeturn24search1turn31search6turn30search1

### Performance Optimization

Start with budgets and measurements. A performance budget is a limit intended to prevent regressions, and Lighthouse CI exists specifically to track scores over time, assert budgets, and surface regressions in pull requests. citeturn20search19turn20search6

Optimise the biggest levers first:

- reduce initial JavaScript through code splitting;
- lazy-load non-critical assets and routes;
- optimise images and serve the right sizes;
- optimise web-font loading and fallback behaviour;
- reserve layout space to avoid CLS;
- virtualise long lists;
- measure field performance with `web-vitals` and CrUX.

web.dev and Chrome guidance cover each of these directly. citeturn13search6turn9search3turn13search1turn13search0turn35search0turn36search0turn21search1turn21search2

Use field data, not only lab data. The `web-vitals` library is built for measuring real-user vitals, and CrUX provides real-world Chrome user experience data. PageSpeed Insights and Lighthouse remain valuable, but RUM is what tells you whether users on real devices and real networks are actually succeeding. citeturn21search0turn21search1turn21search2turn20search14

Be sceptical of over-optimisation. Memoisation, `content-visibility`, and advanced rendering shortcuts should be applied to measured bottlenecks, not scattered pre-emptively. MDN and web.dev show that tools such as `content-visibility` can help, but only when they align with actual rendering costs. citeturn35search3turn35search6

### Testing Strategy

A strong frontend testing strategy is layered.

- **Unit tests** for pure logic, utility functions, formatters, and reducers.
- **Component tests** for rendering and interaction contracts.
- **Integration tests** for data flow across several components.
- **End-to-end tests** for critical user journeys.
- **Visual regression tests** for unintended UI drift.
- **Accessibility checks** for detectable a11y violations.
- **Performance checks** for important pages and budgets.

That layering is consistent with the capabilities of Vitest, Jest, Storybook, Playwright, Cypress, axe, and Lighthouse. citeturn3search14turn3search15turn18search10turn20search0turn10search3turn14search21turn20search6

Storybook is valuable because it pulls component states forward in the development process. It helps teams document variants, interact with states in isolation, and add interaction and visual tests around those states. citeturn18search0turn20search1turn20search13

Playwright is strong for modern end-to-end and visual comparisons, while Cypress remains strong when the team already has solid Cypress discipline and selectors. Cypress’s own best-practices documentation explicitly warns against brittle patterns like arbitrary waiting. citeturn20search0turn10search3turn10search15

Do not try to test every pixel or every internal implementation detail. Test what matters to users and to the business: critical flows, risky state transitions, data-handling contracts, layout regressions in reusable components, and accessibility of key interactions. citeturn18search10turn14search13turn20search6

### Code Quality Tools

Use tooling to make good behaviour the default. ESLint enforces code-quality and correctness conventions, Prettier removes formatting arguments, Stylelint brings the same discipline to CSS-like code, and Husky allows teams to run checks before commits or pushes. citeturn3search14turn19search0turn15search6

Run CI on every pull request. GitHub Actions explicitly supports continuous integration workflows that build repositories and run tests. A professional pipeline commonly includes type-checking, linting, unit tests, component/integration tests where relevant, accessibility scans, and performance checks on key routes. citeturn15search7turn20search6

Keep dependencies clean. Knip finds unused files, exports, and dependencies; `npm audit` surfaces known dependency vulnerabilities. Together they help control codebase bloat and supply-chain risk. citeturn19search5turn19search2turn19search6

Treat import order, naming conventions, and dead code as maintainability concerns, not style bikeshedding. Teams that skip this discipline often accumulate the same “generated” feel the user wants to avoid: many near-identical pieces, inconsistent structure, and low discovery cost for nobody. citeturn25search0turn25search7

### Code Review Checklist

Use this checklist during frontend review.

- Is the purpose of the change obvious without reading every line?
- Do component names reflect domain language rather than generic structure?
- Is state owned in the smallest sensible place?
- Has duplicated state been avoided?
- Is API logic kept out of presentational components?
- Are loading, empty, error, permission, and retry states covered?
- Does the route and URL-state design support deep linking and back-button behaviour?
- Is the rendered HTML semantic before ARIA is added?
- Is keyboard navigation preserved?
- Are focus states visible?
- Are spacing, typography, motion, and colours derived from the design system?
- Are animations purposeful and reduced-motion safe?
- Are the performance implications of the change acceptable?
- Are secrets excluded from the client?
- Are tests proportional to the risk?
- Does the result feel product-specific, or does it look like a generated template?

These questions follow directly from the standards described by React, WAI, Storybook, GitHub, web.dev, and modern framework docs. citeturn11search1turn29search20turn18search0turn25search7turn20search6

### Frontend Anti-Patterns and Fixes

Below are common anti-patterns and the corresponding fix.

- **Huge components**  
  Problem: unreadable, coupled, and hard to test.  
  Fix: extract view-model logic, child components, and state boundaries. citeturn11search3turn11search14

- **Everything in one file**  
  Problem: weak reusability and poor ownership.  
  Fix: split by responsibility and feature. citeturn11search14turn27search17

- **Business logic inside JSX**  
  Problem: rendering becomes hard to reason about.  
  Fix: precompute view models and move domain logic into hooks/services. citeturn11search16turn24search10

- **Too many props**  
  Problem: components become hard to use correctly.  
  Fix: use variants, composition, or more specific components. citeturn28search11turn18search14

- **Deep prop drilling everywhere**  
  Problem: weak ownership and high coupling.  
  Fix: lift state thoughtfully, use context selectively, or scope stores. citeturn11search0turn27search19

- **Overuse of global state**  
  Problem: stale copies, unnecessary re-renders, mental overhead.  
  Fix: distinguish local, URL, form, and server state. citeturn27search0turn27search2turn27search5

- **Hardcoded data and fake dashboards**  
  Problem: a polished screenshot with no real product behaviour.  
  Fix: wire to real domain models and realistic empty/error states. citeturn8search1turn18search0

- **Hardcoded colours and spacing**  
  Problem: visual drift and inconsistent theming.  
  Fix: tokens plus CSS custom properties/theme layer. citeturn18search4turn34search22

- **Random animations and 3D effects**  
  Problem: visual noise, accessibility risk, performance risk.  
  Fix: restrict motion to meaningful feedback and storytelling. citeturn6search3turn37search5

- **Poor loading and error handling**  
  Problem: brittle feel and low trust.  
  Fix: route-level boundaries, skeletons, retries, and empty-state copy. citeturn31search6turn30search1turn8search7turn8search1

- **No accessibility strategy**  
  Problem: exclusion and broken interaction.  
  Fix: semantic HTML, APG patterns, focus audits, automated and manual testing. citeturn29search5turn9search6turn14search13

- **No responsiveness strategy**  
  Problem: desktop-first layouts collapse on real devices.  
  Fix: layout primitives, container queries, table fallbacks, reflow testing. citeturn38search2turn38search1turn14search8

### How to Avoid AI-Generated-Looking Frontend

To avoid the AI look, make the frontend specific. Use domain language in naming, model real entities and states, build believable empty/loading/error behaviour, and remove placeholder metrics or copied dashboard sections from production paths. Genericity is what makes a project look machine-assembled. citeturn25search0turn18search0

Design systems help here because they constrain randomness. A component library plus tokens plus documented states naturally reduces the “everything is a one-off flourish” aesthetic that often makes generated UI look hollow. Storybook strengthens this by forcing teams to define supported states and edge cases explicitly. citeturn18search11turn8search6turn18search14

Review generated suggestions as if they came from a junior contractor who does not know your domain. GitHub’s Copilot guidance is effectively this: understand the suggestion, review it carefully, and judge readability and maintainability, not merely functionality. citeturn25search7

A reliable anti-AI heuristic is to ask: does this screen still feel credible when real data, real latency, and real constraints are applied? If the answer is no, the issue is not “AI-ness” in the abstract; it is weak product thinking. citeturn20search15turn26search1

### Production Readiness Checklist

Before release, confirm all of the following.

- Meaningful loading, error, empty, and permission states are implemented.
- Routes handle not-found and uncaught errors gracefully.
- Accessibility has been checked with keyboard navigation, automated tooling, and core screen-reader scenarios.
- Responsive layouts have been tested across target sizes and content lengths.
- Core Web Vitals budgets exist, and key pages are measured in both lab and field contexts.
- Images, fonts, bundles, and list rendering have been optimised proportionately.
- Secrets are absent from the client, token storage is safe, and CSP/CSRF expectations are understood.
- Logging, error monitoring, analytics, and user feedback channels are wired in.
- CI gates pass consistently.
- Preview deployments and rollback-friendly deployment flows exist.

These are not independent concerns. Together they are what makes a frontend feel production-grade instead of demo-grade. citeturn31search6turn30search1turn14search13turn20search6turn21search1turn33search2turn15search8turn15search16

## Appendices

### Appendix A: Frontend Developer Checklist

- Can another engineer understand the ownership boundaries of this change in under 10 minutes?
- Does every shared design value come from tokens, theme, or config rather than literals?
- Is server state separated from client UI state?
- Are API boundaries typed and validated?
- Does the feature handle loading, empty, error, offline, and permission cases?
- Is the route structure meaningful to users and stakeholders?
- Does the UI still make sense with real and incomplete data?
- Would this feature still feel coherent if a second team contributed to it next month?

### Appendix B: Component Quality Checklist

- Clear component name
- Clear responsibility
- Minimal, intentional prop surface
- Variants are semantic, not arbitrary
- States documented in Storybook or equivalent
- Uses semantic HTML before ARIA
- Keyboard interactions work
- Focus indication is visible
- Styling uses design tokens or system primitives
- No hidden side effects in render
- No duplicated logic that belongs in hooks/helpers
- Reusable only when the concepts are actually shared

### Appendix C: UI Implementation Checklist

- Spacing follows one scale
- Typography follows one hierarchy
- Buttons, badges, and inputs behave consistently
- Icons come from a coherent set and scale
- Border radii and shadows are consistent
- Tables prioritise legibility over ornament
- Forms prioritise clarity over compactness
- Empty areas are deliberate, not accidental
- Responsive behaviour preserves task completion
- The screen looks like part of one product, not a stitched template

### Appendix D: Performance Checklist

- LCP, INP, and CLS targets are known
- Performance budget exists
- Route or feature-level code splitting is applied where beneficial
- Images have dimensions and are optimised
- Fonts are loaded intentionally with fallbacks
- Long lists or tables are virtualised when needed
- Background refetch does not blank useful UI
- Real-user metrics are collected
- Lighthouse CI or equivalent runs in CI
- Regressions are visible before release

### Appendix E: Accessibility Checklist

- Semantic HTML first
- Proper labels for all controls
- Correct headings and landmarks
- Keyboard navigation works end to end
- Focus is visible and not trapped incorrectly
- Dialogs follow APG guidance
- Comboboxes/selects/date pickers follow APG guidance
- Tables use correct table semantics
- Errors are announced clearly
- Loading changes are understandable to assistive technology
- Touch targets are large enough
- Reduced motion is respected
- Automated checks run, but manual checks are also performed

### Appendix F: Anti-AI Frontend Checklist

- No duplicated “card grid” sections by default
- No fake dashboard metrics in production UI
- No placeholder domain language
- No excessive comments explaining obvious syntax
- No generic naming like `ThingCard`, `InfoSection2`, `DataWidget`
- No random gradients or glassmorphism without brand justification
- No decorative motion without product purpose
- No missing edge states
- No inaccessible custom widgets
- No hardcoded demo data hidden in user flows
- No perfect-looking screens that collapse under real usage
- No uncontrolled growth of dependencies or abstraction layers