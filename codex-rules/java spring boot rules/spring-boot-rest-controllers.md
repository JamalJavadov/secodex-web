# Spring Boot REST Controllers — Senior-Level Design Guide

> **Target audience:** Mid-to-senior Java engineers building production-grade REST APIs with Spring Boot (Jakarta namespaces, Spring Boot 4.x / Spring Framework 7.x, Java 17+).

---

## Table of Contents

1. [Core Philosophy](#1-core-philosophy)
2. [Architecture & Package Structure](#2-architecture--package-structure)
3. [Request Mapping & API Contracts](#3-request-mapping--api-contracts)
4. [DTOs vs Entities](#4-dtos-vs-entities)
5. [Validation & Bean Validation](#5-validation--bean-validation)
6. [Exception Handling & Problem Details (RFC 9457)](#6-exception-handling--problem-details-rfc-9457)
7. [Pagination, Sorting & Filtering](#7-pagination-sorting--filtering)
8. [HTTP Caching & Conditional Requests](#8-http-caching--conditional-requests)
9. [API Versioning & Deprecation Signalling](#9-api-versioning--deprecation-signalling)
10. [Idempotency](#10-idempotency)
11. [Rate Limiting](#11-rate-limiting)
12. [Security & Hardening](#12-security--hardening)
13. [HATEOAS & Hypermedia](#13-hateoas--hypermedia)
14. [Async Controllers & Reactive Stack](#14-async-controllers--reactive-stack)
15. [Observability: Logging, Metrics & Traces](#15-observability-logging-metrics--traces)
16. [Testing Strategy](#16-testing-strategy)
17. [API Documentation](#17-api-documentation)
18. [CI/CD & Deployment](#18-cicd--deployment)
19. [Senior-Level Best-Practice Checklist](#19-senior-level-best-practice-checklist)
20. [Reference Links](#20-reference-links)

---

## 1. Core Philosophy

A REST controller in Spring Boot should be treated as a **thin HTTP boundary layer**. Its sole responsibilities are:

- Translate HTTP requests into application-level commands or queries
- Trigger input validation
- Delegate to a service/use-case layer
- Translate results (or failures) back into HTTP responses with correct status codes, headers, and body formats

> **Senior-level principle:** Controllers are "boring" by design. They should be predictable, consistent, and carry zero business logic.

### Responsibility Separation

| Layer | Responsibility |
|---|---|
| **Controller** | HTTP routing, request binding, input validation, response shaping |
| **Service** | Business rules, orchestration, `@Transactional` boundaries |
| **Repository** | Data access, query execution |

Spring explicitly recommends placing `@Transactional` on the **service layer**, not the controller layer.

---

## 2. Architecture & Package Structure

### Recommended Package Layout

```
com.example.catalog
  ├─ CatalogApplication.java
  ├─ api/
  │   ├─ controller/        // REST controllers — request mapping only
  │   ├─ dto/               // Request/response DTOs (records or classes)
  │   ├─ error/             // Problem Details + custom error codes
  │   └─ hateoas/           // Assemblers if using Spring HATEOAS
  ├─ domain/
  │   ├─ model/             // Domain objects (NOT JPA entities)
  │   ├─ service/           // Business use-cases, @Transactional boundaries
  │   └─ event/             // Domain events (if applicable)
  ├─ persistence/
  │   ├─ entity/            // JPA entities
  │   └─ repository/        // Spring Data repositories
  ├─ mapper/                // MapStruct or manual mappers
  ├─ security/              // SecurityFilterChain, method security config
  ├─ config/                // MVC config, Jackson, CORS, OpenAPI, etc.
  └─ observability/         // Correlation IDs, custom metrics, logging helpers
```

> Keep the `@SpringBootApplication` class in the **root package** so `@ComponentScan` covers the full application scope correctly.

### Architecture Diagram

```
Client ──HTTP──► Controller ──DTO mapping──► Service ──transactions──► Repository ──► DB

Cross-cutting concerns (applied across all layers):
  ├─ Spring Security filter chain
  ├─ Observability: logs + metrics + traces
  └─ Global exception handling (@RestControllerAdvice)
```

### Key Design Decisions

- Use **constructor injection** (not field injection) — improves testability, makes dependencies explicit, and aligns with immutability.
- Prefer a **hybrid structure** — combine layering (controller/service/repository) with feature slices (group by domain). Use [Spring Modulith](https://spring.io/projects/spring-modulith) for enforced domain boundaries.
- Controllers should be "boring" and consistent — this reduces cognitive load and makes cross-cutting standards (validation, error format, authZ) enforceable.

---

## 3. Request Mapping & API Contracts

### Use Method-Specific Mapping Annotations

```java
// ✅ Preferred — explicit and semantic
@GetMapping("/books/{id}")
@PostMapping("/books")
@PutMapping("/books/{id}")
@PatchMapping("/books/{id}")
@DeleteMapping("/books/{id}")

// ❌ Avoid generic mapping unless truly needed
@RequestMapping(value = "/books", method = RequestMethod.GET)
```

### HTTP Method Semantics (RFC 9110)

| Method | Safe | Idempotent | Typical Use |
|---|---|---|---|
| `GET` | ✅ | ✅ | Read resource |
| `HEAD` | ✅ | ✅ | Metadata only |
| `PUT` | ❌ | ✅ | Full replace |
| `DELETE` | ❌ | ✅ | Remove resource |
| `POST` | ❌ | ❌ | Create / non-idempotent action |
| `PATCH` | ❌ | ❌ | Partial update |

> Caches, proxies, and client retry logic rely on these semantics — violating them causes subtle, hard-to-debug failures.

### Input Binding

```java
@GetMapping("/{id}")
public ResponseEntity<BookResponse> get(
    @PathVariable UUID id,                       // from path
    @RequestParam(required = false) String lang, // from query string
    @RequestHeader("X-Trace-Id") String traceId  // from header
) { ... }

@PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
public ResponseEntity<BookResponse> create(
    @Valid @RequestBody BookCreateRequest req     // from body — triggers Bean Validation
) { ... }
```

Use `Optional<T>` for optional parameters:

```java
@RequestParam Optional<String> filter
```

### Content Negotiation

```java
@RestController
@RequestMapping(
    path = "/api/books",
    produces = MediaType.APPLICATION_JSON_VALUE  // always declare produces
)
```

- `consumes` — constrains accepted `Content-Type`
- `produces` — constrains response format based on `Accept` header
- Spring MVC checks only the `Accept` header by default; avoid path-extension-based content negotiation

### Full CRUD Controller Example

```java
@RestController
@RequestMapping(path = "/api/books", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class BookController {

    private final BookService service;

    @GetMapping
    public Page<BookResponse> list(
        @PageableDefault(size = 20, sort = "title") Pageable pageable
    ) {
        return service.list(pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookResponse> get(@PathVariable UUID id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<BookResponse> create(@Valid @RequestBody BookCreateRequest req) {
        BookResponse created = service.create(req);
        URI location = URI.create("/api/books/" + created.id());
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<BookResponse> replace(
        @PathVariable UUID id,
        @Valid @RequestBody BookUpdateRequest req
    ) {
        return ResponseEntity.ok(service.replace(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
```

### PATCH — Partial Updates

Choose and document your payload format explicitly:

| Format | Media Type | RFC |
|---|---|---|
| JSON Patch | `application/json-patch+json` | [RFC 6902](https://datatracker.ietf.org/doc/html/rfc6902) |
| JSON Merge Patch | `application/merge-patch+json` | [RFC 7396](https://www.rfc-editor.org/rfc/rfc7396) |

---

## 4. DTOs vs Entities

### Never Expose JPA Entities Directly

Exposing persistence entities from controllers creates two categories of risk:

**API stability risk** — any schema change (column rename, added field) immediately breaks the API contract.

**Security risk** — OWASP API Security 2019 identifies *Excessive Data Exposure* as a top risk: APIs that return full stored objects rely on clients to filter, which attackers can bypass.

### The Senior-Level Pattern

```
Repository / Service  →  works with Entities / Domain Models internally
Controller            →  exposes only request/response DTOs
Mapper layer          →  handles conversion (MapStruct or manual)
```

### DTO Example with Java Records

```java
// Request DTO
public record BookCreateRequest(
    @NotBlank String title,
    @NotBlank String author,
    @NotNull @Min(1) Integer pageCount
) {}

// Response DTO
public record BookResponse(
    UUID id,
    String title,
    String author,
    int pageCount
) {}
```

### Mapping with MapStruct

```java
@Mapper(componentModel = "spring")
public interface BookMapper {
    BookResponse toResponse(BookEntity entity);
    BookEntity toEntity(BookCreateRequest request);
}
```

> MapStruct generates compile-time mappers — zero runtime overhead, catches type mismatches at build time.

---

## 5. Validation & Bean Validation

### Controller-Level Validation

```java
@PostMapping
public ResponseEntity<BookResponse> create(@Valid @RequestBody BookCreateRequest req) {
    // req is guaranteed valid here
}
```

Validation errors automatically raise `MethodArgumentNotValidException` → **400 Bad Request**.

### Constraint Annotations

```java
public record BookCreateRequest(
    @NotBlank(message = "Title must not be blank")
    String title,

    @Size(min = 2, max = 100)
    String author,

    @NotNull
    @Min(value = 1900, message = "Year must be after 1900")
    Integer publishedYear,

    @Email
    String contactEmail,

    @Pattern(regexp = "^[0-9]{13}$", message = "ISBN must be 13 digits")
    String isbn
) {}
```

### Cross-Field Validation

```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = DateRangeValidator.class)
public @interface ValidDateRange { ... }

@ValidDateRange
public record EventRequest(LocalDate startDate, LocalDate endDate) {}
```

### Method-Level Validation on Service

```java
@Service
@Validated
public class BookService {

    public BookResponse get(@NotNull UUID id) { ... }
}
```

---

## 6. Exception Handling & Problem Details (RFC 9457)

### Why RFC 9457?

RFC 9457 defines a standard, machine-readable error format (`application/problem+json`) that obsoletes RFC 7807 and provides:
- Standardised fields understood by tooling and clients
- Extension properties for domain-specific error codes
- Good OpenAPI integration

### Error Response Format Comparison

| Format | Fields | Strengths | Trade-offs |
|---|---|---|---|
| Spring Boot `DefaultErrorAttributes` | `timestamp`, `status`, `error`, `path` | Built-in, zero config | Not an IETF standard; fields vary by config |
| **RFC 9457 Problem Details** ✅ | `type`, `title`, `status`, `detail`, `instance` + extensions | IETF standard; tooling-friendly | Requires consistent adoption |
| Custom envelope | e.g. `{code, message, correlationId}` | Matches internal conventions | Increases client coupling; diverges across teams |

### Global Exception Handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(BookNotFoundException.class)
    ProblemDetail handleBookNotFound(BookNotFoundException ex, HttpServletRequest request) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
        pd.setType(URI.create("https://api.example.com/errors/book-not-found"));
        pd.setTitle("Book not found");
        pd.setDetail(ex.getMessage());
        pd.setInstance(URI.create(request.getRequestURI()));
        pd.setProperty("errorCode", "BOOK_NOT_FOUND");  // domain-specific extension
        pd.setProperty("traceId", MDC.get("traceId"));  // observability
        return pd;
    }

    @ExceptionHandler(AccessDeniedException.class)
    ProblemDetail handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.FORBIDDEN);
        pd.setTitle("Access denied");
        pd.setInstance(URI.create(request.getRequestURI()));
        return pd;
    }
}
```

### Error Flow

```
Client
  │
  ▼
DispatcherServlet → Controller → Service
                                    │
                              throws domain exception
                                    │
                                    ▼
                         @RestControllerAdvice
                                    │
                                    ▼
                    ProblemDetail (RFC 9457) → 4xx/5xx
                    Content-Type: application/problem+json
```

### Sample Problem Details Response

```json
{
  "type": "https://api.example.com/errors/book-not-found",
  "title": "Book not found",
  "status": 404,
  "detail": "No book with id '3fa85f64-5717-4562-b3fc-2c963f66afa6'",
  "instance": "/api/books/3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "errorCode": "BOOK_NOT_FOUND",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

---

## 7. Pagination, Sorting & Filtering

### Pageable with Defaults

```java
@GetMapping
public Page<BookResponse> list(
    @PageableDefault(size = 20, sort = "title", direction = Sort.Direction.ASC)
    Pageable pageable
) {
    return service.list(pageable);
}
```

> **Always enforce a maximum page size** — unbounded requests lead to OWASP's *Unrestricted Resource Consumption* risk.

```java
// In service layer
if (pageable.getPageSize() > 100) {
    pageable = PageRequest.of(pageable.getPageNumber(), 100, pageable.getSort());
}
```

### Query Parameters

```
GET /api/books?page=0&size=20&sort=title,asc
```

### Filtering with JPA Specifications

```java
// Repository
public interface BookRepository
    extends JpaRepository<BookEntity, UUID>,
            JpaSpecificationExecutor<BookEntity> {}

// Specification builder
public class BookSpecifications {

    public static Specification<BookEntity> hasAuthor(String author) {
        return (root, query, cb) ->
            author == null ? null : cb.equal(root.get("author"), author);
    }

    public static Specification<BookEntity> publishedAfter(int year) {
        return (root, query, cb) ->
            cb.greaterThan(root.get("publishedYear"), year);
    }
}

// Usage in service
Specification<BookEntity> spec = where(hasAuthor(filter.author()))
    .and(publishedAfter(filter.yearFrom()));
return repository.findAll(spec, pageable).map(mapper::toResponse);
```

---

## 8. HTTP Caching & Conditional Requests

### Cache-Control Headers

```java
@GetMapping("/{id}")
public ResponseEntity<BookResponse> get(@PathVariable UUID id) {
    BookResponse book = service.get(id);
    return ResponseEntity.ok()
        .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePublic())
        .eTag(Integer.toHexString(book.hashCode()))
        .body(book);
}
```

### Conditional Requests

```java
@GetMapping("/{id}")
public ResponseEntity<BookResponse> get(
    @PathVariable UUID id,
    WebRequest webRequest
) {
    BookResponse book = service.get(id);
    String eTag = "\"" + book.version() + "\"";

    if (webRequest.checkNotModified(eTag)) {
        return ResponseEntity.status(HttpStatus.NOT_MODIFIED).build(); // 304
    }

    return ResponseEntity.ok().eTag(eTag).body(book);
}
```

### Optimistic Locking with If-Match

```java
@PutMapping("/{id}")
public ResponseEntity<BookResponse> replace(
    @PathVariable UUID id,
    @RequestHeader("If-Match") String ifMatch,
    @Valid @RequestBody BookUpdateRequest req
) {
    if (!service.versionMatches(id, ifMatch)) {
        return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED).build(); // 412
    }
    return ResponseEntity.ok(service.replace(id, req));
}
```

### Shallow ETag Filter (Bandwidth Saving)

```java
@Bean
public ShallowEtagHeaderFilter shallowEtagHeaderFilter() {
    return new ShallowEtagHeaderFilter();
}
```

> Note: `ShallowEtagHeaderFilter` saves bandwidth but **not** CPU — the response is still fully computed before comparison.

---

## 9. API Versioning & Deprecation Signalling

### Versioning Strategies

| Strategy | Example | Pros | Cons |
|---|---|---|---|
| **Path segment** | `/api/v1/books` | Highly visible; cache-friendly; easy routing | URI changes; version proliferates |
| **Header** | `X-API-Version: 1` | No URI change; good for internal APIs | Less discoverable; harder in browsers |
| **Query parameter** | `/api/books?api-version=1` | Easy experimentation | Confused with filtering; caching complexity |
| **Media type** | `Accept: application/vnd.acme.v1+json` | Pure content negotiation | Tooling friction; client complexity |

Spring MVC provides first-class API versioning support covering header, query param, media type, and URL path strategies.

### Path-Based Versioning Example

```java
@RestController
@RequestMapping("/api/v2/books")
public class BookControllerV2 {
    // v2-specific logic
}
```

### Deprecation Signalling (RFC 9745 + RFC 8594)

```java
@GetMapping
public ResponseEntity<Page<BookResponse>> list(Pageable pageable) {
    return ResponseEntity.ok()
        .header("Deprecation", "Sun, 01 Jan 2026 00:00:00 GMT") // RFC 9745
        .header("Sunset", "Sun, 01 Jul 2026 00:00:00 GMT")      // RFC 8594
        .header("Link", "</api/v2/books>; rel=\"successor-version\"")
        .body(service.list(pageable));
}
```

Spring's built-in deprecation handler can emit `Deprecation`, `Sunset`, and `Link` headers automatically.

---

## 10. Idempotency

### HTTP Method Baseline

RFC 9110 defines `GET`, `HEAD`, `PUT`, and `DELETE` as idempotent. `POST` and `PATCH` are **not** idempotent by definition — this must be handled explicitly.

### Idempotency-Key Header Pattern

```java
@PostMapping
public ResponseEntity<BookResponse> create(
    @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
    @Valid @RequestBody BookCreateRequest req
) {
    if (idempotencyKey != null) {
        Optional<BookResponse> cached = idempotencyStore.get(idempotencyKey);
        if (cached.isPresent()) {
            return ResponseEntity.ok(cached.get()); // replay stored response
        }
    }

    BookResponse created = service.create(req);

    if (idempotencyKey != null) {
        idempotencyStore.save(idempotencyKey, created, Duration.ofHours(24));
    }

    URI location = URI.create("/api/books/" + created.id());
    return ResponseEntity.created(location).body(created);
}
```

### Implementation Concerns

```
Client: POST /api/books + Idempotency-Key: abc-123
          │
          ▼
    Lookup key in store
          │
   ┌──────┴──────┐
  HIT           MISS
   │              │
Replay        Execute service
stored        + persist result + key
response      + return 201 Created
```

Key rules:
- Store: key + request fingerprint + response + TTL
- On key reuse with a **different** request fingerprint → return `409 Conflict`
- Standard reference: [IETF Idempotency-Key Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)

---

## 11. Rate Limiting

### HTTP Semantics

When a request exceeds the rate limit, return **429 Too Many Requests** (RFC 6585) with a `Retry-After` header:

```java
@ExceptionHandler(RateLimitExceededException.class)
ResponseEntity<ProblemDetail> handleRateLimit(RateLimitExceededException ex) {
    ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.TOO_MANY_REQUESTS);
    pd.setTitle("Rate limit exceeded");
    pd.setDetail("Too many requests. Please retry after " + ex.getRetryAfterSeconds() + "s.");
    return ResponseEntity.status(429)
        .header("Retry-After", String.valueOf(ex.getRetryAfterSeconds()))
        .body(pd);
}
```

### Platform-Level Rate Limiting (Preferred)

For gateway-level rate limiting, [Spring Cloud Gateway's `RequestRateLimiter`](https://docs.spring.io/spring-cloud-gateway/reference/) returns 429 by default.

### In-Service Rate Limiting with Bucket4j

```java
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String key = request.getRemoteAddr(); // or extract from JWT
        Bucket bucket = buckets.computeIfAbsent(key, k ->
            Bucket.builder()
                .addLimit(Bandwidth.classic(100, Refill.greedy(100, Duration.ofMinutes(1))))
                .build()
        );

        if (bucket.tryConsume(1)) return true;

        response.setStatus(429);
        response.setHeader("Retry-After", "60");
        return false;
    }
}
```

---

## 12. Security & Hardening

### OAuth2 Resource Server (Stateless JWT)

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable()) // ONLY for truly stateless, cookie-free APIs
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/books/**").hasAuthority("SCOPE_books:read")
                .requestMatchers(HttpMethod.POST, "/api/books/**").hasAuthority("SCOPE_books:write")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
        return http.build();
    }
}
```

### Method-Level Authorization

```java
@RestController
@RequestMapping("/api/books")
public class BookController {

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_books:read')")
    public ResponseEntity<BookResponse> get(@PathVariable UUID id) { ... }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_books:delete') and @bookOwnerChecker.isOwner(#id, principal)")
    public ResponseEntity<Void> delete(@PathVariable UUID id) { ... }
}
```

### JWT Protocol Stack

| RFC | Covers |
|---|---|
| [RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749) | OAuth 2.0 authorization framework |
| [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) | Bearer token usage via `Authorization` header |
| [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) | JWT structure and claims |
| [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725) | JWT security best practices |

### CORS Configuration

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://app.example.com")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH")
            .allowedHeaders("Authorization", "Content-Type", "Idempotency-Key")
            .maxAge(3600);
    }
}
```

> When Spring Security is present, CORS must be configured **at the Spring Security level** as well — Spring Security processes requests before Spring MVC.

### CSRF Decision

| Scenario | CSRF Recommendation |
|---|---|
| Stateless API, Bearer token, no cookies | **Disable** — CSRF attacks rely on browser cookie auto-inclusion |
| Session-based or cookie-based auth | **Enable** (Spring Security default) |

> This decision must be **deliberate and documented** — disabling CSRF for cookie-based APIs is a critical security mistake.

### OWASP API Security Top 10 (2023) — Controller Checklist

| Risk | Controller Mitigation |
|---|---|
| Broken Object Level Authorization | Validate resource ownership per request; bind to authenticated principal |
| Broken Authentication | Use OAuth2 Resource Server; validate JWT claims |
| Broken Object Property Authorization | Use DTOs to expose only authorized fields |
| Unrestricted Resource Consumption | Enforce max page sizes; rate limit |
| Broken Function Level Authorization | Use `@PreAuthorize` per endpoint |
| Unrestricted Access to Sensitive Business Flows | Use idempotency keys; rate limiting |
| Security Misconfiguration | Explicit CORS, explicit CSRF decision |
| Excessive Data Exposure | Never expose JPA entities; shape responses with DTOs |

---

## 13. HATEOAS & Hypermedia

```java
@GetMapping("/{id}")
public EntityModel<BookResponse> getBook(@PathVariable UUID id) {
    BookResponse book = service.get(id);
    return EntityModel.of(book,
        linkTo(methodOn(BookController.class).getBook(id)).withSelfRel(),
        linkTo(methodOn(BookController.class).list(null)).withRel("books"),
        linkTo(methodOn(BookController.class).delete(id)).withRel("delete")
    );
}

@GetMapping
public CollectionModel<EntityModel<BookResponse>> list(Pageable pageable) {
    Page<BookResponse> page = service.list(pageable);
    List<EntityModel<BookResponse>> books = page.getContent().stream()
        .map(b -> EntityModel.of(b, linkTo(methodOn(BookController.class).getBook(b.id())).withSelfRel()))
        .toList();
    return CollectionModel.of(books,
        linkTo(methodOn(BookController.class).list(pageable)).withSelfRel()
    );
}
```

Spring HATEOAS provides `RepresentationModel`, `EntityModel`, `CollectionModel`, and `PagedModel` with built-in HAL support.

---

## 14. Async Controllers & Reactive Stack

### Spring MVC Async — DeferredResult

```java
@GetMapping("/reports/{id}")
public DeferredResult<ResponseEntity<ReportResponse>> getReport(@PathVariable UUID id) {
    DeferredResult<ResponseEntity<ReportResponse>> out = new DeferredResult<>(5_000L); // 5s timeout

    CompletableFuture
        .supplyAsync(() -> reportService.buildReport(id))
        .thenApply(ResponseEntity::ok)
        .whenComplete((result, ex) -> {
            if (ex != null) out.setErrorResult(ex);
            else out.setResult(result);
        });

    return out;
}
```

### Spring WebFlux Reactive Controller

```java
@GetMapping("/reports/{id}")
public Mono<ResponseEntity<ReportResponse>> getReport(@PathVariable UUID id) {
    return reportService.buildReportReactive(id)
        .map(ResponseEntity::ok)
        .defaultIfEmpty(ResponseEntity.notFound().build());
}

@GetMapping(value = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public Flux<BookEvent> streamEvents() {
    return bookEventService.streamAll();
}
```

### Spring MVC vs WebFlux

| Dimension | Spring MVC | Spring WebFlux |
|---|---|---|
| **I/O Model** | Blocking servlet model (async features exist) | End-to-end non-blocking reactive |
| **Runtime** | Servlet containers (Tomcat, Jetty) | Netty or servlet containers |
| **Return Types** | Objects, `ResponseEntity`, async wrappers | `Mono<T>`, `Flux<T>` |
| **Testing** | MockMvc | WebTestClient |
| **Best Fit** | CRUD APIs with blocking DB drivers, traditional enterprise | High-concurrency, streaming, fully reactive pipelines |

---

## 15. Observability: Logging, Metrics & Traces

### The Three Pillars

Spring Boot Actuator + Micrometer provide the foundation for all three:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-tracing-bridge-otel</artifactId>
</dependency>
```

### Correlation ID in Every Request

```java
@Component
public class CorrelationIdFilter extends OncePerRequestFilter {

    private static final String CORRELATION_HEADER = "X-Correlation-Id";

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws IOException, ServletException {
        String correlationId = Optional.ofNullable(request.getHeader(CORRELATION_HEADER))
            .orElse(UUID.randomUUID().toString());

        MDC.put("correlationId", correlationId);
        response.addHeader(CORRELATION_HEADER, correlationId);

        try {
            chain.doFilter(request, response);
        } finally {
            MDC.clear();
        }
    }
}
```

### Custom Metrics with Micrometer

```java
@Service
@RequiredArgsConstructor
public class BookService {

    private final MeterRegistry meterRegistry;

    public BookResponse create(BookCreateRequest req) {
        return meterRegistry.timer("books.create").recordCallable(() -> {
            // ... business logic
        });
    }
}
```

### Structured Logging (Logback JSON)

```xml
<!-- logback-spring.xml -->
<appender name="JSON" class="ch.qos.logback.core.ConsoleAppender">
    <encoder class="net.logstash.logback.encoder.LogstashEncoder"/>
</appender>
```

### Senior-Level Observability Rules

- Include correlation/request ID in every log line, error response, and trace span
- Track HTTP request latency (timers) and request counts per endpoint
- **Never log** tokens, passwords, PII, or request bodies containing sensitive fields
- Expose health, metrics, and info via Actuator endpoints (protected behind proper auth)

---

## 16. Testing Strategy

### The Controller Test Pyramid

```
         /\
        /  \    E2E / Contract tests (OpenAPI, REST Docs)
       /────\
      /      \  Integration tests (@SpringBootTest + TestContainers)
     /────────\
    /          \ Controller slice tests (@WebMvcTest + MockMvc)
   /────────────\
```

### Controller Slice Test (`@WebMvcTest`)

```java
@WebMvcTest(BookController.class)
@Import(SecurityConfig.class) // include security if needed
class BookControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    BookService service;

    @Test
    @WithMockUser(authorities = "SCOPE_books:read")
    void get_returns_200_with_body() throws Exception {
        UUID id = UUID.randomUUID();
        given(service.get(id)).willReturn(new BookResponse(id, "DDD", "Evans", 560));

        mvc.perform(get("/api/books/{id}", id)
                .header("Accept", "application/json"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("DDD"))
            .andExpect(jsonPath("$.author").value("Evans"));
    }

    @Test
    void create_with_invalid_body_returns_400() throws Exception {
        mvc.perform(post("/api/books")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\": \"\"}"))  // blank title — violates @NotBlank
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void get_unauthenticated_returns_401() throws Exception {
        mvc.perform(get("/api/books/{id}", UUID.randomUUID()))
            .andExpect(status().isUnauthorized());
    }
}
```

### Integration Test (`@SpringBootTest`)

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@Testcontainers
class BookIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @DynamicPropertySource
    static void configureDb(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
    }

    @Autowired
    MockMvc mvc;

    @Test
    void full_crud_flow() throws Exception {
        // POST → GET → PUT → DELETE
    }
}
```

### What to Test per Layer

| Test Type | Validates |
|---|---|
| `@WebMvcTest` | Status codes, validation behaviour, error format, security annotations, pageable binding |
| `@SpringBootTest` | Full wiring, security config, persistence integration, transaction boundaries |
| Contract / REST Docs | OpenAPI spec accuracy, documentation stays in sync with real behaviour |

---

## 17. API Documentation

### springdoc-openapi (OpenAPI 3)

```java
@Operation(
    summary = "Get a book by ID",
    responses = {
        @ApiResponse(responseCode = "200", description = "Book found"),
        @ApiResponse(responseCode = "404", description = "Book not found",
            content = @Content(mediaType = "application/problem+json",
                schema = @Schema(implementation = ProblemDetail.class)))
    }
)
@GetMapping("/{id}")
public ResponseEntity<BookResponse> get(@PathVariable UUID id) { ... }
```

```yaml
# application.yml
springdoc:
  api-docs:
    path: /api-docs
  swagger-ui:
    path: /swagger-ui.html
    operations-sorter: method
```

### Spring REST Docs (Test-Driven Docs)

```java
@Test
void document_get_book() throws Exception {
    mvc.perform(get("/api/books/{id}", id))
        .andExpect(status().isOk())
        .andDo(document("get-book",
            pathParameters(parameterWithName("id").description("Book UUID")),
            responseFields(
                fieldWithPath("id").description("Book identifier"),
                fieldWithPath("title").description("Book title"),
                fieldWithPath("author").description("Book author")
            )
        ));
}
```

### Recommended Approach

| Tool | Use For |
|---|---|
| **springdoc-openapi** | Interactive Swagger UI, client code generation, machine-readable spec |
| **Spring REST Docs** | Test-driven narrative docs that cannot drift from reality |

---

## 18. CI/CD & Deployment

### Container Image with Buildpacks

```bash
# Maven
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=my-app:latest

# Gradle
./gradlew bootBuildImage --imageName=my-app:latest
```

### Dockerfile (Multi-stage)

```dockerfile
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY . .
RUN ./mvnw -q package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### CI/CD Pipeline

```
Commit
  │
  ▼
CI: Build + Unit Tests (@WebMvcTest)
  │
  ▼
Integration Tests (@SpringBootTest + TestContainers)
  │
  ▼
Build Container Image (Buildpacks / Dockerfile)
  │
  ▼
Deploy to Staging
  │
  ▼
Smoke Tests + Contract Tests
  │
  ▼
Promote to Production
```

---

## 19. Senior-Level Best-Practice Checklist

### Controller Design

- [ ] Controllers are **thin** — no business logic, no `@Transactional`
- [ ] Use `@RestController` with method-specific mappings (`@GetMapping`, `@PostMapping`, etc.)
- [ ] Always declare `produces` (and `consumes` for write operations)
- [ ] Constructor injection only — no `@Autowired` field injection
- [ ] Return `ResponseEntity` when you need explicit header/status control

### Data Contract

- [ ] Never expose JPA entities — use DTOs (records or classes)
- [ ] Use `@Valid` on all `@RequestBody` parameters
- [ ] Use MapStruct for compile-time safe DTO mapping
- [ ] Shape responses to include only necessary fields (OWASP Excessive Data Exposure)

### Error Handling

- [ ] Global `@RestControllerAdvice` extending `ResponseEntityExceptionHandler`
- [ ] RFC 9457 Problem Details as the standard error format
- [ ] Domain-specific `errorCode` extensions in Problem Details
- [ ] Correlation/trace ID included in every error response

### Pagination & Filtering

- [ ] `@PageableDefault` with bounded `size` and explicit default `sort`
- [ ] Enforce maximum page size (e.g. 100) in service layer
- [ ] Use JPA Specifications for dynamic filtering

### API Evolution

- [ ] Explicit versioning strategy documented and consistently applied
- [ ] `Deprecation` and `Sunset` headers on deprecated endpoints
- [ ] `Link` header pointing to successor version

### Security

- [ ] OAuth2 Resource Server configured for all protected endpoints
- [ ] `@PreAuthorize` for fine-grained method-level authorization
- [ ] Explicit CORS configuration (both MVC and Spring Security)
- [ ] Deliberate CSRF decision with justification documented
- [ ] OWASP API Security Top 10 reviewed per endpoint group

### Observability

- [ ] Correlation ID propagated through filters into MDC and response headers
- [ ] HTTP request latency timer per endpoint
- [ ] Structured JSON logging (Logback + Logstash encoder)
- [ ] No secrets or PII in logs

### Testing

- [ ] Controller slice tests (`@WebMvcTest`) — status, validation, security, error format
- [ ] Integration tests (`@SpringBootTest` + TestContainers) — full wiring
- [ ] Contract/documentation tests — OpenAPI or REST Docs artefacts

### Deployment

- [ ] Container image built via Buildpacks or multi-stage Dockerfile
- [ ] Immutable artefacts — no runtime config changes to image
- [ ] Actuator health/readiness endpoints exposed for k8s probes

---

## 20. Reference Links

| Topic | Resource |
|---|---|
| Spring MVC Controllers | https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html |
| Request Mapping | https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html |
| Bean Validation | https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html |
| ResponseEntityExceptionHandler | https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/method/annotation/ResponseEntityExceptionHandler.html |
| Problem Details (RFC 9457) | https://www.rfc-editor.org/rfc/rfc9457.html |
| Spring REST Exceptions | https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html |
| Spring HATEOAS | https://docs.spring.io/spring-hateoas/docs/current/reference/html/ |
| Spring Data Pageable | https://docs.spring.io/spring-data/commons/docs/current/api/org/springframework/data/web/PageableDefault.html |
| JPA Specifications | https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html |
| HTTP Caching (Spring MVC) | https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-caching.html |
| API Versioning | https://docs.spring.io/spring-framework/reference/web/webmvc-versioning.html |
| Deprecation Header (RFC 9745) | https://www.rfc-editor.org/rfc/rfc9745.html |
| Sunset Header (RFC 8594) | https://www.rfc-editor.org/rfc/rfc8594 |
| Idempotency-Key Draft | https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ |
| 429 Too Many Requests (RFC 6585) | https://www.rfc-editor.org/rfc/rfc6585 |
| OAuth2 Resource Server | https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html |
| Spring Security Method Security | https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html |
| Spring MVC CORS | https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html |
| CSRF Reference | https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html |
| OWASP API Security Top 10 (2023) | https://owasp.org/API-Security/editions/2023/en/0x11-t10/ |
| Spring Boot Observability | https://docs.spring.io/spring-boot/reference/actuator/observability.html |
| Spring WebFlux | https://docs.spring.io/spring-framework/reference/web/webflux.html |
| MockMvc | https://docs.spring.io/spring-framework/reference/testing/mockmvc.html |
| WebTestClient | https://docs.spring.io/spring-framework/reference/testing/webtestclient.html |
| OpenAPI 3.1 Spec | https://spec.openapis.org/oas/v3.1.0.html |
| springdoc-openapi | https://springdoc.org/ |
| Spring REST Docs | https://spring.io/projects/spring-restdocs |
| Container Images | https://docs.spring.io/spring-boot/reference/packaging/container-images/index.html |
| HTTP Semantics (RFC 9110) | https://www.rfc-editor.org/rfc/rfc9110.html |
| JSON Patch (RFC 6902) | https://datatracker.ietf.org/doc/html/rfc6902 |
| JSON Merge Patch (RFC 7396) | https://www.rfc-editor.org/rfc/rfc7396 |
| MapStruct | https://www.baeldung.com/mapstruct |
| Bucket4j Rate Limiting | https://www.baeldung.com/spring-bucket4j |

---

*Generated from `controller-datas.docx` · Spring Boot 4.x / Spring Framework 7.x / Java 17+ · April 2026*
