# Java Spring Boot Mappers: Senior-Level Design & Implementation Guide

> **Audience:** Senior / Staff Engineers working on Spring Boot services  
> **Scope:** Architecture, MapStruct, null-safety, JPA boundaries, testing, versioning, observability, and performance  
> **Last reviewed:** 2026

---

## Table of Contents

1. [What Mappers Are Really For](#1-what-mappers-are-really-for)
2. [Correct Architectural Boundaries](#2-correct-architectural-boundaries)
3. [Choosing a Mapping Strategy](#3-choosing-a-mapping-strategy)
4. [Package Layout & Architecture Patterns](#4-package-layout--architecture-patterns)
5. [MapStruct: Senior-Level Configuration](#5-mapstruct-senior-level-configuration)
6. [Null Safety & Partial Update Semantics](#6-null-safety--partial-update-semantics)
7. [JPA, Transactions & Lazy Loading](#7-jpa-transactions--lazy-loading)
8. [Complex Mapping Cases](#8-complex-mapping-cases)
9. [Manual Mappers & Migration Strategy](#9-manual-mappers--migration-strategy)
10. [Testing Strategies](#10-testing-strategies)
11. [Error Handling & Observability](#11-error-handling--observability)
12. [DTO Versioning & API Compatibility](#12-dto-versioning--api-compatibility)
13. [Benchmarking & Performance](#13-benchmarking--performance)
14. [Anti-Patterns to Avoid](#14-anti-patterns-to-avoid)
15. [Senior Engineer Checklist](#15-senior-engineer-checklist)

---

## 1. What Mappers Are Really For

Mappers are **architectural boundary enforcers**, not field-copying utilities. Their purpose is to:

- Translate between models that exist for different reasons (API DTO ↔ Domain Object ↔ Persistence Entity)
- Apply structural and representation transformations: flattening/nesting, renaming, value-object wrapping/unwrapping, ID translation (`UUID` ↔ `String`), enum mapping, and date/time representation mapping (`Instant` ↔ RFC3339 string)
- Enforce explicit null semantics and partial update contracts (PATCH vs PUT)
- Control **what data crosses layers** and **in what shape**

### What Mappers Should NOT Do

| ❌ Bad Practice | ✅ Correct Approach |
|---|---|
| Perform DB lookups inside "pure mapping" logic | Use a separate enrichment step or explicit `@Context` contract |
| Trigger unbounded lazy-loading | Shape fetch plans before mapping, or use DTO projections |
| Contain business logic or invariant enforcement | Delegate to domain services |
| Rely on Open Session in View pattern | Map inside `@Transactional` scope |

---

## 2. Correct Architectural Boundaries

A robust Spring Boot system has three distinct model families:

| Model Family | Purpose | Stability |
|---|---|---|
| **API DTOs** | Client-facing contract; must be versioned | High — changes are breaking |
| **Domain Models** | Business concepts and invariants; persistence-agnostic | Medium |
| **Persistence Entities** | ORM behaviour, relationships, storage concerns | Medium — driven by DB schema |

### Layered Mapping Flow

```
HTTP Request DTO
      │
      ▼ [Mapper — Web Layer]
Command / Input Model
      │
      ▼
Domain Service
      │
      ▼ [@Transactional]
Repository
      │
      ▼
JPA Entity / Persistence Model
      │
      ▼ [Mapper — within transaction or shaped query]
Domain Model
      │
      ▼ [Mapper]
Response DTO
      │
      ▼
HTTP Response
```

### Layer-by-Layer Mapping Responsibilities

**Controller / Web Layer**
- Map request DTO → command/input model
- Map domain output → response DTO
- Keep web contract completely isolated from domain internals

**Service Layer**
- Define transaction scope
- Perform orchestration
- Ensure any mapping touching lazy-loaded fields occurs **within** an appropriate transaction or after shaping queries (fetch joins / entity graphs / DTO projections)

**Persistence Layer**
- Avoid leaking JPA entities beyond this layer
- For read models, prefer repository-level projections to bypass entity graphs entirely

---

## 3. Choosing a Mapping Strategy

### Comparison of Common Approaches

| Approach | Mapping Time | Type Safety | Performance | Best Fit |
|---|---|---|---|---|
| **MapStruct** | Compile-time code generation | High — fails fast on many mapping errors | Very fast (plain method calls) | Large codebases, long-lived services, strict correctness needs |
| **ModelMapper** | Runtime | Medium (depends on matching strategy) | Slower for complex graphs | Prototypes, small systems with simple DTOs |
| **Manual Mapping** | Runtime (handwritten) | High if well-tested | Fast, minimal dependencies | Small bounded contexts, highly custom transformations |
| **Spring `Converter`** | Runtime | High for single-type conversions | Depends on complexity | Request parameter binding, `String` ↔ value object conversions |

### Decision Guide by Use Case

| Use Case | Recommended Approach | Rationale |
|---|---|---|
| Long-lived service with many endpoints | **MapStruct (default)** | Compile-time, type-safe, supports strict unmapped handling |
| PATCH / partial update semantics | **MapStruct update methods + explicit null strategy** | `NullValuePropertyMappingStrategy` makes "ignore nulls" explicit |
| Highly dynamic or unknown-shape models | **Manual mapping or explicit adapters** | Avoid hidden runtime matching |
| Quick prototype or internal tool | **ModelMapper** | Minimal setup, convention-based |
| Simple type conversions in request binding | **Spring `Converter`** | Designed for thread-safe, shareable type conversion |

> **Performance note:** Credible JMH benchmark suites (Baeldung, updated Feb 2026) consistently show MapStruct among top performers due to its compile-time, plain-method-call approach. ModelMapper is substantially slower on real-life nested models.

---

## 4. Package Layout & Architecture Patterns

### Recommended Feature-Oriented Package Structure

```
com.acme.orders
├── api
│   ├── v1
│   │   ├── dto/
│   │   └── mapper/          ← OrderV1ApiMapper
│   └── v2
│       ├── dto/
│       └── mapper/          ← OrderV2ApiMapper
├── domain
│   ├── model/
│   └── service/
├── persistence
│   ├── entity/
│   └── repository/
└── mapping
    ├── config/              ← MapStruct shared config, qualifiers
    └── common/              ← IdMapper, DateTimeMapper, MoneyMapper
```

> **Why feature-oriented?** It makes API versioning explicit without contaminating domain or persistence packages, and clearly separates contractual (API) mappings from internal ones.

### Composition Strategy: Treat Mapping as a First-Class Service

For non-trivial domains, decompose mappers into layers:

- **Primitive Mappers** — `MoneyMapper`, `DateTimeMapper`, `IdMapper`, `EnumMapper`
- **Aggregate Mappers** — `OrderMapper` composes primitive mappers via `uses = ...` or constructor injection
- **Mapping Façades** — `V1OrderApiMapper`, `V2OrderApiMapper` that depend on a stable domain mapping layer

### Decorator Pattern (MapStruct)

Use `@DecoratedWith` when most mapping is generated but one or two methods need extra behaviour (e.g., hyperlink building, enrichment, audit stamping):

```java
@Mapper(config = GlobalMapperConfig.class)
@DecoratedWith(OrderMapperDecorator.class)
public interface OrderMapper {
    OrderDto toDto(Order domain);
}

public abstract class OrderMapperDecorator implements OrderMapper {
    @Autowired
    @Delegate
    private OrderMapper delegate;

    @Override
    public OrderDto toDto(Order domain) {
        OrderDto dto = delegate.toDto(domain);
        dto.setSelfLink(buildLink(domain.id()));  // custom enrichment
        return dto;
    }
}
```

> The decorator must be an abstract class that implements/extends the mapper type. Use this sparingly — overuse defeats the purpose of code generation.

---

## 5. MapStruct: Senior-Level Configuration

### Shared Global Config

Define a `@MapperConfig` to share common settings across all mappers. Mapper-level settings take precedence over config-level settings.

```java
import org.mapstruct.InjectionStrategy;
import org.mapstruct.MapperConfig;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.MappingConstants;

@MapperConfig(
    componentModel = MappingConstants.ComponentModel.SPRING,
    injectionStrategy = InjectionStrategy.CONSTRUCTOR,   // Prefer for testability
    unmappedTargetPolicy = ReportingPolicy.ERROR          // Fail fast on DTO drift
)
public interface GlobalMapperConfig {}
```

**Why `InjectionStrategy.CONSTRUCTOR`?**
- Generated mappers use constructor-based DI — easier to test without a Spring context
- Makes dependencies explicit and avoids hidden field injection

**Why `ReportingPolicy.ERROR`?**
- Prevents silent field drift when DTOs evolve
- Compilation fails immediately if a new DTO field is unmapped

### Mapper with Composition and Strict Enum Handling

```java
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
    config = GlobalMapperConfig.class,
    uses = { IdMapper.class, DateTimeMapper.class },
    unexpectedValueMappingException = UnknownEnumValueException.class  // Fail on unknown enums
)
public interface OrderMapper {

    @Mapping(target = "id", source = "id")          // IdMapper used implicitly via uses
    @Mapping(target = "createdAt", source = "createdAt")  // DateTimeMapper used implicitly
    OrderDto toDto(Order domain);

    Order toDomain(CreateOrderRequestDto dto);
}
```

### Injection Strategy in Practice

```java
// Generated code (constructor injection) — easier to unit test
public class OrderMapperImpl implements OrderMapper {

    private final IdMapper idMapper;
    private final DateTimeMapper dateTimeMapper;

    @Autowired
    public OrderMapperImpl(IdMapper idMapper, DateTimeMapper dateTimeMapper) {
        this.idMapper = idMapper;
        this.dateTimeMapper = dateTimeMapper;
    }
    // ...
}
```

---

## 6. Null Safety & Partial Update Semantics

Null behaviour is one of the most expensive sources of latent bugs in mapper layers. **Treat it as an explicit contract, not a default.**

### Semantics by HTTP Method

| HTTP Method | Null in Request | Expected Behaviour | MapStruct Approach |
|---|---|---|---|
| `POST` / `PUT` | Null means "set to null" or "use default" | Replacement semantics | Standard mapping method |
| `PATCH` | Null means "field not provided; leave unchanged" | Ignore-null semantics | `@MappingTarget` + `NullValuePropertyMappingStrategy.IGNORE` |

### PATCH-Style Update Mapper

```java
import org.mapstruct.*;

@Mapper(config = GlobalMapperConfig.class)
public interface CustomerMapper {

    // PUT — replacement semantics: null from DTO overwrites entity field
    void replace(CustomerPutDto dto, @MappingTarget CustomerEntity entity);

    // PATCH — ignore nulls: only provided (non-null) fields update the entity
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void patch(CustomerPatchDto dto, @MappingTarget CustomerEntity entity);
}
```

> **Important:** `NullValuePropertyMappingStrategy` only applies to **update methods** (those using `@MappingTarget`). It has no effect on create/factory methods.

### Senior-Level Guidance

- Document semantics explicitly per endpoint — PUT vs PATCH implies different mapper methods
- For PATCH, consider a **tri-state representation** (absent / null / value present). JSON Merge Patch (`application/merge-patch+json`) or explicit `Optional<T>` fields make intent clearer than relying solely on null
- Immutable DTOs (Java records) are preferred for API contracts; map into them by constructor mapping or builders

---

## 7. JPA, Transactions & Lazy Loading

### The Failure Mode

Accessing a lazily-loaded association after the persistence context is closed throws:

```
org.hibernate.LazyInitializationException: 
  could not initialize proxy [com.acme.Order#1] - no Session
```

Hibernate implements laziness using proxies (Byte Buddy subclasses since Hibernate 5.3). These require the session to be open when accessed.

### Three Senior-Approved Strategies

#### Strategy A — Map Inside Transaction with Shaped Fetch Plan ✅ Preferred

Ensure mapping occurs where the session is available. Spring's `@Transactional` keeps the session open for the duration of the method.

```java
@Service
public class OrderService {

    @Transactional(readOnly = true)
    public OrderDto getOrder(UUID orderId) {
        // Fetch with explicit join to avoid N+1
        Order order = orderRepository.findByIdWithItems(orderId)
            .orElseThrow(() -> new OrderNotFoundException(orderId));

        return orderMapper.toDto(order);  // session still open here ✅
    }
}
```

```java
// Repository — shaped fetch plan
@Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id")
Optional<Order> findByIdWithItems(@Param("id") UUID id);
```

#### Strategy B — Repository-Level DTO Projections ✅ Preferred for Read Endpoints

Bypass entity graphs entirely for read operations. Spring Data JPA projections fetch only the data you need.

```java
// Interface projection — Spring Data generates the query
public interface OrderSummary {
    UUID getId();
    String getCustomerName();
    BigDecimal getTotalAmount();
}

// Repository
List<OrderSummary> findAllByStatus(OrderStatus status);
```

> **Caveat:** "Open projections" using SpEL (`@Value` expressions) reduce Spring Data's query optimisation opportunities. Prefer closed projections (interface with only getters) where possible.

#### Strategy C — Explicit Initialisation / Unproxy ⚠️ Last Resort Only

```java
// Inside an open session
Hibernate.initialize(order.getItems());  // Forces load before session closes
```

This approach **obscures query behaviour** and is error-prone. Reserve it for exceptional cases, never as a default mapping strategy.

### Quick Reference

| Scenario | Recommended Approach |
|---|---|
| Complex read with multiple associations | Fetch join + map inside `@Transactional` |
| Read-only list/summary endpoints | DTO/interface projections at repository level |
| Write operations (create/update) | Map within service `@Transactional` method |
| LOB / large basic field (lazy basic) | Bytecode enhancement + explicit load policy |

---

## 8. Complex Mapping Cases

### 8.1 IDs and Value Objects

Centralise ID mapping to avoid scattered parsing rules:

```java
@Mapper(config = GlobalMapperConfig.class)
public interface IdMapper {

    @Named("uuidToString")
    default String toString(UUID id) {
        return id == null ? null : id.toString();
    }

    @Named("stringToUuid")
    default UUID toUuid(String value) {
        return value == null ? null : UUID.fromString(value);
    }
}
```

### 8.2 Enums and Forward Compatibility

New enum values are a classic breaking change hazard for APIs. Two strategies:

```java
// Strategy 1 — Strict: throw on unknown value
@Mapper(
    config = GlobalMapperConfig.class,
    unexpectedValueMappingException = UnknownEnumValueException.class
)
public interface OrderStatusMapper { ... }

// Strategy 2 — Tolerant: map unknown to UNKNOWN sentinel
@ValueMappings({
    @ValueMapping(source = MappingConstants.ANY_REMAINING, target = "UNKNOWN")
})
OrderStatusDto toDto(OrderStatus status);
```

> Per Zalando's REST compatibility guidelines: inputs can be extended freely; outputs require clients to tolerate new values. Design extensible enums carefully and document your strategy for API consumers.

### 8.3 Date/Time, Timezones, and Formatting

**Wire Format Standard:** Use RFC 3339 (subset of ISO 8601). Use uppercase `T` and `Z` for UTC `date-time`.

```
✅  2024-03-15T10:30:00Z
❌  2024-03-15 10:30:00         (missing T and Z)
❌  03/15/2024 10:30            (locale-specific, non-standard)
```

**Avoid system timezone defaults.** MapStruct's built-in conversions (e.g., `ZonedDateTime` from `java.util.Date`) may use the system default timezone. Be explicit:

```java
public final class DateTimeMapper {

    private final ZoneId zoneId;

    public DateTimeMapper(ZoneId zoneId) {
        this.zoneId = zoneId;  // inject via Spring config, e.g. ZoneOffset.UTC
    }

    public Instant toInstant(LocalDateTime ldt) {
        return ldt == null ? null : ldt.atZone(zoneId).toInstant();
    }

    public LocalDateTime toLocalDateTime(Instant instant) {
        return instant == null ? null : LocalDateTime.ofInstant(instant, zoneId);
    }

    // For API wire format
    public String toRfc3339(Instant instant) {
        return instant == null ? null : instant.toString();  // Instant.toString() is ISO-8601/RFC-3339 UTC
    }
}
```

**Senior guidance:**
- For domain events and persistence: use `Instant` (point in time), store UTC
- For user-facing local time: carry a `ZoneId` explicitly through the domain — never rely on the JVM default
- Inject a `Clock` or timezone policy via configuration for testability

### 8.4 Nested Objects and Collections

Use `uses = ...` for composition. MapStruct automatically generates collection mappings when element mappings exist:

```java
@Mapper(
    config = GlobalMapperConfig.class,
    uses = { OrderItemMapper.class, MoneyMapper.class }
)
public interface OrderMapper {
    OrderDto toDto(Order order);
    // MapStruct will auto-generate: List<OrderItemDto> → toDto(List<OrderItem> items)
}
```

### 8.5 Inheritance and Polymorphism

MapStruct supports `@SubclassMapping` for polymorphic type hierarchies. Treat polymorphic mapping as an **explicit design concern**, not best-effort:

```java
@Mapper(config = GlobalMapperConfig.class)
public interface PaymentMapper {

    @SubclassMapping(source = CreditCardPayment.class, target = CreditCardPaymentDto.class)
    @SubclassMapping(source = BankTransferPayment.class, target = BankTransferPaymentDto.class)
    PaymentDto toDto(Payment payment);
}
```

---

## 9. Manual Mappers & Migration Strategy

### When Manual Mapping Still Makes Sense

- Highly custom transformations with complex invariants
- Tri-state field handling (absent / null / value present)
- As a **golden reference** during a MapStruct migration
- Small bounded contexts where code generation overhead isn't justified

### Disciplined Manual Mapper Example

```java
public final class OrderManualMapper {

    public OrderDto toDto(Order domain) {
        if (domain == null) return null;

        return new OrderDto(
            domain.id().toString(),
            domain.customer().name(),
            domain.total().amount(),                    // value object unwrap
            domain.total().currency().getCurrencyCode(),
            domain.createdAt().toString()              // Instant.toString() = RFC-3339 UTC
        );
    }

    public Order toDomain(CreateOrderRequestDto dto) {
        if (dto == null) return null;

        var money = Money.of(dto.totalAmount(), dto.currencyCode());
        return Order.create(CustomerId.of(dto.customerId()), money);
    }
}
```

### Safe Migration Plan: Manual → MapStruct

Follow this sequence to migrate without losing correctness:

```
1. Stabilise test coverage first
   └── Create unit tests around manual mappers (golden outputs)

2. Introduce MapStruct config + a single mapper
   └── Keep manual mapper as reference for one sprint

3. Move simple field mappings first
   └── Then nested mappings → polymorphism → updates/PATCH semantics

4. Enable strict unmapped policies
   └── Set unmappedTargetPolicy = WARN, then promote to ERROR

5. Replace manual usage gradually behind a façade
   └── e.g., OrderMappingFacade delegates to new MapStruct mapper

6. Delete manual mapper only after:
   └── Tests match, production logs are clean, mapping errors are observable
```

---

## 10. Testing Strategies

### Unit Tests — Fast and Deterministic

Test mapper beans **without starting the full Spring context**. Constructor injection makes this straightforward:

```java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class CustomerMapperTest {

    // Instantiate directly — no Spring context needed
    private final CustomerMapper mapper = new CustomerMapperImpl(
        new IdMapperImpl()
    );

    @Test
    void patch_ignoresNullFields() {
        var entity = new CustomerEntity();
        entity.setEmail("existing@example.com");
        entity.setName("Alice");

        var patch = new CustomerPatchDto();
        patch.setEmail(null);   // not provided in PATCH request
        patch.setName("Bob");   // explicitly updated

        mapper.patch(patch, entity);

        assertEquals("existing@example.com", entity.getEmail(), "PATCH must not overwrite with null");
        assertEquals("Bob", entity.getName(), "PATCH must update provided fields");
    }

    @Test
    void toDto_returnsNullForNullInput() {
        assertNull(mapper.toDto(null));
    }

    @Test
    void toDto_mapsAllFields() {
        var customer = TestDataFactory.createCustomer();
        var dto = mapper.toDto(customer);

        assertNotNull(dto);
        assertEquals(customer.id().toString(), dto.getId());
        assertEquals(customer.email(), dto.getEmail());
    }
}
```

**What to cover in unit tests:**
- Null inputs and null fields
- Empty collections
- Unknown/new enum values
- PATCH vs PUT semantics
- Timezone conversions
- Value object wrapping/unwrapping

### Integration Tests — Transaction and ORM Shape

```java
@SpringBootTest
@Transactional
class OrderMappingIntegrationTest {

    @Autowired
    private OrderService orderService;

    @Test
    void mapping_doesNotTriggerLazyLoadingOutsideTransaction() {
        // Verify that our architecture doesn't accidentally rely on Open Session in View
        UUID orderId = createPersistedOrder();
        assertDoesNotThrow(() -> orderService.getOrderDto(orderId));
    }
}
```

### Contract Tests — API Compatibility

- Snapshot or OpenAPI schema-driven checks that verify API DTO changes remain backward compatible
- Treat Zalando-style compatibility rules as **testable constraints**
- Use tools like Spring Cloud Contract or Pact for consumer-driven contract testing

---

## 11. Error Handling & Observability

### Standardised Error Responses

Use Spring's `ProblemDetail` (RFC 9457) for all mapping-related errors:

```java
@RestControllerAdvice
public class MappingExceptionHandler {

    // Client contract violation (invalid input) → 400 Bad Request
    @ExceptionHandler(UnknownEnumValueException.class)
    public ProblemDetail handleUnknownEnum(UnknownEnumValueException ex, HttpServletRequest request) {
        var problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.BAD_REQUEST,
            "Unrecognised value for field: " + ex.getFieldName()
        );
        problem.setType(URI.create("https://api.acme.com/problems/invalid-enum-value"));
        return problem;
    }

    // Internal mapping failure → 500 Internal Server Error (no stack trace to client)
    @ExceptionHandler(MappingException.class)
    public ProblemDetail handleMappingFailure(MappingException ex) {
        log.error("Internal mapping failure", ex);
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An internal error occurred processing your request."
        );
    }
}
```

### Error Classification

| Error Type | HTTP Status | Log Level | Client Message |
|---|---|---|---|
| Invalid enum / ID format | `400 Bad Request` | WARN | Include field name and received value |
| Required field missing | `400 Bad Request` | WARN | Include field name |
| Internal mapping failure | `500 Internal Server Error` | ERROR | Generic message only — no stack trace |
| Mapping outside transaction | `500 Internal Server Error` | ERROR + alert | Generic message only |

### Logging and Correlation IDs

Spring Boot with Micrometer Tracing automatically includes `traceId` and `spanId` in MDC, which appear in log output.

```java
// In a mapping-adjacent service
log.warn("Mapping failed for order [orderId={}] [endpoint={}] [dtoVersion={}]",
    orderId, endpoint, dtoVersion);
// Spring Boot + Micrometer automatically appends traceId and spanId
// Output: ... orderId=abc123 endpoint=GET /orders dtoVersion=v2 traceId=64e8... spanId=2a1b...
```

**Logging rules:**
- Log mapping failures at WARN/ERROR with: input DTO version, endpoint, and trace/span IDs
- **Never log sensitive payload fields** — log IDs and safe metadata only
- Emit a structured log event when an unknown enum value is encountered (indicates client/API drift)

---

## 12. DTO Versioning & API Compatibility

### The Core Rule

> **MUST NOT break backward compatibility.** Prefer compatible extensions over versioning when possible. — Zalando REST Guidelines

### What Counts as a Breaking Change

| Change | Breaking? | Notes |
|---|---|---|
| Adding a new optional response field | ✅ Non-breaking | Clients must tolerate unknown fields |
| Removing a response field | ❌ Breaking | Clients may depend on it |
| Adding a new enum input value | ✅ Non-breaking | Server accepts new values |
| Adding a new enum output value | ⚠️ Potentially breaking | Old clients may not handle new values |
| Changing a field type (e.g., `int` → `String`) | ❌ Breaking | |
| Renaming a field | ❌ Breaking | |

### Mapper Design for Versioning

```java
// V1 mapper — frozen semantics, never changes
@Mapper(config = GlobalMapperConfig.class)
public interface OrderV1ApiMapper {
    OrderV1Dto toDto(Order domain);
    Order toDomain(CreateOrderV1RequestDto dto);
}

// V2 mapper — new semantics, new fields
@Mapper(config = GlobalMapperConfig.class)
public interface OrderV2ApiMapper {
    OrderV2Dto toDto(Order domain);
    Order toDomain(CreateOrderV2RequestDto dto);
}
```

**Rules:**
- Keep older DTO mappers stable — never modify V1 semantics for V2 changes
- Avoid `if (v1)` conditionals inside a single mapper — use separate mapper classes
- Use tolerant parsing for inputs when compatible (e.g., accept old enum ranges)
- Standardise date/time serialisation to RFC 3339/ISO 8601 across all versions

---

## 13. Benchmarking & Performance

### Use JMH — Not System.currentTimeMillis()

OpenJDK's Java Microbenchmark Harness (JMH) is the correct tool for measuring JVM mapping performance. It handles JIT warm-up, dead code elimination, and measurement variance correctly.

```java
import org.openjdk.jmh.annotations.*;
import java.util.concurrent.TimeUnit;

@BenchmarkMode({Mode.Throughput, Mode.AverageTime})
@OutputTimeUnit(TimeUnit.MICROSECONDS)
@State(Scope.Thread)
@Warmup(iterations = 5, time = 1)
@Measurement(iterations = 10, time = 1)
@Fork(2)
public class OrderMappingBenchmark {

    private OrderMapper mapStructMapper;
    private OrderManualMapper manualMapper;
    private Order source;

    @Setup(Level.Trial)
    public void setup() {
        mapStructMapper = new OrderMapperImpl(new IdMapperImpl(), new DateTimeMapper(ZoneOffset.UTC));
        manualMapper = new OrderManualMapper();
        source = TestDataFactory.createOrderWithItems(10);  // realistic graph
    }

    @Benchmark
    public OrderDto mapstruct_toDto() {
        return mapStructMapper.toDto(source);
    }

    @Benchmark
    public OrderDto manual_toDto() {
        return manualMapper.toDto(source);
    }
}
```

### Benchmark Hygiene

| Rule | Reason |
|---|---|
| Include JMH warm-up iterations | JIT compilation must stabilise before measuring |
| Benchmark realistic graphs | Results on simple DTOs vs. nested real-life models differ significantly |
| Measure throughput AND average time | Throughput shows peak; average time shows tail latency |
| Fork ≥ 2 | Eliminates JVM startup and class loading bias |
| Avoid measuring cold start | Unless you are explicitly benchmarking startup performance |

### Optimisation Tips

- **Reduce mapping work at the source:** fetch only what you need via DTO projections — avoid mapping large entity graphs by default
- **Prefer `uses` composition over expression strings** for large logic blocks in MapStruct; keep mapping logic testable
- **Treat timezone conversions explicitly:** MapStruct's built-in conversions may use system default timezone — inject an explicit timezone policy
- **Profile before optimising:** mapping is rarely the actual bottleneck; network and DB latency usually dominate

---

## 14. Anti-Patterns to Avoid

| Anti-Pattern | Why It's Harmful | Correct Approach |
|---|---|---|
| **Exposing JPA entities from controllers** | Hibernate proxies cause serialisation issues; uncontrolled N+1; couples API to DB schema | Always map to DTOs at the API boundary |
| **Mapping outside a transaction** | Causes `LazyInitializationException` on lazy associations | Map within `@Transactional` or use DTO projections |
| **Silent unmapped field policy** | DTOs drift silently as models evolve — bugs in production | Set `unmappedTargetPolicy = WARN` or `ERROR` |
| **Overusing Spring `ConversionService`** | Designed for thread-safe type conversion, not object graph mapping; overuse becomes global "magic" | Use MapStruct for object graph mapping |
| **ModelMapper with circular references** | Runtime matching on circular graphs causes stack overflow or incorrect mapping | Disable "prefer nested properties" or switch to MapStruct |
| **Relying on undocumented MapStruct behaviour** | Some patterns (e.g., certain `source = "."` usages) are unsupported and may break across versions | Use only documented MapStruct APIs; test after version upgrades |
| **`if (apiVersion)` in a single mapper** | Conflates multiple contracts; makes both versions fragile | Use separate mapper classes per API version |
| **Timezone-unaware date mapping** | System timezone changes cause silent data corruption | Always inject and use an explicit `ZoneId` or `ZoneOffset.UTC` |

---

## 15. Senior Engineer Checklist

Use this checklist during code reviews and architecture decisions:

### Architecture & Boundaries

- [ ] Controllers never expose JPA entities — all responses use DTOs
- [ ] Mapping at the API boundary (Controller ↔ Command, Domain ↔ ResponseDto) is clearly owned
- [ ] No direct API DTO ↔ Entity mapping except for the most trivial CRUD
- [ ] Package layout is feature-oriented, not a global `mapper/` dump

### MapStruct Configuration

- [ ] `GlobalMapperConfig` defines: `componentModel = SPRING`, `injectionStrategy = CONSTRUCTOR`, `unmappedTargetPolicy = ERROR`
- [ ] Shared primitive mappers (`IdMapper`, `DateTimeMapper`, `MoneyMapper`) are composed via `uses = ...`
- [ ] `@MapperConfig` is used to enforce consistency — mapper-level settings override only when needed

### Null & Partial Update Semantics

- [ ] PUT endpoints use replacement semantics (standard mapping)
- [ ] PATCH endpoints use `@MappingTarget` + `NullValuePropertyMappingStrategy.IGNORE`
- [ ] Null semantics are documented per endpoint, not implicit

### JPA & Transactions

- [ ] All mapping that touches lazy associations occurs inside `@Transactional`
- [ ] Read endpoints use DTO projections or shaped fetch plans — no accidental N+1
- [ ] No reliance on Open Session in View pattern

### Enum & Date/Time

- [ ] Enum mapping strategy is documented: strict exception OR tolerant `UNKNOWN` mapping
- [ ] All API date/time fields use RFC 3339 / ISO 8601 format
- [ ] No mapping code relies on the JVM system default timezone

### Testing

- [ ] Mapper unit tests cover: null inputs, empty collections, unknown enums, PATCH semantics, timezone conversions
- [ ] Integration tests validate mapping across service/repository boundaries
- [ ] Contract tests or OpenAPI schema checks exist for breaking-change detection

### Error Handling & Observability

- [ ] Contract violations (invalid input) → `4xx ProblemDetail` (RFC 9457)
- [ ] Internal mapping failures → `5xx ProblemDetail` with no stack trace leaked to client
- [ ] Mapping failures are logged with `traceId`, `spanId`, endpoint, and DTO version — never with sensitive payload data

### API Versioning

- [ ] Separate mapper classes exist per API version — no `if (version)` conditionals
- [ ] Older version mappers are frozen — changes go into new version mappers only
- [ ] DTO versioning follows semantic versioning and backward-compatibility rules

### Performance

- [ ] Benchmarks use JMH — no `System.currentTimeMillis()` micro-benchmarks
- [ ] Benchmarks include realistic nested graphs, not only trivial DTOs
- [ ] Mapping is not identified as the bottleneck before any optimisation is applied

---

## References

| Resource | URL |
|---|---|
| MapStruct — `@Mapper` API Docs | https://mapstruct.org/documentation/stable/api/org/mapstruct/Mapper.html |
| MapStruct — `@MapperConfig` API Docs | https://mapstruct.org/documentation/stable/api/org/mapstruct/MapperConfig.html |
| MapStruct — `NullValuePropertyMappingStrategy` | https://mapstruct.org/documentation/stable/api/org/mapstruct/NullValuePropertyMappingStrategy.html |
| MapStruct — `@DecoratedWith` | https://mapstruct.org/documentation/stable/api/org/mapstruct/DecoratedWith.html |
| MapStruct — `@Context` | https://mapstruct.org/documentation/stable/api/org/mapstruct/Context.html |
| MapStruct — Data Type Conversions | https://github.com/mapstruct/mapstruct/blob/main/documentation/src/main/asciidoc/chapter-5-data-type-conversions.asciidoc |
| MapStruct Examples Repository | https://github.com/mapstruct/mapstruct-examples |
| Spring `Converter` Interface | https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html |
| Spring Data JPA Projections | https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html |
| Spring `@Transactional` | https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html |
| Spring `ProblemDetail` (RFC 9457) | https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/http/ProblemDetail.html |
| Spring Boot Tracing (Micrometer) | https://docs.spring.io/spring-boot/reference/actuator/tracing.html |
| Hibernate Proxies — Thorben Janssen | https://thorben-janssen.com/hibernate-proxies/ |
| Hibernate `LazyInitializationException` — Baeldung | https://www.baeldung.com/hibernate-initialize-proxy-exception |
| Java Mapping Frameworks Performance — Baeldung | https://www.baeldung.com/java-performance-mapping-frameworks |
| JMH (Java Microbenchmark Harness) | https://github.com/openjdk/jmh |
| Zalando RESTful API Guidelines | https://opensource.zalando.com/restful-api-guidelines/ |
| Zalando Compatibility Rules | https://github.com/zalando/restful-api-guidelines/blob/main/chapters/compatibility.adoc |
| RFC 9457 — Problem Details for HTTP APIs | https://www.rfc-editor.org/rfc/rfc9457.html |
| Hibernate ORM User Guide | https://docs.hibernate.org/stable/orm/userguide/html_single/ |
