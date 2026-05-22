# Professional Best Practices for Structuring Java Spring Boot Projects

**Download**: [spring-boot-project-structure-best-practices.md](sandbox:/mnt/data/spring-boot-project-structure-best-practices.md)

_Last updated: 2026-04-05 (Asia/Baku). Language: en-GB. Spring Boot / Spring Framework / Spring Security version: **unspecified** (guidance is version-aware where it matters)._

**Version note (important):** some APIs differ between Spring Boot 2.x and 3.x (e.g., `javax.*` → `jakarta.*`; Spring Security configuration style; ProblemDetail support). The architectural principles in this report are stable, but adjust imports and specific annotations to your actual version.

## Executive summary

A “senior” Spring Boot structure is less about the *names* of packages and more about **making dependency direction and responsibilities obvious**: controllers translate HTTP to application calls; services implement use-cases and transactions; repositories encapsulate persistence; mappers isolate DTOs from entities; and security is built as a coherent pipeline rather than scattered annotations.

Spring Boot itself encourages a **single root package** (place the `@SpringBootApplication` class “above” the others) because that package becomes the default base for component/entity scanning, which reduces accidental scanning and keeps wiring predictable. citeturn0search0turn4search1

For most teams, the best default is a **feature-aligned (“package-by-feature”) structure with “layers inside each feature”**. This approach scales ownership, reduces cross-feature tangling, and works well with Spring Boot’s test discovery mechanism (tests walk up packages to find `@SpringBootApplication`). citeturn7search0

When projects grow further, convert packages into **build modules** and optionally adopt **Spring Modulith**, which derives module boundaries from package structure under the application package, and provides tooling to verify and document those boundaries. citeturn2search2turn2search14

Non-negotiable senior defaults:

- **Transactions live at service/use-case boundaries**. Spring transactions are proxy-based by default; only calls that go through the proxy are intercepted, and self-invocation does not start a transaction. citeturn8search1turn4search2  
- **Security configuration is explicit**: use `SecurityFilterChain` beans, dedicated security components, and method security where needed. Spring Security’s Java configuration creates the `springSecurityFilterChain` servlet filter that applies security to requests. citeturn6search23turn6search0  
- **DTOs are not entities**; mapping is not “free”. Prefer explicit mapping (typically **MapStruct**) because it generates type-safe mapping code and its generated implementations use plain Java method invocations (no reflection). citeturn3search0turn3search12  
- **Production readiness is baseline, not optional**: externalised configuration, container images (buildpacks/layers), health/readiness/liveness, graceful shutdown, structured logging, build metadata, and SBOMs should be in the template. citeturn1search1turn3search3turn1search12turn7search3turn10search7turn13search0turn13search1  
- **Slice tests require discipline**: Spring Boot warns that adding explicit `@ComponentScan` on your application class can disable slice-test exclude filters. citeturn7search0  

## What clean separation means in Spring Boot

**Clean separation is enforced by dependency direction, not by the framework.** Spring lets any bean inject any other; teams need conventions that prevent “architecture drift”.

A pragmatic dependency direction model:

- **Delivery (web/api) → application**: controllers call services; controllers do not implement business rules.
- **Application → domain + ports**: services orchestrate domain rules and integrations; they do not know about HTTP/JSON.
- **Infrastructure → application/domain ports**: persistence and external clients adapt external systems to your domain.
- **Cross-cutting** concerns (security, configuration, errors, logging/metrics) are centralised and shared intentionally.

Spring mechanics reinforce why this matters:

- If you don’t specify component-scan base packages, scanning runs recursively from the package of your configuration class. citeturn4search1  
- Spring Boot recommends placing the main application class in a root package above other classes; that package becomes a base “search package” for scanning, including for some JPA entity discovery. citeturn0search0  
- Boot’s `@*Test` annotations locate your main configuration by walking up from the test package to find a class annotated with `@SpringBootApplication`. citeturn7search0  

A short, senior-friendly “definition of done” for separation:

- Controllers contain almost no logic beyond input validation and calling services.
- Services read like use-cases and own transactions.
- Repositories do one job: data access.
- Mappers do one job: translate types, not enforce rules.
- Security is configured centrally; authorisation rules belong close to the use-cases they protect.

## Recommended project layouts for small, medium, and large projects

**Small projects (single bounded context, few endpoints)**  
A classic layered layout is fine *if you keep packages narrow and keep responsibilities strict*.

```text
src/main/java/com/acme/billing
  BillingApplication.java
  config/
    BillingProperties.java
    JacksonConfig.java
  web/
    BillingController.java
    dto/
      CreateInvoiceRequest.java
      InvoiceResponse.java
    mapper/
      InvoiceMapper.java
  application/
    InvoiceService.java
  domain/
    Invoice.java
    Money.java
  persistence/
    InvoiceRepository.java
  security/
    SecurityConfig.java
  error/
    ApiExceptionHandler.java
    ErrorResponse.java
```

When to migrate: when `application/` starts becoming a “miscellaneous bucket” or you have multiple features that rarely change together.

**Medium projects (dozens of endpoints, multiple integrations)**  
Default recommendation: **package-by-feature with layers inside a feature**.

Two common variants (compatible with each other):

```text
com.acme.shop
  ShopApplication.java
  shared/
    config/
    error/
    security/
  orders/
    api/
    application/
    domain/
    persistence/
    integration/
  customers/
    api/
    application/
    domain/
    persistence/
```

or a ports/adapters-flavoured layout:

```text
com.acme.shop
  ShopApplication.java
  shared/
  orders/
    adapter/in/web/
    adapter/out/persistence/
    adapter/out/integration/
    application/
    domain/
```

Spring Petclinic (a canonical Spring sample) demonstrates the broad idea of feature-oriented top-level packages (`owner`, `vet`, `system`) with shared `model`. citeturn12view0

**Large projects (multi-team, many capabilities, frequent refactors)**  
Move from packages to **build modules** (Gradle/Maven multi-module) and treat your Spring Boot app as the *composition root*.

Recommended: modular monolith + optional Spring Modulith:

- Spring Modulith is an opinionated toolkit for modular, domain-driven applications with Spring Boot; it derives its module model from package structure under the application class and supports verification/testing/documentation at module level. citeturn2search2turn2search14turn2search26  

Example (multi-module):

```text
root/
  build.gradle or pom.xml
  modules/
    shop-app/                 (Spring Boot executable)
    shop-orders/              (library module)
    shop-customers/
    shop-payments/
    shop-shared-kernel/
```

## Layer responsibilities, module boundaries, and code examples

This section defines “what belongs where” and provides code snippets you can lift into templates.

**Controllers**

**Responsibilities**

Controllers are delivery adapters:

- HTTP routing and contract (`@RestController`, request mapping)
- Request/response DTOs and HTTP status semantics
- Input validation (`@Valid`)
- Delegation to application services
- No database calls; no workflow logic; no transaction boundaries

Example:

```java
package com.acme.shop.orders.api;

import com.acme.shop.orders.application.OrderService;
import com.acme.shop.orders.api.dto.CreateOrderRequest;
import com.acme.shop.orders.api.dto.OrderResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
class OrderController {

  private final OrderService orderService;

  // If this is the only constructor, @Autowired is not required. citeturn4search0
  OrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @PostMapping
  ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest request) {
    return ResponseEntity.ok(orderService.createOrder(request));
  }

  @GetMapping("/{id}")
  ResponseEntity<OrderResponse> get(@PathVariable String id) {
    return ResponseEntity.ok(orderService.getOrder(id));
  }
}
```

**Services**

**Responsibilities**

Services implement application use-cases:

- Orchestrate domain rules and workflows
- Define transaction boundaries (`@Transactional`)
- Apply method-level authorisation (`@PreAuthorize`, etc.) when needed
- Coordinate repositories, mappers, outbound clients
- Emit domain events / trigger async work (optional)

**Why transactions belong here:** Spring’s default proxy mode intercepts only calls coming through the proxy; self-invocation won’t start a transaction even if the invoked method is annotated. citeturn8search1  
Spring Data JPA also points out that a service/facade typically defines transactional boundaries for non-trivial operations spanning repositories. citeturn4search2

Example:

```java
package com.acme.shop.orders.application;

import com.acme.shop.orders.api.dto.CreateOrderRequest;
import com.acme.shop.orders.api.dto.OrderResponse;
import com.acme.shop.orders.api.mapper.OrderMapper;
import com.acme.shop.orders.domain.Order;
import com.acme.shop.orders.domain.OrderId;
import com.acme.shop.orders.persistence.OrderRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

  private final OrderRepository orderRepository;
  private final OrderMapper orderMapper;

  public OrderService(OrderRepository orderRepository, OrderMapper orderMapper) {
    this.orderRepository = orderRepository;
    this.orderMapper = orderMapper;
  }

  @Transactional
  @PreAuthorize("hasAuthority('ORDER_WRITE')") // enabled via @EnableMethodSecurity citeturn2search3
  public OrderResponse createOrder(CreateOrderRequest request) {
    Order order = orderMapper.toDomain(request);
    Order saved = orderRepository.save(order);
    return orderMapper.toResponse(saved);
  }

  @Transactional(readOnly = true)
  @PreAuthorize("hasAuthority('ORDER_READ')")
  public OrderResponse getOrder(String id) {
    Order order = orderRepository.findById(new OrderId(id))
        .orElseThrow(() -> new OrderNotFoundException(id));
    return orderMapper.toResponse(order);
  }
}
```

**Repositories**

**Responsibilities**

Repositories are persistence adapters:

- Encapsulate data access and query logic
- Expose stable APIs to services
- Remain free of HTTP/DTO concerns
- Do not implement workflows

Example (Spring Data JPA):

```java
package com.acme.shop.orders.persistence;

import com.acme.shop.orders.domain.Order;
import com.acme.shop.orders.domain.OrderId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, OrderId> {
  // Add query methods or @Query as needed
}
```

**Domain / entities**

Because the version is unspecified, you can choose either:

- **Pragmatic approach**: JPA entities are your domain model (fastest to build, common in CRUD services).
- **Strict approach**: domain model is persistence-agnostic; JPA entities are infrastructure adapters (more code, stronger boundaries).

A pragmatic JPA entity example (imports may be `jakarta.persistence.*` or `javax.persistence.*` depending on Boot version):

```java
package com.acme.shop.orders.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "orders")
public class Order {

  @EmbeddedId
  private OrderId id;

  @Column(nullable = false)
  private String customerId;

  @Column(nullable = false)
  private int quantity;

  @Column(nullable = false)
  private Instant createdAt;

  protected Order() { } // for JPA

  public Order(OrderId id, String customerId, int quantity, Instant createdAt) {
    this.id = id;
    this.customerId = customerId;
    this.quantity = quantity;
    this.createdAt = createdAt;
  }

  public OrderId getId() { return id; }
  public String getCustomerId() { return customerId; }
  public int getQuantity() { return quantity; }
  public Instant getCreatedAt() { return createdAt; }
}
```

**Mappers (DTO ↔ entity/domain)**

**Responsibilities**

Mappers translate between:

- transport models (request/response DTOs) and
- domain / persistence models (entities, aggregates, value objects)

They should not:

- call repositories/services
- lazily fetch data
- enforce business rules (except structural defaults)

**Recommended default: MapStruct**  
MapStruct is an annotation processor that generates type-safe, dependency-free bean mapping code. citeturn3search0  
Its generated implementations use plain Java method invocations (no reflection). citeturn3search12

ModelMapper’s main value proposition is convention-based automatic mapping (“determine how one object model maps to another, based on conventions”). citeturn3search1  
That can be useful in prototypes, but in larger codebases it can hide breaking changes.

Comparison table:

| Criterion | MapStruct | ModelMapper |
|---|---|---|
| Mapping generation | Compile-time generated code citeturn3search0 | Convention-based automatic mapping citeturn3search1 |
| Failure mode | Compile-time errors | Runtime surprises (often) |
| Refactor safety | Strong | Medium |
| Runtime performance traits | Plain method calls; no reflection in generated impl citeturn3search12 | Depends; more implicit |
| Recommendation | **Default choice** | Prototypes / small apps |

MapStruct mapper example:

```java
package com.acme.shop.orders.api.mapper;

import com.acme.shop.orders.api.dto.CreateOrderRequest;
import com.acme.shop.orders.api.dto.OrderResponse;
import com.acme.shop.orders.domain.Order;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrderMapper {

  @Mapping(target = "id", ignore = true)
  @Mapping(target = "createdAt", expression = "java(java.time.Instant.now())")
  Order toDomain(CreateOrderRequest request);

  OrderResponse toResponse(Order order);
}
```

**Architecture style trade-off table (layered vs clean/hexagonal)**

| Style | What it optimises | What you pay | When to choose |
|---|---|---|---|
| Layered (controller → service → repository) | Simplicity; aligns with Spring stereotypes | Boundaries blur over time | Small apps, stable domains |
| Feature packages (vertical slices) | Ownership clarity; easier refactors; less coupling | Slightly more structure upfront | **Most medium projects** |
| Hexagonal/Clean (ports/adapters) | Strong boundaries; infrastructure swap | More indirection | Complex domains, many adapters |
| Spring Modulith | Domain-aligned modular monolith + boundary tooling citeturn2search2turn2search14 | Discipline + learning curve | Large monoliths under pressure |

Default recommendation: **feature packages with layered internals**, migrate to Modulith/hexagonal patterns when complexity or organisational scale demands.

## Security architecture, components, and configuration patterns

Security in Spring is fundamentally a **filter chain** plus supporting beans.

**Where security code should live**

A stable package split:

```text
shared/security/
  SecurityConfig.java
  auth/
    CurrentUser.java
    UserPrincipal.java
    DatabaseUserDetailsService.java
  web/
    CorrelationIdFilter.java
    SecurityExceptionHandlers.java
```

Keep security infrastructure in `shared/security`, and keep fine-grained authorisation rules in **service-level method security** (because it often depends on business rules and data).

**Key Spring Security building blocks**

- `SecurityFilterChain` Java configuration creates the servlet filter `springSecurityFilterChain`. citeturn6search23  
- Spring Security’s servlet support is based on servlet filters; understanding filters is foundational. citeturn6search0  
- `SecurityContextHolder` associates a security context with the current execution thread. citeturn6search24  
- Spring Security 6 notes that `SecurityContextHolderFilter` reads the context from the repository and populates it; unlike `SecurityContextPersistenceFilter`, it does not automatically save and may require explicit save. citeturn6search9turn6search13  
- Spring Security 6’s session-management docs explain its move away from reading `HttpSession` on every request in typical setups, improving efficiency. citeturn6search3  

**Recommended security configuration pattern**

Example: API-first, stateless JWT resource server + method security.

```java
package com.acme.shop.shared.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.springframework.security.config.http.SessionCreationPolicy.STATELESS;

@Configuration
@EnableMethodSecurity // enables @PreAuthorize etc. citeturn2search3
class SecurityConfig {

  @Bean
  SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
    http
      .securityMatcher("/api/**")
      .csrf(csrf -> csrf.disable())
      .sessionManagement(sm -> sm.sessionCreationPolicy(STATELESS))
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/public/**").permitAll()
        .anyRequest().authenticated()
      )
      .oauth2ResourceServer(oauth2 -> oauth2.jwt());
    return http.build();
  }
}
```

CSRF is not “always disable”: Spring Security stores CSRF tokens in the HTTP session by default (via `HttpSessionCsrfTokenRepository`) and also provides a cookie-based repository. citeturn6search26  
If you rely on cookies for auth in browser contexts, CSRF remains relevant even if you call the API “stateless”. citeturn6search15

**UserDetailsService and DaoAuthenticationProvider (username/password)**

`UserDetailsService` is used by `DaoAuthenticationProvider` to retrieve username, password and other attributes. citeturn5search25turn0search9  
Spring Security documents that `DaoAuthenticationProvider` uses `UserDetailsService` and `PasswordEncoder`. citeturn0search9

Example:

```java
package com.acme.shop.shared.security.auth;

import com.acme.shop.users.persistence.UserRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
class DatabaseUserDetailsService implements UserDetailsService {

  private final UserRepository userRepository;

  DatabaseUserDetailsService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    return userRepository.findByEmail(username)
      .map(UserPrincipal::fromDomain)
      .orElseThrow(() -> new UsernameNotFoundException("User not found"));
  }
}
```

**Handling 401/403 consistently**

For REST APIs, implement:

- `AuthenticationEntryPoint` (401 unauthenticated)
- `AccessDeniedHandler` (403 forbidden) citeturn6search14turn6search25

Keep those in `shared/security/web`, not scattered in controllers.

**WebSecurityConfigurerAdapter deprecation (version note)**

`WebSecurityConfigurerAdapter` is deprecated in Spring Security API docs; new code should use bean-based configuration with `SecurityFilterChain`. citeturn5search20turn6search23

## Cross-cutting concerns and integration points

This section covers the things that often “rot” architecture: errors, validation, transactions, configuration, and outbound integration.

**Exception handling**

Spring MVC supports centralised exception handling with `@ControllerAdvice` / `@RestControllerAdvice`. Methods annotated with `@ExceptionHandler` in advice apply across controllers. citeturn1search3

Example:

```java
package com.acme.shop.shared.error;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
class ApiExceptionHandler {

  @ExceptionHandler(OrderNotFoundException.class)
  ResponseEntity<ErrorResponse> handleNotFound(OrderNotFoundException ex) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(ErrorResponse.of("ORDER_NOT_FOUND", ex.getMessage()));
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<ErrorResponse> handleUnhandled(Exception ex) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
        .body(ErrorResponse.of("INTERNAL_ERROR", "Unexpected error"));
  }
}
```

**Problem Details**  
Spring Framework documents producing RFC-style error responses using `ProblemDetail` and enabling such responses via a `ResponseEntityExceptionHandler` in `@ControllerAdvice`. citeturn1search23

**Validation**

Use Bean Validation:

- Controller: validate request DTOs with `@Valid`.
- Service: enforce invariants via method validation (`@Validated`).

Spring’s Bean Validation docs note that for Spring-driven method validation, target classes must be annotated with `@Validated`. citeturn1search2turn8search8  
Spring MVC docs note version-specific behaviour around controller-level `@Validated` vs built-in MVC method validation. citeturn8search26

DTO example:

```java
package com.acme.shop.orders.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateOrderRequest(
    @NotBlank String customerId,
    @Min(1) int quantity
) {}
```

Service method validation example:

```java
package com.acme.shop.orders.application;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
class PricingService {
  Money calculatePrice(@NotBlank String sku, @Positive int quantity) { ... }
}
```

**Transaction management**

Senior rules:

- Put `@Transactional` on public service methods (use-case boundaries).
- Expect proxy semantics; self-invocation bypasses transactional advice in default proxy mode. citeturn8search1

Example:

```java
@Service
class CheckoutService {

  @Transactional
  Receipt checkout(CheckoutCommand cmd) {
    // validate → reserve inventory → charge → persist
  }

  @Transactional(readOnly = true)
  OrderSummary summary(String orderId) { ... }
}
```

**Configuration and typed properties**

Spring Boot supports externalised configuration across environments (YAML/properties/env vars/CLI args). citeturn14search0  
For type-safe configuration, Spring Boot provides `@ConfigurationProperties` to bind and validate external properties. citeturn14search11turn14search24  
You can scan for configuration properties using `@ConfigurationPropertiesScan`. citeturn14search1

Example:

```java
package com.acme.shop.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.constraints.NotBlank;

@Validated
@ConfigurationProperties(prefix = "shop")
public record ShopProperties(
    @NotBlank String region
) {}
```

And in your application class:

```java
@SpringBootApplication
@ConfigurationPropertiesScan // scans for @ConfigurationProperties classes citeturn14search1
public class ShopApplication { ... }
```

**Outbound integration points**

Treat integrations as adapters:

- Put outbound clients in `feature/integration` (or `adapter/out/*`)
- Hide vendor models behind your own request/response types
- Provide focused tests and/or contract tests

Spring Boot’s REST-client docs recommend injecting the auto-configured `RestClient.Builder` and note that `RestClient.Builder` instances are stateful (changes affect subsequently created clients). citeturn14search3

Example outbound client:

```java
package com.acme.shop.payments.integration;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
class PaymentGatewayClient {

  private final RestClient restClient;

  PaymentGatewayClient(RestClient.Builder builder) {
    this.restClient = builder.baseUrl("https://payments.example").build();
  }

  PaymentStatus charge(ChargeRequest request) {
    return restClient.post()
        .uri("/v1/charges")
        .body(request)
        .retrieve()
        .body(PaymentStatus.class);
  }
}
```

## Testing strategy, dependency/wiring rules, and quality gates

**Test strategy by layer**

A senior strategy aligns tests with layers:

- **Mappers**: unit test mapping behaviour (fast, pure)
- **Domain rules**: unit tests (no Spring)
- **Services**: unit tests (mock repositories/clients) + integration tests for transactional behaviour
- **Repositories**: integration tests with `@DataJpaTest`
- **Controllers**: `@WebMvcTest` slice tests (routing, validation, error mapping, security)
- **End-to-end flows**: `@SpringBootTest` + real infra (Testcontainers) for critical paths

Spring Boot provides `@SpringBootTest` and various slice annotations; the testing docs describe how Boot creates the ApplicationContext and supports targeted testing. citeturn0search7turn7search0

**Avoid breaking slice tests**

Boot warns: slice tests rely on exclude filters from `@SpringBootApplication`; adding explicit `@ComponentScan` can disable those filters and you may need to reintroduce them. citeturn7search0

**Example tests**

Controller slice test:

```java
@WebMvcTest(OrderController.class)
class OrderControllerTest {

  @Autowired MockMvc mvc;

  @MockitoBean OrderService orderService; // modern (Spring Framework) annotation citeturn10search2turn10search4

  @Test
  void create_validRequest_returns200() throws Exception {
    // use MockMvc + JSON assertions
  }
}
```

Repository integration test:

```java
@DataJpaTest
class OrderRepositoryTest {

  @Autowired OrderRepository repository;

  @Test
  void save_and_load() {
    // persist and verify query behaviour
  }
}
```

Outbound client test:

Spring Boot supports `@RestClientTest` for testing REST clients and auto-configures JSON support and `MockRestServiceServer`. citeturn7search0

```java
@RestClientTest(PaymentGatewayClient.class)
class PaymentGatewayClientTest {

  @Autowired PaymentGatewayClient client;
  @Autowired MockRestServiceServer server;

  @Test
  void charge_happyPath() { ... }
}
```

**Mocking and bean overriding notes**

Spring Boot historically provided `@MockBean` and describes how it can replace single bean definitions and auto-resets mocks after each test. citeturn7search19  
In Boot 3.4+, `@MockBean` is deprecated for removal in favour of Spring Framework’s `@MockitoBean`, and Boot release notes call out differences in behaviour. citeturn10search4turn10search15turn10search2  
Spring Framework documents bean overriding infrastructure and the `@MockitoBean` annotation. citeturn10search23turn10search2

**Dependency and bean wiring rules**

Senior wiring conventions:

- Prefer constructor injection; if a bean has one constructor, `@Autowired` is not required. citeturn4search0  
- Keep constructors small (large constructor arg lists indicate missing facades or oversized responsibilities).
- Avoid circular dependencies; Boot discourages them and many setups prohibit them by default. citeturn9search0turn9search14  
- Don’t “fix” startup by globally enabling lazy beans; Spring notes eager singleton creation is generally desirable because it fails fast on misconfiguration. citeturn9search24  
- Prefer to customise auto-configuration by providing your own beans; Boot documents that auto-configuration “backs off” when you define your own bean (e.g., providing your own `DataSource`). citeturn3search26  

## Operational concerns, CI/CD, performance trade-offs, and refactoring playbooks

**Production readiness baseline**

A senior Spring Boot template usually includes:

- **Actuator endpoints** to monitor and manage the app; endpoint exposure and access control must be deliberate, and Boot warns to secure endpoints if exposed publicly. citeturn13search2turn9search13  
- **Application availability (liveness/readiness)**: Boot supports these states and exposes them as health groups when actuator is used. citeturn13search10turn13search3turn13search16  
- **Graceful shutdown** for embedded servers is enabled by default in modern Boot, happening during ApplicationContext shutdown. citeturn7search3  
- **Structured logging** can be enabled via `logging.structured.format.console` or `.file`. citeturn10search7  
- **Container image builds**: the Boot Maven plugin can build OCI images with buildpacks; documentation notes images build and run as non-root users for security. citeturn1search12turn1search0  
- **Efficient container images**: Boot supports adding a layer index file (`layers.idx`) to split jars into layers to improve Docker/OCI caching. citeturn3search3turn3search19  
- **Build metadata**: the Maven plugin can generate `META-INF/build-info.properties` which actuator can display. citeturn13search0  
- **SBOM endpoint**: Boot exposes an actuator SBOM endpoint. citeturn13search1  

**Baseline configuration snippets**

`application.yml` example:

```yaml
spring:
  application:
    name: shop-service

server:
  shutdown: graceful

logging:
  level:
    root: INFO
  structured:
    format:
      console: ecs  # enable only where desired citeturn10search7

management:
  endpoints:
    web:
      exposure:
        include: "health,info,metrics,prometheus,sbom"
  endpoint:
    health:
      probes:
        enabled: true
  health:
    livenessState:
      enabled: true
    readinessState:
      enabled: true
```

**Performance, scalability, maintainability: architecture-linked points**

- **Component scanning discipline** improves startup predictability; Boot recommends the main class in a root package. citeturn0search0turn4search1  
- **Security pipeline awareness** prevents expensive or incorrect customisations; Spring Security documents filter architecture and its session management changes in Security 6. citeturn6search0turn6search3  
- **Mapping approach matters** at scale: MapStruct-generated implementations use plain method calls without reflection. citeturn3search12  
- **Transaction boundaries** affect contention and correctness; proxy semantics must be understood (self-invocation pitfall). citeturn8search1  

**Common anti-patterns and trade-offs**

- **Entity leakage**: returning JPA entities from controllers → fragile APIs, lazy-loading issues, accidental N+1 queries.
- **Fat controllers** (business logic in controllers) → untestable workflows; hard to reuse.
- **Repository-as-service**: controller calls repository directly → bypasses transactions and authorisation logic.
- **Mappers doing business logic**: mappers call repositories/services → hidden IO and brittle mapping.
- **Security scattered across layers**: ad hoc checks instead of central config + method security. citeturn2search3turn6search23  
- **Breaking test slices** by adding broad `@ComponentScan` → Boot warns slice filters can be disabled. citeturn7search0  

**Refactoring playbooks**

**Layered → feature packages**

1. Create `shared/` for cross-cutting: `shared/error`, `shared/security`, `shared/config`.
2. Create one feature module/package (e.g., `orders/`).
3. Move controller + DTO + mapper to `orders/api`.
4. Move service to `orders/application` (keep transactions here).
5. Move entity/repository to `orders/domain` + `orders/persistence`.
6. Add architecture tests (e.g., controller cannot import persistence) to prevent drift.
7. Repeat feature-by-feature; avoid “big bang” rewrites.

**Packages → build modules (modular monolith)**

- Start by reducing cross-feature coupling inside one codebase.
- Extract each feature package into a library module without changing runtime behaviour.
- Keep the boot app minimal (composition root).
- Adopt Spring Modulith when you want boundary verification/documentation based on package structure. citeturn2search14turn2search2

**Security migration**

- If `WebSecurityConfigurerAdapter` exists, migrate to `SecurityFilterChain` (adapter is deprecated). citeturn5search20turn6search23  
- Split multiple filter chains by request matchers if you serve both UI and API within one app; ensure chains do not overlap.

**Mermaid diagrams**

Feature packages with layered internals:

```mermaid
flowchart TB
  subgraph Delivery[Delivery / Adapters]
    C[Controller\n@RestController]
    D[Request/Response DTOs]
  end

  subgraph App[Application Layer]
    S[Service / Use-cases\n@Service + @Transactional]
    M[Mapper\n(MapStruct)]
  end

  subgraph Domain[Domain]
    O[Aggregates / Entities]
    V[Value Objects]
  end

  subgraph Infra[Infrastructure / Adapters]
    R[Repository\nSpring Data]
    X[External Clients\nRestClient/WebClient]
    Q[Messaging / Jobs]
  end

  C --> D --> S --> M --> O
  S --> R --> O
  S --> X
  S --> Q
```

Request flow including Spring Security + exception mapping:

```mermaid
sequenceDiagram
  participant Client
  participant Filter as springSecurityFilterChain
  participant Controller
  participant Service
  participant Repo
  participant Advice as @RestControllerAdvice

  Client->>Filter: HTTP request
  Filter->>Filter: authenticate + authorise
  alt unauthenticated / forbidden
    Filter-->>Client: 401/403 via EntryPoint/AccessDeniedHandler
  else authorised
    Filter->>Controller: dispatch
    Controller->>Service: call use-case
    Service->>Repo: load/store
    Repo-->>Service: result
    Service-->>Controller: DTO
    Controller-->>Client: HTTP response
  end
  opt exception thrown
    Controller-->>Advice: exception
    Advice-->>Client: mapped error response
  end
```

**Notable reference implementations to study**

- **Spring Petclinic**: shows feature-oriented packages (`owner`, `vet`, `system`) and operational practices (build image via Boot plugin). citeturn12view0turn11view0  
- **Spring Security reference**: architecture + Java configuration fundamentals; points to sample apps. citeturn6search0turn6search23  
- **Spring Modulith**: official toolkit + examples for modular applications. citeturn2search2turn2search26  

**References and further reading**

URLs are provided in a code block so this remains a single Markdown file and stays tool-friendly:

```text
Spring Boot - Structuring Your Code
https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html

Spring Boot - Testing Spring Boot Applications
https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html

Spring Boot - Externalised Configuration
https://docs.spring.io/spring-boot/reference/features/external-config.html

Spring Boot - Type-safe Configuration Properties
https://rwinch.github.io/spring-boot/features/external-config/typesafe-configuration-properties.html

Spring Boot - @ConfigurationProperties API
https://docs.spring.io/spring-boot/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html

Spring Boot - @ConfigurationPropertiesScan API
https://docs.spring.io/spring-boot/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesScan.html

Spring Boot - RestClient (calling REST services)
https://docs.spring.io/spring-boot/reference/io/rest-client.html

Spring Boot - Efficient Container Images / layer index
https://docs.spring.io/spring-boot/reference/packaging/container-images/efficient-images.html
https://docs.spring.io/spring-boot/specification/executable-jar/nested-jars.html

Spring Boot Maven Plugin - build-image (buildpacks)
https://docs.spring.io/spring-boot/maven-plugin/build-image.html

Spring Boot - Cloud Native Buildpacks
https://docs.spring.io/spring-boot/reference/packaging/container-images/cloud-native-buildpacks.html

Spring Boot - Graceful Shutdown
https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html

Spring Boot - Logging (including structured logging properties)
https://docs.spring.io/spring-boot/reference/features/logging.html

Spring Boot Maven Plugin - build-info (Actuator build metadata)
https://docs.spring.io/spring-boot/maven-plugin/build-info.html

Spring Boot Actuator - SBOM endpoint
https://docs.spring.io/spring-boot/api/rest/actuator/sbom.html

Spring Framework - Using @Autowired
https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html

Spring Framework - Controller Advice
https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-advice.html

Spring Framework - Error Responses / ProblemDetail
https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html

Spring Framework - Java Bean Validation
https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html

Spring Framework - Using @Transactional
https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html

Spring Security - Architecture (Servlet)
https://docs.spring.io/spring-security/reference/servlet/architecture.html

Spring Security - Java Configuration / SecurityFilterChain
https://docs.spring.io/spring-security/reference/servlet/configuration/java.html

Spring Security - CSRF
https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html

Spring Security - DaoAuthenticationProvider
https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/dao-authentication-provider.html

Spring Security - UserDetailsService
https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/user-details-service.html

Spring Security - Method Security
https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html

Spring Modulith - Reference documentation
https://docs.spring.io/spring-modulith/reference/index.html

MapStruct - Reference Guide
https://mapstruct.org/documentation/stable/reference/html/

ModelMapper - User Manual
https://modelmapper.org/user-manual/

Spring Petclinic (project + package layout)
https://github.com/spring-projects/spring-petclinic
```