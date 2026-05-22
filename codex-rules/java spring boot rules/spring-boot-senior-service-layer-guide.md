# Spring Boot Senior-Level Service Layer Guide

> A comprehensive, production-grade reference for designing, implementing, and maintaining the service layer in Java Spring Boot applications — written for senior engineers and architects.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [What a Service Layer Is — and Is Not](#2-what-a-service-layer-is--and-is-not)
3. [Architectural Patterns and How They Shape Services](#3-architectural-patterns-and-how-they-shape-services)
4. [Design Principles and Service Mechanics](#4-design-principles-and-service-mechanics)
5. [Data Access, Transactions, and Consistency](#5-data-access-transactions-and-consistency)
6. [Error Handling, DTOs, and API Concerns](#6-error-handling-dtos-and-api-concerns)
7. [Security: AuthN, AuthZ, OAuth2, and JWT](#7-security-authn-authz-oauth2-and-jwt)
8. [Performance and Scalability](#8-performance-and-scalability)
9. [Testing Strategies](#9-testing-strategies)
10. [Observability: Logging, Metrics, and Tracing](#10-observability-logging-metrics-and-tracing)
11. [CI/CD and Deployment Considerations](#11-cicd-and-deployment-considerations)
12. [Anti-Patterns and Common Pitfalls](#12-anti-patterns-and-common-pitfalls)
13. [Senior Engineer Checklist](#13-senior-engineer-checklist)

---

## 1. Executive Summary

A senior-level Spring Boot service layer is not merely a place to put business logic. It is an **application boundary** that:

- Exposes **use-case–oriented operations** (not CRUD verbs)
- Coordinates domain rules and side effects
- Makes non-functional qualities — correctness, consistency, security, testability, performance, and observability — **explicit and enforceable**

Martin Fowler defines a Service Layer as the boundary that *"establishes a set of available operations"* and coordinates the application's response per operation. In Spring, a service is typically a DI-managed bean annotated with `@Service` (a `@Component` specialisation) and designed to be discovered through classpath scanning.

> **Key Assumptions Throughout This Guide:**
> - Java 17+
> - Spring Boot (latest stable)
> - Spring MVC + Spring Data JPA (unless noted otherwise)

---

## 2. What a Service Layer Is — and Is Not

### 2.1 Core Definition

The service layer is the **application / use-case orchestration layer**. In Fowler's framing, it defines the system's boundary and provides operations that coordinate responses — often transacting them atomically.

Services represent **business actions and workflows** — not database verbs:

| ✅ Correct (Business Actions) | ❌ Incorrect (Database Verbs) |
|---|---|
| `registerUser(...)` | `saveUser(...)` |
| `placeOrder(...)` | `insertOrder(...)` |
| `transferFunds(...)` | `updateBalance(...)` |

### 2.2 Service Layer Responsibilities

These are **invariants** you enforce across the codebase:

| Responsibility | Description |
|---|---|
| **Use-case API** | Public methods correspond to business operations; names read as domain actions |
| **Consistency & transactions** | Define transaction boundaries around use cases, not around low-level persistence calls |
| **Policy vs. mechanism separation** | Keep domain policy close to domain objects; mechanisms (HTTP, DB, brokers) sit behind ports/adapters |
| **Error semantics** | Services throw domain-meaningful exceptions; HTTP mapping happens at the API boundary |
| **Security boundary** | Enforce authorisation at request level and method level (defence-in-depth) |
| **Observability by design** | Emit structured logs, correlation IDs, metrics, and traces |

### 2.3 What a Service Layer Is NOT

- ❌ A "GodService" dumping ground for unrelated logic
- ❌ A controller with business logic hidden behind private methods
- ❌ A repository wrapper that adds no business affordances
- ❌ A layer that exposes JPA entities directly as API responses

### 2.4 Typical Call Flow and Transaction Boundary

```
Client
  │
  ▼
Controller  (thin; input validation, delegates to service)
  │
  ▼
Service     ◄── @Transactional boundary lives here
  │
  ▼
Repository  (Spring Data; no business logic)
  │
  ▼
Database
```

> **Senior Rule:** Spring's declarative transactions operate through proxy interception. Only calls coming **through the proxy** are intercepted — self-invocation bypasses transactional behaviour. Transaction boundary methods must be `public` and externally invoked.

### 2.5 Idiomatic Service Method Shape

```java
@Service
public class OrderService {

    private final OrderRepository orders;
    private final PricingService  pricing;
    private final Clock           clock;

    // Constructor injection — explicit, immutable, testable
    public OrderService(OrderRepository orders, PricingService pricing, Clock clock) {
        this.orders  = orders;
        this.pricing = pricing;
        this.clock   = clock;
    }

    @Transactional
    public OrderDto placeOrder(PlaceOrderCommand cmd) {

        // 1. Validate command at boundary (cheap checks; heavy validation at controller)
        cmd.validate();

        // 2. Apply business rules / create domain object
        Money total = pricing.price(cmd.items());
        Order order = Order.create(cmd.customerId(), cmd.items(), total, clock.instant());

        // 3. Persist and return DTO — never expose entity
        return OrderDto.from(orders.save(order));
    }
}
```

**Why this shape?**

- DI via constructor keeps the class decoupled and testable with plain mocks
- `@Transactional` defaults to `REQUIRED` propagation; rolls back on `RuntimeException` / `Error`
- `OrderDto.from(...)` prevents entity leakage to the API layer
- `Clock` injection makes time-dependent logic deterministic in tests

---

## 3. Architectural Patterns and How They Shape Services

"Best practices" for the service layer are inseparable from architecture choice. The same code smells and transaction strategies mean fundamentally different things in a layered monolith vs. hexagonal vs. microservices.

### 3.1 Pattern Comparison

| Pattern | Optimises For | Service Layer Position | Strengths | Typical Risks |
|---|---|---|---|---|
| **Layered Monolith** | Simplicity, familiarity | Between controllers and repositories | Fast onboarding; clear separation | Can degrade into anemic domain with "god services" |
| **Modular Monolith** | Clean boundaries without distributed ops | Per-module / bounded-context services | Single deploy, improved cohesion | Requires discipline to prevent cross-module shortcuts |
| **Hexagonal (Ports & Adapters)** | Replaceability + testability | Application services in core; infra behind ports | Core runs without UI/DB; easy regression testing | More abstractions; overkill for trivial CRUD |
| **Clean Architecture** | Strict dependency direction | Use cases in inner circles; frameworks at edge | High maintainability under change | Risk of ceremony and misapplied abstractions |
| **Microservices** | Independent deployability + per-service scaling | Each service has its own service layer | Independent deployment, polyglot, resilience | Significant operational complexity; distributed consistency challenges |

> **Fowler's "Monolith First" principle:** Do not jump directly into microservices. Boundary uncertainty under early development makes decomposition premature — align with YAGNI reasoning.

### 3.2 Architecture Diagrams

**Layered Monolith:**

```
┌─────────────────────────────────┐
│  Controllers / HTTP Layer        │
├─────────────────────────────────┤
│  Service Layer  (use cases)      │
├─────────────────────────────────┤
│  Repositories / Data Access      │
├─────────────────────────────────┤
│  Database                        │
└─────────────────────────────────┘
```

**Hexagonal / Ports & Adapters:**

```
 ┌──────────────────────────────────────────┐
 │              Application Core             │
 │                                           │
 │   Use Cases / Services                    │
 │         │                                 │
 │         ├──► Port: Repository (interface) │
 │         └──► Port: External Client (iface)│
 └──────────┬───────────────────────────────┘
            │
   ┌────────┴──────────┐
   │                   │
Adapter:          Adapter:
REST Controller   Spring Data JPA
```

> **Senior Rule:** Your service layer must **not depend on concrete infrastructure details** more than necessary, or you lose testability and evolve into a tightly coupled system.

---

## 4. Design Principles and Service Mechanics

### 4.1 Core Design Principles

| Principle | Misunderstanding | Correct Application in Services |
|---|---|---|
| **SRP** | "One method per class" | One cohesive **business capability** per service; one reason to change |
| **DRY** | "Never repeat code" | Avoid duplicating *knowledge* (business rules); centralise policy, not just syntax |
| **YAGNI** | Ignored | Do not add future-proof abstractions until necessary; avoid interface proliferation |
| **KISS** | "Write simple code" | Predictable layering, explicit transactions, explicit mapping, no hidden runtime magic |

### 4.2 Dependency Injection and Bean Scopes

**Constructor injection is the senior standard:**

```java
// ✅ Preferred: constructor injection
@Service
public class PaymentService {
    private final PaymentGateway gateway;
    private final AuditLogger    audit;

    public PaymentService(PaymentGateway gateway, AuditLogger audit) {
        this.gateway = gateway;
        this.audit   = audit;
    }
}

// ❌ Avoid: field injection (hidden dependencies, not testable without Spring)
@Service
public class PaymentService {
    @Autowired private PaymentGateway gateway;
}
```

**Bean Scope Decision Table:**

| Scope | Lifecycle | Use in Services |
|---|---|---|
| `singleton` (default) | One instance per container | ✅ Standard for all services — **must be thread-safe** |
| `prototype` | New instance per request | Rare; use when service holds mutable per-call state |
| `request` | Per HTTP request | Prefer passing request context explicitly via MDC or method params |
| `session` | Per HTTP session | Almost never appropriate in a service layer |

> **Warning:** Singleton-scoped services must **never store mutable request state in fields**. Use method parameters or thread-local context (MDC) instead.

### 4.3 Service Interfaces vs. Implementations

This is a nuanced topic — dogma ("always create interfaces") is usually wrong.

**When you SHOULD create an interface:**

```java
// ✅ Interface as a Port (hexagonal architecture)
public interface NotificationPort {
    void send(UserId userId, String message);
}

// Two implementations: real and test stub
@Component
public class EmailNotificationAdapter implements NotificationPort { ... }

@Component @Profile("test")
public class StubNotificationAdapter implements NotificationPort { ... }
```

**When you SHOULD NOT create an interface:**

- Mockito can mock concrete classes — no boilerplate needed for unit testing
- Only one implementation exists and polymorphism is not required
- YAGNI: adding an interface purely for "future flexibility" increases navigation cost with no current benefit

> **Spring Guidance:** Place `@Transactional` annotations on **concrete classes/methods**, not interfaces. Annotations on interfaces can be silently ignored in certain proxy modes (especially AspectJ).

### 4.4 Spring AOP Proxy Mechanics

Understanding proxy mechanics is mandatory for senior engineers working with `@Transactional`, `@PreAuthorize`, and `@Async`.

```
External Call ──► Spring Proxy ──► Actual Service Bean
                     ▲
                  AOP Advice applied here
                  (@Transactional, @PreAuthorize, @Async)

Self-invocation ──► Actual Service Bean (PROXY BYPASSED — advice NOT applied)
```

**Critical Rules:**

1. **Self-invocation does NOT trigger advice** in proxy mode — this is the #1 source of mysterious transaction bugs
2. Apply `@Transactional` to `public` methods only (interface-based proxies require public visibility on the interface)
3. `@Async` methods must return `void` or `Future` — never call them from the same class

### 4.5 Package Structure

Spring Boot recommends using standard reverse-domain packages to avoid classpath scanning issues.

**Recommended hexagonal-leaning layout:**

```
src/main/java/com.example.app/
├── api/                    # Controllers, REST models, API exception handlers
│   ├── controller/
│   ├── dto/
│   └── exception/
├── application/            # Use cases, service orchestration, port interfaces
│   ├── service/
│   ├── port/
│   └── command/
├── domain/                 # Domain model, domain services, invariants, value objects
│   ├── model/
│   ├── service/
│   └── event/
└── infrastructure/         # Repository adapters, HTTP clients, messaging, config
    ├── persistence/
    ├── messaging/
    └── client/
```

---

## 5. Data Access, Transactions, and Consistency

Transaction management is one of the biggest differentiators between mid-level and senior-grade services.

### 5.1 `@Transactional` Defaults

| Attribute | Default | Senior Consideration |
|---|---|---|
| `propagation` | `REQUIRED` | Correct for most use-case boundaries |
| `isolation` | `DEFAULT` (DB default) | Override deliberately when you need stronger guarantees |
| `readOnly` | `false` | Set `true` for read-only operations — DB can optimise |
| `rollbackFor` | `RuntimeException`, `Error` | Checked exceptions do NOT roll back by default |
| `timeout` | `-1` (no timeout) | Always set a reasonable timeout for production services |

### 5.2 Propagation Strategies

| Propagation | Behaviour | When to Use |
|---|---|---|
| `REQUIRED` | Join existing tx; create if none | Default — use for all normal service operations |
| `REQUIRES_NEW` | Always create a new independent tx | Audit logging, outbox event writing — needs independent commit |
| `NESTED` | Savepoint within existing tx | Partial rollback scenarios; requires savepoint support |
| `NOT_SUPPORTED` | Suspend existing tx | Read-heavy queries where you explicitly don't want a transaction |
| `NEVER` | Fail if a tx exists | Safety guard for code that must never run in a transaction |

> **`UnexpectedRollbackException` trap:** With `REQUIRED`, multiple logical scopes map to the **same physical transaction**. A rollback-only marker set in an inner scope can prevent the outer scope from committing — a common production surprise.

### 5.3 Rollback Configuration

```java
// ✅ Explicit rollback rules — only when necessary
@Transactional(rollbackFor = PricingServiceDownException.class)
public OrderDto placeOrder(PlaceOrderCommand cmd) throws PricingServiceDownException {
    // ...
}

// ✅ Read-only hint for DB optimisation
@Transactional(readOnly = true)
public List<OrderSummaryDto> getOrderHistory(UserId customerId) {
    // ...
}

// ✅ Timeout to prevent long-running transactions
@Transactional(timeout = 30)
public void processLargeImport(ImportCommand cmd) {
    // ...
}
```

### 5.4 Repository Patterns and Database Locking

**Optimistic vs. Pessimistic Locking:**

```java
// ✅ Optimistic locking — preferred when conflicts are rare (high concurrency)
@Entity
public class Account {
    @Version
    private Long version;  // Hibernate throws OptimisticLockException on conflict
}

// ✅ Pessimistic locking — use when conflicts are frequent or must be prevented
public interface AccountRepository extends JpaRepository<Account, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Account a where a.id = :id")
    Optional<Account> findByIdForUpdate(@Param("id") long id);
}
```

| Strategy | Concurrency | Conflict Rate | Use Case |
|---|---|---|---|
| **Optimistic** (`@Version`) | High | Low | Standard OLTP; shopping carts, user profiles |
| **Pessimistic** (`PESSIMISTIC_WRITE`) | Lower | High | Financial transfers, inventory reservation |

### 5.5 Microservices Consistency: Sagas and Outbox Pattern

In microservices, `@Transactional` does **not span service boundaries**. Distributed ACID transactions are impractical.

**Transactional Outbox Pattern:**

```
Within a single local transaction:
  1. Write business state to DB
  2. Write event to outbox table (same DB, same transaction)

Separately (via polling or CDC):
  3. Relay publishes outbox events to message broker
  4. Consumer processes event; retries on failure
```

```java
@Transactional
public void transferFunds(TransferCommand cmd) {
    accountRepository.debit(cmd.fromId(), cmd.amount());
    accountRepository.credit(cmd.toId(), cmd.amount());

    // Atomically record the event — outbox relay handles publishing
    outboxRepository.save(new OutboxEvent("FundsTransferred", cmd));
}
```

> **Senior Rule:** In microservices, treat messaging and DB state changes as a **single local atomic unit** via the outbox pattern. Handle cross-service consistency via Sagas with compensating actions.

---

## 6. Error Handling, DTOs, and API Concerns

### 6.1 Exception Hierarchy Design

Separate domain errors from technical errors:

```
Exception
├── RuntimeException
│   ├── DomainException                    (business rule violations)
│   │   ├── NotFoundException              → HTTP 404
│   │   ├── BusinessRuleViolationException → HTTP 409
│   │   ├── ValidationException            → HTTP 400
│   │   └── ForbiddenException             → HTTP 403
│   └── TechnicalException                 (infrastructure failures)
│       ├── ExternalServiceException       → HTTP 502
│       └── DataIntegrityException         → HTTP 500
```

### 6.2 Global Exception Handling with `ProblemDetail` (RFC 9457)

```java
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NotFoundException.class)
    ResponseEntity<ProblemDetail> handleNotFound(NotFoundException ex) {
        var pd = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
        pd.setTitle("Resource Not Found");
        pd.setDetail(ex.getMessage());
        pd.setProperty("errorCode", ex.getErrorCode());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(pd);
    }

    @ExceptionHandler(BusinessRuleViolationException.class)
    ResponseEntity<ProblemDetail> handleBusinessRuleViolation(BusinessRuleViolationException ex) {
        var pd = ProblemDetail.forStatus(HttpStatus.CONFLICT);
        pd.setTitle("Business Rule Violation");
        pd.setDetail(ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(pd);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ProblemDetail> handleUnexpected(Exception ex) {
        log.error("Unhandled exception", ex);
        var pd = ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        pd.setTitle("Internal Server Error");
        pd.setDetail("An unexpected error occurred");
        return ResponseEntity.internalServerError().body(pd);
    }
}
```

> **Senior Rule:** Services **detect** errors (throw meaningful exceptions); the API layer **reports** them (maps to HTTP status + stable error format). Never mix these concerns.

### 6.3 DTOs: Purpose and Design

A DTO carries data across a boundary. In modern Spring services, DTOs serve two purposes:

1. **Remote transfer** — reduce costly round-trips (Fowler's original definition)
2. **Contract isolation** — decouple API contracts from persistence models

**DTO Categories:**

| DTO Type | Direction | Purpose |
|---|---|---|
| `CreateOrderRequest` | Inbound (client → service) | Validated user input; command object |
| `PlaceOrderCommand` | Service-internal | Enriched, validated command; crosses domain boundary |
| `OrderDto` | Outbound (service → client) | API response; stable contract |
| `OrderEvent` | Outbound (service → broker) | Event contract; versioned separately |

```java
// ✅ Separate command, response, and domain object — never conflate them

// Command (inbound API input)
public record CreateOrderRequest(
    @NotNull Long customerId,
    @NotBlank String deliveryAddress,
    @NotEmpty List<OrderItemRequest> items
) {}

// Domain command (internal; enriched with resolved data)
public record PlaceOrderCommand(
    CustomerId customerId,
    Address    deliveryAddress,
    List<OrderItem> items
) {
    public void validate() { /* domain-level validation */ }
}

// Response DTO (outbound contract)
public record OrderDto(
    Long   id,
    String status,
    BigDecimal totalAmount,
    Instant createdAt
) {
    public static OrderDto from(Order order) { /* mapping */ }
}
```

### 6.4 Mapping Strategies Comparison

| Strategy | Mechanism | Strengths | Risks | Choose When |
|---|---|---|---|---|
| **Manual mapping** | Hand-written code | Explicit, fast, easy to debug | Boilerplate at scale | Performance-critical; few DTOs; full control needed |
| **MapStruct** | Compile-time code generation | Type-safe, fast, refactoring-friendly, supports records | Build tooling learning curve | Medium/large codebases; correctness matters; high throughput |
| **ModelMapper** | Runtime reflection/convention | Quick to start; flexible | Runtime cost; hard to debug; surprising under refactors | Prototyping; small apps with heavy test coverage |

**Idiomatic MapStruct:**

```java
@Mapper(componentModel = "spring")
public interface OrderMapper {
    OrderDto        toDto(Order order);
    Order           toEntity(CreateOrderRequest request);
    List<OrderDto>  toDtoList(List<Order> orders);

    // Custom mapping for complex fields
    @Mapping(source = "address.street", target = "deliveryAddress")
    OrderDto toDtoWithMapping(Order order);
}
```

### 6.5 API Design and Versioning

| Versioning Strategy | Example | Cache-Friendly | Complexity |
|---|---|---|---|
| **URI versioning** | `/api/v1/orders` | ✅ Yes | Low — recommended for most teams |
| **Query param** | `/orders?version=1` | ✅ Yes | Low |
| **Header versioning** | `Accept-Version: 1` | ❌ Requires Vary header | Medium |
| **Media type** | `Accept: application/vnd.api.v1+json` | ❌ Complex | High — REST purist approach |

> **Senior Rule:** Choose URI versioning for simplicity and gateway compatibility. Treat versioning as a **last resort** — prefer backward-compatible evolution, deprecation warnings, and additive changes first.

---

## 7. Security: AuthN, AuthZ, OAuth2, and JWT

At senior level, security is an **application-layer invariant**, not a filter configuration task.

### 7.1 Defence-in-Depth Security Model

```
Request ──► Security Filter Chain (request-level)
              │
              ▼
           Controller
              │
              ▼
           Service ──► @PreAuthorize (method-level) ──► Business Logic
```

Both layers must be active — request-level rules are coarse-grained; method-level is fine-grained.

### 7.2 Security Configuration

```java
@Configuration
@EnableMethodSecurity  // Enables @PreAuthorize, @PostAuthorize, etc.
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())  // Stateless API — no CSRF needed
            .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**").permitAll()
                .requestMatchers("/api/v1/public/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**").hasAuthority("SCOPE_read")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
            .build();
    }
}
```

### 7.3 Method-Level Security

```java
@Service
public class PaymentService {

    @PreAuthorize("hasAuthority('SCOPE_payments:write') and #cmd.amount <= 10000")
    public Receipt processPayment(PaymentCommand cmd) { ... }

    @PreAuthorize("hasAuthority('SCOPE_payments:read')")
    @PostAuthorize("returnObject.ownerId == authentication.name")  // Post-filter by ownership
    public PaymentDto getPayment(Long paymentId) { ... }

    @PreAuthorize("hasRole('ADMIN')")
    public void refund(Long paymentId) { ... }
}
```

### 7.4 JWT Resource Server Configuration

```yaml
# application.yml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://auth.example.com
          audiences: api.example.com
```

```java
@Bean
JwtAuthenticationConverter jwtAuthenticationConverter() {
    var converter = new JwtGrantedAuthoritiesConverter();
    converter.setAuthoritiesClaimName("permissions");
    converter.setAuthorityPrefix(""); // Remove default "SCOPE_" prefix if needed

    var jwtConverter = new JwtAuthenticationConverter();
    jwtConverter.setJwtGrantedAuthoritiesConverter(converter);
    return jwtConverter;
}
```

---

## 8. Performance and Scalability

### 8.1 Caching

```java
@Service
@CacheConfig(cacheNames = "products")
public class ProductService {

    @Cacheable(key = "#id", unless = "#result == null")
    public ProductDto getProduct(long id) { ... }

    @CacheEvict(key = "#product.id")
    public ProductDto updateProduct(UpdateProductCommand product) { ... }

    @CachePut(key = "#result.id")
    public ProductDto createProduct(CreateProductCommand cmd) { ... }
}
```

```yaml
# Redis cache configuration
spring:
  cache:
    type: redis
  data:
    redis:
      time-to-live: 300s  # 5 minutes — always set TTL in production
```

> **Senior Rule:** Avoid caching mutable aggregates unless you can guarantee correctness. Prefer caching computed read-model projections.

### 8.2 Async Execution

```java
@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean("serviceTaskExecutor")
    public Executor serviceTaskExecutor() {
        var executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(5);
        executor.setMaxPoolSize(20);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("service-async-");
        executor.setRejectedExecutionHandler(new CallerRunsPolicy()); // Backpressure
        executor.initialize();
        return executor;
    }
}

@Service
public class NotificationService {

    @Async("serviceTaskExecutor")
    public CompletableFuture<Void> sendWelcomeEmail(UserId userId) {
        // Non-blocking; runs in bounded executor
        return CompletableFuture.completedFuture(null);
    }
}
```

### 8.3 Reactive (WebFlux) Services

```java
@Service
public class ReactiveOrderService {

    public Mono<OrderDto> placeOrder(PlaceOrderCommand cmd) {
        return Mono.fromCallable(() -> cmd.validate())
            .flatMap(__ -> pricingService.priceReactive(cmd.items()))
            .map(total -> Order.create(cmd.customerId(), cmd.items(), total, Instant.now()))
            .flatMap(orderRepository::save)
            .map(OrderDto::from);
    }

    public Flux<OrderSummaryDto> streamActiveOrders() {
        return orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.ACTIVE)
            .map(OrderSummaryDto::from);
    }
}
```

> **Warning:** If you adopt WebFlux, maintain it **end-to-end**. Never block inside a reactive pipeline (no `Thread.sleep()`, no `entity.getLazyCollection()`) — this defeats the entire purpose and can deadlock the event loop.

### 8.4 Connection Pool Tuning

Spring Boot auto-configures **HikariCP** for JDBC. Defaults are conservative — always tune for production:

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20          # Start here; formula: (cores * 2) + effective_spindle_count
      minimum-idle: 5
      connection-timeout: 30000      # 30s — fail fast instead of hanging
      idle-timeout: 600000           # 10min
      max-lifetime: 1800000          # 30min — less than DB wait_timeout
      leak-detection-threshold: 60000 # Alert if connection held > 60s
```

---

## 9. Testing Strategies

### 9.1 Testing Types and Tooling

| Test Type | Scope | Spring Tooling | Speed | Confidence |
|---|---|---|---|---|
| **Unit test** | Single class / use case | JUnit 5 + Mockito | ⚡ Fastest | Business rules, orchestration logic |
| **Slice test** | Single layer (web/data) | `@WebMvcTest`, `@DataJpaTest` | 🚀 Fast | Layer wiring, query correctness |
| **Integration test** | Multiple components + real infra | `@SpringBootTest` + Testcontainers | 🐢 Slow | Real Spring wiring, transaction behaviour |
| **Contract test** | Consumer / producer agreement | Spring Cloud Contract | 🚀 Fast | API contract stability across services |
| **End-to-end test** | Deployed app + all dependencies | `@SpringBootTest(webEnvironment=RANDOM_PORT)` | 🐢 Slowest | Full request/response, security, idempotency |

### 9.2 Testing Pyramid

```
          ╱▔▔▔╲
         ╱  E2E ╲          ← Few; high cost; full system
        ╱─────────╲
       ╱ Integration╲       ← Some; moderate cost; real Spring context
      ╱───────────────╲
     ╱    Contract      ╲   ← In microservices; prevents integration drift
    ╱───────────────────╲
   ╱      Unit Tests      ╲ ← Many; fast; pure business logic
  ╱▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄╲
```

### 9.3 Unit Test — Service Layer

```java
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository  orderRepository;
    @Mock PricingService   pricingService;
    @InjectMocks OrderService orderService;

    private final Clock fixedClock = Clock.fixed(Instant.parse("2024-01-15T10:00:00Z"), UTC);

    @Test
    void placeOrder_calculatesCorrectTotal_andPersists() {
        // Arrange
        var cmd = new PlaceOrderCommand(CustomerId.of(1L), List.of(item("PROD-1", 2)));
        given(pricingService.price(cmd.items())).willReturn(Money.of(50.00));
        given(orderRepository.save(any())).willAnswer(inv -> inv.getArgument(0));

        // Act
        OrderDto result = orderService.placeOrder(cmd);

        // Assert
        assertThat(result.totalAmount()).isEqualByComparingTo("50.00");
        verify(orderRepository).save(argThat(o -> o.getStatus() == OrderStatus.PENDING));
    }

    @Test
    void placeOrder_throwsNotFoundException_whenCustomerNotFound() {
        var cmd = new PlaceOrderCommand(CustomerId.of(999L), List.of());
        given(pricingService.price(any())).willThrow(new CustomerNotFoundException(999L));

        assertThatThrownBy(() -> orderService.placeOrder(cmd))
            .isInstanceOf(CustomerNotFoundException.class);
    }
}
```

### 9.4 Web Layer Test — Controller Slice

```java
@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired MockMvc mockMvc;
    @MockBean  OrderService orderService;
    @Autowired ObjectMapper objectMapper;

    @Test
    @WithMockUser(authorities = "SCOPE_orders:write")
    void createOrder_returns201_withOrderDto() throws Exception {
        var request  = new CreateOrderRequest(1L, "123 Main St", List.of());
        var response = new OrderDto(42L, "PENDING", BigDecimal.valueOf(100), Instant.now());

        given(orderService.placeOrder(any())).willReturn(response);

        mockMvc.perform(post("/api/v1/orders")
                .contentType(APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(42))
            .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void createOrder_returns401_whenUnauthenticated() throws Exception {
        mockMvc.perform(post("/api/v1/orders").contentType(APPLICATION_JSON).content("{}"))
            .andExpect(status().isUnauthorized());
    }
}
```

### 9.5 Integration Test — Full Boot Context

```java
@SpringBootTest(webEnvironment = RANDOM_PORT)
@Testcontainers
class OrderIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @DynamicPropertySource
    static void configureDataSource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired TestRestTemplate restTemplate;

    @Test
    void placeOrder_persistsAndReturnsOrder() {
        var request  = new CreateOrderRequest(1L, "123 Main St", List.of());
        var response = restTemplate.postForEntity("/api/v1/orders", request, OrderDto.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().id()).isPositive();
    }
}
```

---

## 10. Observability: Logging, Metrics, and Tracing

### 10.1 Structured Logging

```yaml
# application.yml — enable ECS structured logging
logging:
  structured:
    format:
      console: ecs    # Options: ecs, gelf, logstash
  level:
    com.example.app: INFO
    org.springframework.web: WARN
```

```java
@Service
@Slf4j
public class OrderService {

    @Transactional
    public OrderDto placeOrder(PlaceOrderCommand cmd) {
        log.info("Placing order for customer={} itemCount={}", cmd.customerId(), cmd.items().size());

        // ... business logic ...

        log.info("Order placed successfully orderId={} total={}", saved.getId(), saved.getTotal());
        return OrderDto.from(saved);
    }
}
```

**Structured log output (ECS format):**
```json
{
  "@timestamp": "2024-01-15T10:00:00.123Z",
  "log.level": "INFO",
  "message": "Order placed successfully orderId=42 total=100.00",
  "trace.id": "a1b2c3d4e5f6a1b2",
  "span.id": "f1e2d3c4b5a6f1e2",
  "service.name": "order-service"
}
```

### 10.2 Correlation IDs and Distributed Tracing

```yaml
# Enable Micrometer Tracing with OpenTelemetry
management:
  tracing:
    sampling:
      probability: 1.0  # Sample 100% in dev; tune for prod (0.1 for 10%)
  otlp:
    tracing:
      endpoint: http://otel-collector:4318/v1/traces
```

```java
@Service
@Slf4j
public class OrderService {

    private final Tracer tracer;  // io.micrometer.tracing.Tracer

    @Transactional
    public OrderDto placeOrder(PlaceOrderCommand cmd) {
        // traceId and spanId are automatically injected into MDC by Micrometer Tracing
        // and appear in every log line within this request

        Span span = tracer.currentSpan();
        if (span != null) {
            span.tag("customer.id", cmd.customerId().toString());
            span.tag("items.count", String.valueOf(cmd.items().size()));
        }

        // ... business logic ...
    }
}
```

### 10.3 Metrics and Actuator

```java
@Service
public class OrderService {

    private final MeterRegistry meterRegistry;
    private final Counter       ordersPlaced;
    private final Timer         placeOrderTimer;

    public OrderService(OrderRepository orders, MeterRegistry meterRegistry) {
        this.meterRegistry   = meterRegistry;
        this.ordersPlaced    = Counter.builder("orders.placed").register(meterRegistry);
        this.placeOrderTimer = Timer.builder("orders.place.duration").register(meterRegistry);
    }

    @Transactional
    public OrderDto placeOrder(PlaceOrderCommand cmd) {
        return placeOrderTimer.recordCallable(() -> {
            // ... business logic ...
            ordersPlaced.increment();
            return OrderDto.from(saved);
        });
    }
}
```

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health, info, metrics, prometheus, loggers
  endpoint:
    health:
      show-details: when-authorized
  metrics:
    export:
      prometheus:
        enabled: true
```

### 10.4 Liveness and Readiness Probes

```yaml
management:
  health:
    livenessstate:
      enabled: true
    readinessstate:
      enabled: true
  endpoint:
    health:
      probes:
        enabled: true
```

**Kubernetes configuration:**
```yaml
livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 5
```

---

## 11. CI/CD and Deployment Considerations

### 11.1 Build and Containerisation

```bash
# Build OCI image with Cloud Native Buildpacks (no Dockerfile needed)
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=my-org/order-service:1.0.0

# Images build and run as non-root by default (security best practice)
```

### 11.2 Externalised Configuration (12-Factor)

```yaml
# application.yml — base configuration (committed to repo)
server:
  port: 8080
spring:
  application:
    name: order-service

---
# application-prod.yml — production overrides
spring:
  config:
    activate:
      on-profile: prod
  datasource:
    url: ${DB_URL}       # Always from environment in production
    username: ${DB_USER}
    password: ${DB_PASS}
```

> **Senior Rule:** The same JAR must be deployable to every environment without modification. Configuration differences live in environment variables or config maps — never in the artifact.

### 11.3 Graceful Shutdown

```yaml
server:
  shutdown: graceful  # Drain active requests before stopping

spring:
  lifecycle:
    timeout-per-shutdown-phase: 30s
```

---

## 12. Anti-Patterns and Common Pitfalls

| Anti-Pattern | Symptom | Correct Approach |
|---|---|---|
| **God Service** | One service has 30+ methods spanning unrelated domains | Split by business capability; one service per bounded context |
| **Wrong transaction boundary** | Overly wide tx (contention) or overly narrow tx (invariant violations) | Place `@Transactional` at use-case boundary; use propagation rules intentionally |
| **Self-invocation** | `@Transactional` / `@Async` silently not applied; works in unit tests but fails in production | Never call `@Transactional`/`@Async` methods from within the same class through `this` |
| **Entity leakage** | Lazy-loading exceptions in serialization; accidental field exposure; tight coupling to schema | Always map to DTO before returning from the service layer |
| **Reflection-heavy mapping without tests** | Runtime `MappingException` discovered in production after a field rename | Use MapStruct (compile-time) or add comprehensive mapping unit tests |
| **Unbounded concurrency** | Thread exhaustion; cascading failures under load | Configure bounded executor pools; set connection pool limits; use backpressure |
| **Checked exception swallowing** | Transactions not rolling back when they should | Design exception hierarchy deliberately; configure `rollbackFor` when needed |
| **Mutable singleton state** | Race conditions; data leaks between requests | Never store request state in service fields; use method parameters or MDC |
| **Missing timeouts** | Threads hung indefinitely waiting for slow DB/external service | Set `@Transactional(timeout)`, Hikari `connectionTimeout`, WebClient timeouts |
| **Test pollution** | Integration tests leaving dirty state; flaky test ordering | Use `@Transactional` on tests (auto-rollback) or explicit `@Sql` cleanup scripts |

---

## 13. Senior Engineer Checklist

Use this checklist as a code review and design review gate.

### Architecture & Design

- [ ] Services expose **use-case APIs**; controllers contain no business rules
- [ ] Package structure makes architectural boundaries obvious (layered / hexagonal)
- [ ] No `@Service` class exceeds a single cohesive business capability
- [ ] Interfaces are created only when they represent a port, or when polymorphism is genuinely needed

### Transactions

- [ ] `@Transactional` is on concrete service methods, not interfaces
- [ ] Propagation and isolation levels are chosen deliberately, not by default
- [ ] Read-only operations use `@Transactional(readOnly = true)`
- [ ] Self-invocation patterns have been eliminated or refactored
- [ ] Rollback rules match domain failure semantics

### Data Access & Consistency

- [ ] Locking strategy (optimistic vs. pessimistic) is chosen per use case
- [ ] In microservices: event publication uses the Transactional Outbox pattern
- [ ] Repository methods have sensible query timeouts

### Error Handling

- [ ] Domain exceptions are distinct from technical exceptions
- [ ] All exceptions are mapped to `ProblemDetail` responses in `@RestControllerAdvice`
- [ ] No business exceptions are silently swallowed

### DTOs & Mapping

- [ ] JPA entities are never exposed beyond the service layer
- [ ] Command DTOs (input) are separate from response DTOs (output)
- [ ] Mapping strategy (manual / MapStruct / ModelMapper) is consistent and test-covered

### Security

- [ ] Request-level authorisation configured via `SecurityFilterChain`
- [ ] Method-level authorisation on sensitive service methods via `@PreAuthorize`
- [ ] `@EnableMethodSecurity` is present
- [ ] OAuth2/JWT Resource Server configured with correct issuer-uri and audience

### Performance

- [ ] Caching has explicit keys, eviction strategy, and TTL
- [ ] Async execution uses bounded `ThreadPoolTaskExecutor`
- [ ] HikariCP pool is tuned for expected load
- [ ] If WebFlux: no blocking calls inside reactive pipelines

### Observability

- [ ] Structured logging format configured (ECS/Logstash)
- [ ] Micrometer Tracing is in use; `traceId` and `spanId` appear in all log lines
- [ ] Key business operations have custom metrics (counters, timers)
- [ ] Actuator endpoints expose `health`, `metrics`, and `prometheus`
- [ ] Liveness and readiness probes are configured and tested

### Testing

- [ ] Unit tests cover all business rules in the service layer with mocked dependencies
- [ ] `@WebMvcTest` slices cover controller–service contract
- [ ] `@DataJpaTest` slices cover repository queries and JPA mappings
- [ ] Integration tests use Testcontainers for real database behaviour
- [ ] Contract tests cover inter-service APIs (in microservices)

### CI/CD & Deployment

- [ ] OCI image built via Spring Boot Buildpacks plugin (non-root)
- [ ] All configuration externalised to environment variables
- [ ] Graceful shutdown configured (`server.shutdown=graceful`)
- [ ] Liveness/readiness health probes enabled and mapped in orchestrator

---

## References

| Source | Topic |
|---|---|
| [Spring Framework Reference — Core](https://docs.spring.io/spring-framework/reference/core.html) | DI, Bean Scopes, AOP |
| [Spring Framework Reference — Data Access](https://docs.spring.io/spring-framework/reference/data-access.html) | Transaction Management |
| [Spring Security Reference](https://docs.spring.io/spring-security/reference/) | Method Security, OAuth2, JWT |
| [Spring Boot Reference](https://docs.spring.io/spring-boot/reference/) | Auto-configuration, Observability, Actuator |
| [Spring Data JPA Reference](https://docs.spring.io/spring-data/jpa/reference/) | Repositories, Locking |
| [MapStruct Reference](https://mapstruct.org/documentation/stable/reference/html/) | Compile-time mapping |
| [Fowler — Patterns of Enterprise Application Architecture](https://martinfowler.com/eaaCatalog/serviceLayer.html) | Service Layer pattern |
| [Fowler — Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) | Ports & Adapters |
| [Clean Architecture — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) | Dependency Rule |
| [Microservices.io — Saga Pattern](https://microservices.io/patterns/data/saga.html) | Distributed Consistency |
| [Microservices.io — Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) | Atomic state + events |
| [RFC 9457 — Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457) | Error response standard |
| [OpenTelemetry Documentation](https://opentelemetry.io/docs/) | Observability standards |
| [The Twelve-Factor App](https://12factor.net/) | Cloud-native methodology |

---

*Last updated: April 2026 · Java 17+ · Spring Boot (latest stable)*
