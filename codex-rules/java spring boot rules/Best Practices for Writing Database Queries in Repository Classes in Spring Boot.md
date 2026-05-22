<!-- Filename: spring-boot-repository-query-best-practices.md -->

# Best Practices for Writing Database Queries in Repository Classes in Spring Boot

## Executive summary

Spring Boot data access is most maintainable and scalable when repositories stay narrowly focused on **persistence concerns** (querying and persistence mechanics) and the application’s **service layer** owns **transaction boundaries**, orchestration, and business rules. This aligns with Spring Data JPA’s guidance that service/facade code typically defines the unit-of-work transaction, overriding repository defaults. citeturn26view0

Choosing the right repository approach is primarily a trade-off between **developer productivity**, **domain modelling needs**, **portability**, and **predictable performance**. Spring Data JPA is the “feature-rich” option (dirty checking, lazy loading, flexible mappings), while Spring Data JDBC intentionally makes different trade-offs to be simpler (no lazy loading, no session/dirty tracking). citeturn22view0turn23view0 For performance-critical or complex SQL cases, it’s normal (and recommended by Spring Data JPA) to use custom implementations that talk directly to `EntityManager` (JPQL/Criteria/native) or even `JdbcTemplate`. citeturn18view0turn15view0

High-impact performance habits in repository query writing are: preventing **N+1 queries** by controlling fetch plans (e.g., `@EntityGraph`), using the right **pagination strategy** (offset vs keyset/scrolling), using **batching** for bulk writes, sizing your **connection pool** deliberately (and being careful with `REQUIRES_NEW`), and validating query performance with database tooling such as `EXPLAIN ANALYZE` and statement statistics (`pg_stat_statements`). citeturn19view0turn26view1turn30search1turn30search2turn12search18

Security and correctness require strict **parameter binding** (prepared/parameterised queries), cautious handling of **dynamic sorting**, and clear transaction/rollback policy documentation. OWASP strongly recommends prepared statements/parameterized queries because they keep code and data separate and prevent attackers from changing query intent. citeturn33search0 Spring has issued security advisories for query/sort injection risks when unsafe user-controlled sorting is allowed in JPQL contexts. citeturn33search3

## Repository patterns and the Spring Data repository landscape

### What belongs in a repository vs service

A practical boundary that keeps code clean and testable:

Repository responsibilities (recommended)
- Encapsulate persistence operations and query definitions (derived queries, JPQL/native SQL, Criteria/Specifications/QueryDSL, JDBC queries).
- Apply persistence-specific hints/metadata (locks, query hints, entity graphs, comments).
- Return persistence-facing types (entities, projections, DTOs) in a way that does not leak persistence mechanics.

Service responsibilities (recommended)
- Define transaction boundaries for a “unit of work” across multiple repositories. Spring Data explicitly recommends declaring transaction boundaries when starting a unit of work and notes that outer transaction configuration determines what is used. citeturn26view0turn26view1
- Encapsulate business rules, authorisation decisions, and complex orchestration.
- Apply retries/fallbacks carefully (only where safe) and translate exceptions into domain errors.

### Choosing the base interface: CrudRepository vs PagingAndSortingRepository vs JpaRepository

Spring Data provides multiple base interfaces, and the differences matter for clarity and capabilities.

| Interface / approach | What you get | Best for | Key caveats |
|---|---|---|---|
| `CrudRepository<T,ID>` | Basic CRUD methods (`save`, `findById`, `delete`, etc.) | Minimalistic CRUD, domain-driven repositories | Read vs write transactional defaults exist for inherited CRUD methods. citeturn26view0 |
| `PagingAndSortingRepository<T,ID>` | CRUD + pagination & sorting | Server-side paging/sorting for entity queries | **Spring Data 3.0+ change:** `PagingAndSortingRepository` *no longer extends* `CrudRepository`; if you need both, extend both. citeturn0search12 |
| `JpaRepository<T,ID>` | Adds JPA-specific conveniences (flush, batch deletes, etc.) | Most Spring Data JPA projects | Still requires thoughtful fetching and transaction boundaries. citeturn26view0 |
| Custom repository fragment/implementation | Full control of query execution (EntityManager/JdbcTemplate/third-party) | Complex queries, performance hot paths | Requires discipline to keep implementation cohesive; keep it testable. Spring Data explicitly recommends custom implementations when queries are too complicated. citeturn18view0turn14search0 |

### Repository relationships and composition (Mermaid)

```mermaid
flowchart TB
  A[Service layer<br/>Orchestrates use cases<br/>Defines transaction boundaries] --> B[Spring Data Repository Interface]
  B --> C1[Derived query methods<br/>findBy..., existsBy...]
  B --> C2[@Query JPQL/HQL/EQL]
  B --> C3[@Query native SQL / @NativeQuery]
  B --> C4[Repository fragment interface]
  C4 --> D[Custom implementation class<br/>EntityManager / Criteria / JDBC]
  D --> E[(Database)]
  C1 --> E
  C2 --> E
  C3 --> E
```

### Custom repositories done right: fragments, naming, and isolation

Spring Data’s recommended customisation model is: define a fragment interface and provide an implementation that Spring composes into the final repository proxy. citeturn14search0turn14search1

**Pros**
- You keep Spring Data’s repository ergonomics while isolating complex logic.
- You can unit-test the custom class by injecting `EntityManager`/`JdbcTemplate` and mocking dependencies.

**Cons**
- More moving parts (interface + impl + configuration). Naming conventions must match expectations. citeturn14search0turn14search1

**Example: custom repository fragment (JPA + Criteria API)**

```java
// Fragment interface: small, intention-revealing
public interface OrderRepositoryCustom {
    List<OrderSummaryDto> search(OrderSearchCriteria criteria, int limit);
}

// Main repository: composes Spring Data + custom fragment
public interface OrderRepository extends JpaRepository<Order, Long>, OrderRepositoryCustom {
    // derived query methods are fine for simple cases
    Page<Order> findByCustomerId(Long customerId, Pageable pageable);
}

// Implementation (by convention): OrderRepositoryImpl
@Repository
class OrderRepositoryImpl implements OrderRepositoryCustom {

    @PersistenceContext
    private EntityManager em;

    @Override
    public List<OrderSummaryDto> search(OrderSearchCriteria c, int limit) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<OrderSummaryDto> cq = cb.createQuery(OrderSummaryDto.class);

        Root<Order> order = cq.from(Order.class);
        Join<Order, Customer> customer = order.join("customer", JoinType.INNER);

        List<Predicate> predicates = new ArrayList<>();
        if (c.customerId() != null) {
            predicates.add(cb.equal(customer.get("id"), c.customerId()));
        }
        if (c.status() != null) {
            predicates.add(cb.equal(order.get("status"), c.status()));
        }

        cq.select(cb.construct(
                OrderSummaryDto.class,
                order.get("id"),
                customer.get("id"),
                order.get("totalAmount"),
                order.get("createdAt")
        ));
        cq.where(predicates.toArray(new Predicate[0]));
        cq.orderBy(cb.desc(order.get("createdAt")));

        return em.createQuery(cq)
                 .setMaxResults(limit)
                 .getResultList();
    }
}
```

**Performance considerations**
- Criteria/Specifications/QueryDSL are excellent when query structure is dynamic (conditional predicates), but always inspect generated SQL and indexes for real hot paths.
- Keep projection queries narrow (select only needed columns).

**Testing approach**
- Integration test `OrderRepository` with a real DB (Testcontainers). Keep a few representative data sets. Your goal is to validate correctness + query behaviour (pagination, sorting, fetching, locks).

**Recommended configuration snippet**
- Prefer range checks and consistent search predicates; ensure supporting indexes exist for columns used in `WHERE` and `ORDER BY`.

## Query methods and query-building techniques

Spring projects rarely “pick one query style”; the best practice is to adopt a **tiered approach**:
1) Derived query methods for simple lookups.
2) `@Query` (JPQL/HQL/EQL) for medium complexity and explicit control.
3) Specifications / Criteria API / QueryDSL for highly dynamic predicates.
4) Native SQL or JDBC for DB-specific features, complex reports, and predictable performance.

### Comparison table: query approaches

| Query approach | Explanation | Pros | Cons | Typical use |
|---|---|---|---|---|
| Derived query methods | Spring Data parses method names into queries | Very readable for simple predicates; less boilerplate | Method name explosion; awkward for complex joins | Simple filters and existence checks |
| `@Query` (JPQL/HQL/EQL) | Write query explicitly against entity model | Clear intent; portable; supports joins, projections | Still string-based; refactors can break strings | Most custom read queries |
| `@Query` native SQL / `@NativeQuery` | Write database SQL | Full DB power; easiest to tune with DB tools | Less portable; rewriting/pagination limitations; dialect variance | Performance hotspots, DB-specific features |
| JPA Criteria API | Programmatic query building | Type-aware, dynamic composition | Verbose; can become hard to read | Complex dynamic filters |
| Specifications (`JpaSpecificationExecutor`) | Encapsulated Criteria predicates | Composable, testable predicates; reusable filters | Still may produce complex SQL; needs discipline | Search screens, multi-filter APIs citeturn9search2 |
| QueryDSL | Type-safe DSL using generated Q-types | Type-safe, expressive; dynamic composition | Build-time Q-type generation; extra dependency | Large domains with dynamic queries citeturn9search3 |
| `JdbcTemplate` / `NamedParameterJdbcTemplate` / `JdbcClient` | Direct JDBC with Spring convenience | Maximum SQL clarity; predictable execution; easy to reason about joins | Manual mapping; no automatic dirty checking | Reporting, batch updates, complex SQL citeturn33search9turn20search11 |
| Spring Data JDBC | Repository abstraction on JDBC aligned with aggregates | Simpler mental model (no lazy loading/session); Spring Data repositories | Limits: no lazy loading/caching/dirty tracking; query derivation limitations | Aggregate-centric domains, simpler persistence citeturn22view0turn23view0 |

### Derived query methods

**Concise explanation**  
Derived query methods are generated from method-name conventions.

**Pros**
- Very readable for simple predicates.
- Usually the fastest path to a correct query.

**Cons**
- Names become unmanageable for complex conditions.
- Harder to reason about performance when queries become implicit.

**Example (pagination + derived query)**

```java
public interface UserRepository extends JpaRepository<User, Long> {

    Page<User> findByLastnameIgnoreCase(String lastname, Pageable pageable);

    boolean existsByEmailAddressIgnoreCase(String email);
}
```

**Performance considerations**
- Pagination is only as good as your index: common patterns are `WHERE lastname = ? ORDER BY id` or `created_at DESC`, and indexes should match that.
- For high-offset paging, prefer keyset scrolling (see below).

**Testing**
- Use `@DataJpaTest` for repository slices.
- Ensure test asserts include ordering and page metadata.

### `@Query` with JPQL/HQL/EQL, and when to write the query yourself

Spring Data recommends writing queries yourself if other mechanisms don’t fit; if it still doesn’t fit, implement a custom repository method where you can use `EntityManager`, Criteria API, `JdbcTemplate`, or other tools. citeturn18view0

**Example (`@Query` JPQL with named parameters + projection DTO)**

```java
public record UserListItem(Long id, String emailAddress) {}

public interface UserRepository extends JpaRepository<User, Long> {

    @Query("""
        select new com.acme.user.UserListItem(u.id, u.emailAddress)
        from User u
        where lower(u.lastname) = lower(:lastname)
        order by u.id asc
    """)
    List<UserListItem> listByLastname(@Param("lastname") String lastname);
}
```

**Performance considerations**
- Use projections when you don’t need the full entity graph (reduces IO and persistence-context cost).
- Prefer named parameters and keep query text stable to improve plan cache behaviour.

**Testing**
- Integration test with known dataset; assert result ordering and contents.

### Native queries: power with portability costs

Spring Data JPA explicitly notes that native queries can lose database platform independence. citeturn17view0 It also notes that SQL dialect variance makes query parsing/rewriting harder than for well-defined HQL/EQL dialects. citeturn31search2

**Pros**
- Full SQL features, vendor-specific functions, window functions, specialised indexes.
- Often easiest to tune with database tooling.

**Cons**
- Portability loss; sorting/pagination rewriting limitations.
- You may need explicit `countQuery` for paging; Spring Data notes complex query rewriting can require JSqlParser or an explicit `countQuery`. citeturn17view0turn31search2

**Example (native query with explicit count query)**

```java
public interface AuditEventRepository extends JpaRepository<AuditEvent, Long> {

    @Query(
      value = """
        select * from audit_event
        where occurred_at >= :from and occurred_at < :to
        order by occurred_at desc
      """,
      countQuery = """
        select count(*) from audit_event
        where occurred_at >= :from and occurred_at < :to
      """,
      nativeQuery = true
    )
    Page<AuditEvent> findInRange(@Param("from") Instant from,
                                 @Param("to") Instant to,
                                 Pageable pageable);
}
```

### Specifications and Criteria API (dynamic filters)

Spring Data JPA supports Specifications (`JpaSpecificationExecutor`) as a way to build predicates using the JPA Criteria API and combine them. citeturn9search2

**Example (Specification-based filtering)**

```java
public final class UserSpecs {
    private UserSpecs() {}

    public static Specification<User> hasActive(boolean active) {
        return (root, query, cb) -> cb.equal(root.get("active"), active);
    }

    public static Specification<User> lastnameContains(String part) {
        return (root, query, cb) ->
            cb.like(cb.lower(root.get("lastname")), "%" + part.toLowerCase() + "%");
    }
}

public interface UserRepository
        extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {}
```

**Performance considerations**
- Specifications can produce complex SQL; review generated SQL and ensure indexes match.
- If your spec adds joins, be intentional about fetch strategy (avoid N+1).

**Testing**
- Unit-test individual `Specification` predicates with small integration tests; focus on correctness, not internals.

### QueryDSL (type-safe dynamic queries)

Spring Data provides Querydsl integration extensions. citeturn9search3

**When it shines**
- Many optional filters, dynamic sorting, type safety as the domain evolves.

**Example (QueryDSL in a custom repository)**

```java
@Repository
class UserSearchRepository {

    private final JPAQueryFactory queryFactory;

    UserSearchRepository(EntityManager em) {
        this.queryFactory = new JPAQueryFactory(em);
    }

    public List<UserListItem> search(String lastnamePart, int limit) {
        QUser u = QUser.user;

        return queryFactory
            .select(Projections.constructor(UserListItem.class, u.id, u.emailAddress))
            .from(u)
            .where(lastnamePart == null ? null : u.lastname.containsIgnoreCase(lastnamePart))
            .orderBy(u.id.asc())
            .limit(limit)
            .fetch();
    }
}
```

**Security note**
- Don’t accept raw “order by” fragments from clients; validate/whitelist sort fields. Historic Spring advisories show sorting can be a JPQL injection vector if not controlled. citeturn33search3

### JdbcTemplate and NamedParameterJdbcTemplate

Spring’s JDBC core encourages a shared `DataSource` + injected `JdbcTemplate`/`NamedParameterJdbcTemplate`. citeturn20search0turn20search15 The framework also explicitly supports prepared statement creation via callbacks in `JdbcTemplate`. citeturn33search9

**Example (NamedParameterJdbcTemplate repository)**

```java
@Repository
public class UserJdbcRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public UserJdbcRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<UserListItem> listByLastname(String lastname, int limit) {
        String sql = """
            select id, email_address
            from users
            where lower(lastname) = lower(:lastname)
            order by id asc
            limit :limit
        """;
        Map<String, Object> params = Map.of("lastname", lastname, "limit", limit);

        return jdbc.query(sql, params, (rs, rowNum) ->
            new UserListItem(rs.getLong("id"), rs.getString("email_address"))
        );
    }
}
```

**Performance considerations**
- JDBC repositories are often the most predictable for complex joins and reporting.
- Consider fetch size/streaming for large result sets; ensure connections are closed.

**Testing**
- Integration tests are essential; use Testcontainers for the database you run in production.

### Spring Data JDBC: repository-level SQL without ORM complexity

Spring Data JDBC explicitly aims to be simpler than JPA by design: no lazy loading/caching, no dirty tracking/session—loading runs SQL and yields a fully loaded entity; saving saves immediately. citeturn22view0

Spring Data JDBC supports derived queries, `Page`/`Slice`, and `@Query`, but has important limitations: query derivation is limited (e.g., no joins), and string-based queries do **not** support pagination or accepting `Sort`/`PageRequest`/`Limit` parameters; you must express limiting in SQL yourself. citeturn23view0

**Example (Spring Data JDBC repository with `@Query`)**

```java
@Table("person")
public class Person {
    @Id Long id;
    String firstname;
    String lastname;
}

public interface PersonRepository extends PagingAndSortingRepository<Person, Long> {

    @Query("SELECT * FROM person WHERE lastname = :lastname")
    List<Person> findByLastname(@Param("lastname") String lastname);
}
```

## Performance and scalability in repository query design

### Connection pooling: HikariCP and sizing implications

Spring Boot’s SQL database docs describe automatic connection pool selection and configuration. Boot will use **HikariCP** if available, otherwise Tomcat pool, then DBCP2. citeturn5view0

**Practical guidance**
- Size the pool based on throughput and DB limits (and remember each thread may need a DB connection).
- Be very cautious with `PROPAGATION_REQUIRES_NEW`: Spring warns it can exhaust the pool and even deadlock if threads hold outer transactions and wait for “inner” connections; it advises not using it unless the pool is sized appropriately. citeturn26view1

**Recommended config snippet (Hikari)**  
(Names vary by Boot/Spring versions; use Boot’s datasource properties and keep settings explicit in production.)

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      max-lifetime: 1800000
      leak-detection-threshold: 20000
```

### Pagination: Page vs Slice vs scrolling (keyset)

Offset paging (`Pageable`) is common but can be expensive at high offsets. Spring Data JPA now includes a “scrolling” model with offset- and keyset-based scrolling; the docs explicitly note offset scrolling often requires materialising the full result before skipping, while keyset filtering aims to reduce work and leverage indexes (and requires stable sort and non-null sort properties). citeturn19view0

**Example: keyset scrolling (Spring Data JPA)**

```java
public interface UserRepository extends Repository<User, Long> {
    Window<User> findFirst20ByLastnameOrderByFirstname(
        String lastname,
        KeysetScrollPosition position
    );
}
```

**Performance considerations**
- Keyset scrolling performs best with an index matching your sort fields. citeturn19view0
- Add composite indexes that match query `WHERE` + `ORDER BY` patterns.

### N+1 problem and fetch strategies

JPA defaults are often surprising: `@ManyToOne` defaults to `EAGER` fetch. citeturn11search0 Conversely, `@OneToMany` defaults to `LAZY`. citeturn12search0 N+1 often appears when iterating over entities and accessing lazy associations outside a carefully planned fetch.

Spring Data JPA supports entity graphs (`@EntityGraph`) to control fetch plans; docs show named entity graphs and ad-hoc graphs via `attributePaths`. citeturn19view0

**Example: using `@EntityGraph` to prefetch**

```java
@Entity
@NamedEntityGraph(
  name = "Order.withItems",
  attributeNodes = @NamedAttributeNode("items")
)
class Order { /* ... */ }

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(value = "Order.withItems", type = EntityGraphType.LOAD)
    Optional<Order> findById(Long id);
}
```

**Performance considerations**
- Prefer `@EntityGraph` and explicit fetch strategies to “accidentally loading” relationships under Open Session in View (see below).
- Consider Hibernate batch fetching (`hibernate.default_batch_fetch_size`) for cases where join fetching explodes row counts.

### Batching: reducing round-trips on bulk writes

Hibernate supports JDBC batching via `hibernate.jdbc.batch_size`. citeturn12search18

**Example: batch insert pattern (service layer)**

```java
@Service
public class OrderImportService {

    private final OrderRepository repo;
    private final EntityManager em;

    public OrderImportService(OrderRepository repo, EntityManager em) {
        this.repo = repo;
        this.em = em;
    }

    @Transactional
    public void importOrders(List<Order> orders) {
        int batchSize = 50;
        for (int i = 0; i < orders.size(); i++) {
            repo.save(orders.get(i));
            if (i % batchSize == 0) {
                em.flush();
                em.clear();
            }
        }
    }
}
```

**Recommended config snippet (Hibernate batching)**

```yaml
spring:
  jpa:
    properties:
      hibernate.jdbc.batch_size: 50
      hibernate.order_inserts: true
      hibernate.order_updates: true
```

*(Confirm availability against your Hibernate version; batching itself is a core Hibernate feature and `hibernate.jdbc.batch_size` is documented.)* citeturn12search18

### Caching: Spring Cache vs Hibernate second-level + query cache

Spring provides a cache abstraction with annotations such as `@Cacheable`, `@CacheEvict`, `@CachePut`, etc. citeturn28search2turn28search3 This is a great fit for caching stable service-level results and avoiding repetitive DB calls.

Hibernate’s second-level cache and query cache are separate concerns:
- `hibernate.cache.use_query_cache` defaults to **false**. citeturn29view0
- Hibernate explicitly notes query caching introduces overhead due to invalidation tracking. citeturn29view0
- Hibernate recommends keeping the default “enable selective” caching: entities are not cached unless explicitly marked cacheable. citeturn29view0

**Example: service-level caching (recommended)**

```java
@Service
public class UserReadService {

    private final UserRepository userRepository;

    public UserReadService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Cacheable(cacheNames = "userById", key = "#id")
    public UserDto getUser(Long id) {
        return userRepository.findById(id)
            .map(UserDto::fromEntity)
            .orElseThrow(() -> new NotFoundException("User " + id));
    }
}
```

**Recommended Hibernate cache config snippet (use cautiously)**

```yaml
spring:
  jpa:
    properties:
      hibernate.cache.use_second_level_cache: true
      hibernate.cache.use_query_cache: false   # default; enable only with evidence
      hibernate.cache.region.factory_class: jcache
```

Configuration details and property semantics are covered in the Hibernate ORM user guide. citeturn29view0

### Indexing and schema design: make queries “index-shaped”

Index and schema design is database-specific, but repository query design should always consider index usage:
- Use DB tooling to verify: PostgreSQL `EXPLAIN ANALYZE` adds profiling overhead and can take longer than the query normally. citeturn30search1
- PostgreSQL `pg_stat_statements` tracks planning and execution statistics of all SQL statements and requires `shared_preload_libraries` configuration. citeturn30search2
- MySQL slow query log records statements longer than `long_query_time` and can be used to identify optimisation candidates. citeturn30search19

**Example: Postgres index aligned with query**

If your repository frequently executes:
```sql
select * from audit_event
where occurred_at >= ? and occurred_at < ?
order by occurred_at desc
limit ?
```

A useful index pattern is:
```sql
create index idx_audit_event_occurred_at_desc
on audit_event (occurred_at desc);
```

**Multicolumn indexes**
- PostgreSQL notes differences across index types (e.g., multicolumn GIN/BRIN can be used with any subset of columns, unlike some behaviours of B-tree/GiST). Use DB docs for your chosen index type. citeturn30search0

## Transactions, error handling, retries, and security

### Transaction boundaries: defaults and best practice

Spring Data JPA transactionality:
- CRUD methods inherited from `CrudRepository` get transactional defaults from `SimpleJpaRepository`: reads are `readOnly=true`, others use plain `@Transactional`. citeturn26view0
- Declared query methods do **not** get transactional configuration by default; annotate the repository interface or service methods accordingly. citeturn26view0  
- Spring Data recommends defining transaction boundaries at the start of a unit of work (typically service layer). citeturn26view0turn26view1

Rollback defaults:
- Spring defaults to rollback on unchecked (`RuntimeException`) and `Error`, not checked exceptions, unless configured with rollback rules. citeturn25view1

Propagation caveat:
- `REQUIRES_NEW` needs a new physical transaction (new DB connection) and may exhaust the connection pool if misused. citeturn26view1

### Read-only transactions: real meaning

Spring Data JPA notes `readOnly` is not a “hard safety check”; it’s a hint propagated to the JDBC driver and may enable provider optimisations. With Hibernate, it sets flush mode to `NEVER`, skipping dirty checks (can improve performance on large object graphs). citeturn26view0

### Locking and concurrency control

Spring Data JPA provides `@Lock` on query methods and even on redeclared CRUD methods to specify lock mode. citeturn27search0

**Example (`@Lock` on repository method)**

```java
public interface InventoryRepository extends JpaRepository<InventoryItem, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from InventoryItem i where i.sku = :sku")
    Optional<InventoryItem> lockBySku(@Param("sku") String sku);
}
```

Optimistic locking:
- Jakarta Persistence `@Version` defines a version field used to detect optimistic lock failures. citeturn27search6

### Error handling: rely on Spring’s exception translation

Spring provides consistent exception translation into the `DataAccessException` hierarchy. citeturn32search14 `PersistenceExceptionTranslationPostProcessor` applies exception translation automatically to beans marked with `@Repository`. citeturn32search15

**Best practice**
- Let repository methods throw `DataAccessException` (or JPA exceptions) and translate into domain-level errors at the service boundary.
- Do not swallow exceptions in repositories; it makes retry/rollback behaviour opaque.

### Retries: only for transient failures, and only where safe

Modern Spring:
- As of Spring Framework 7.0, Spring includes common resilience features including `@Retryable`. citeturn32search0

Spring Retry:
- Spring Retry’s `@Retryable` supports including/excluding exception types, retry limits, and backoff policies. citeturn32search8

Resilience4j:
- Resilience4j retry config includes max attempts and wait duration. citeturn32search1

**Practical rule**
- Retry **reads** or idempotent operations more freely; retry **writes** only if you can guarantee idempotency (e.g., with unique keys) and understand your DB’s transaction semantics.

**Example (Spring Retry / Spring Framework retry)**

```java
@Service
public class UserProvisioningService {

    @Retryable(
        include = {TransientDataAccessException.class},
        maxAttempts = 3,
        backoff = @Backoff(delay = 200, multiplier = 2.0)
    )
    @Transactional
    public void provisionUser(User user) {
        // do a small unit of work inside a transaction
    }
}
```

*(Exact annotation availability depends on Spring generation; Spring Framework 7 has built-in `@Retryable`, and Spring Retry provides similar capabilities.)* citeturn32search0turn32search8

### Security: SQL injection, JPQL injection, and unsafe sorting

OWASP recommends prepared statements / parameterised queries because they force SQL code first, then values later, ensuring the DB distinguishes code vs data and preventing injected commands from changing query intent. citeturn33search0

Spring JDBC’s model explicitly uses prepared statements through callbacks like `PreparedStatementCreator`. citeturn33search9

Spring Data JPA also encourages parameter binding and even provides helpers for sanitising wildcard parameters in `LIKE` expressions via `escape(String)` in SpEL, preventing attackers from injecting wildcards (`%`, `_`) to broaden selection. citeturn18view0

**Dynamic sorting is a known risk**  
Spring’s security advisory (CVE-2016-6652) describes how attacker-controlled `Sort` input with manually declared JPQL queries could be abused for JPQL injection in `ORDER BY`. citeturn33search3 Additionally, Spring Data allows “unsafe” ordering for cases when you *must* include DB functions; treat such options as privileged and never attach them to raw user input. citeturn17view0

**Mitigation pattern: whitelist sorting fields**
- Define an enum of allowed sort fields.
- Map client input to that enum; default to a safe sort.
- Never accept raw `ORDER BY` fragments.

## Testing strategies for repositories and queries

### Unit vs integration testing (what to test where)

Unit tests (fast)
- Test query-builder logic you own (Specifications/QueryDSL predicate composition) in isolation where possible.
- Mock repository dependencies in service tests.

Integration tests (essential for correctness/performance)
- Validate actual SQL execution against a real DB (especially for native SQL, pagination, locks, and transaction behaviour).
- Ensure migrations run and schema matches.

### `@DataJpaTest` repository slice tests

Spring Boot’s `@DataJpaTest` is a dedicated test slice that focuses on JPA components and is typically used for repository testing. citeturn13search4

**Example (`@DataJpaTest` with a real database)**
- Prefer Testcontainers for realistic behaviours (indexes, SQL dialect, locks).

### Testcontainers for database realism

Spring Boot’s Testcontainers integration includes service connection support such as `@ServiceConnection` in the Boot ecosystem documentation (modern Boot). citeturn14view0

**Example (conceptual)**

```java
@Testcontainers
@DataJpaTest
class UserRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres =
            new PostgreSQLContainer<>("postgres:16");

    @Autowired UserRepository userRepository;

    @Test
    void findsByLastname() {
        // setup data, execute query, assert
    }
}
```

### Migration testing

A robust pattern is:
- Migrations are applied at test startup (same as production pipeline).
- Tests depend on migrations, not on JPA auto-DDL, to prevent drift.

Flyway docs encourage a forward-only approach: versioned migrations have unique versions and are applied in version order; it’s best to create a new migration and roll forward changes. citeturn34search1 Flyway also tracks applied migrations via a schema history table. citeturn34search9

## Logging, observability, code organisation, and schema evolution

### Observability: know what queries run, where, and why

Actuator metrics:
- Spring Boot documents JDBC connection metrics with the `jdbc.connections.*` prefix (active, idle, max, min). citeturn1search7

Query attribution:
- Spring Data JPA supports adding comments to queries with `@Meta`, and Hibernate can include SQL comments when `hibernate.use_sql_comments=true`. citeturn19view0  
  This is extremely helpful when correlating slow DB queries to repository methods.

**Recommended config snippet**

```yaml
spring:
  jpa:
    properties:
      hibernate.use_sql_comments: true   # enables @Meta query comments in Hibernate
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
```

*(Hibernate comments property is shown in Spring Data JPA docs.)* citeturn19view0

Open Session in View (OSIV):
- Boot exposes `spring.jpa.open-in-view` and the default is `true`. citeturn8view0  
- OSIV binds an `EntityManager` to the thread for the entire web request to allow lazy loading during view rendering; this can hide N+1 problems and increase DB chatter late in request processing. citeturn6search1turn8view0

**Recommended practice**
- Consider disabling OSIV in APIs and make fetching explicit.

```yaml
spring:
  jpa:
    open-in-view: false
```

### Naming conventions and repository method hygiene

**Naming principles**
- Repository methods should read like queries, not like business workflows.
- Keep method names aligned with domain (`findActiveUsersByOrganisationId`) rather than technical DB details.

**Avoid “method name explosion”**
- When derived methods grow beyond readability, switch to `@Query` or a custom fragment (Spring Data calls this out as the next step). citeturn18view0

### Anti-patterns to avoid

1) Business logic in repositories  
Repositories become hard to test, hard to reuse, and transaction boundaries become unclear. Spring Data emphasises that the outer transaction (often service layer) determines actual behaviour across multiple repository calls. citeturn26view0turn26view1

2) Relying on OSIV to make lazy loading “just work”  
This often manifests as N+1 queries appearing in production.

3) Unbounded queries (no pagination/limit) for endpoints  
Use `Page`, `Slice`, or keyset scrolling. Spring Data JDBC explains page/slice semantics and costs (e.g., `Slice` uses `LIMIT+1`; `Page` may trigger a count query). citeturn23view0turn19view0

4) Native SQL everywhere “because it’s faster”  
Native SQL can be faster *when tuned*, but it reduces portability and can complicate sort/pagination rewriting; Spring Data notes SQL dialect variance makes generic rewriting harder. citeturn31search2turn17view0

5) Treating caching as a default silver bullet  
Hibernate query cache adds overhead and is disabled by default; use it only with evidence (high hit rate, stable queries, careful invalidation awareness). citeturn29view0

### Migration and versioning: Flyway vs Liquibase

Both are valid; pick one and standardise.

Flyway (strengths)
- Convention-driven; clear ordering: versioned migrations have a version and are applied in version order. citeturn34search1
- Tracks applied migrations in a schema history table. citeturn34search9
- Spring Boot integration: adding Flyway will let Spring Boot auto-wire it with the `DataSource` and invoke on startup; properties can be configured via `application.properties/yml`. citeturn34search12

Liquibase (strengths)
- Richer change modelling (XML/YAML/JSON), contexts/labels for controlling which changesets run, and filtering at runtime. Labels and contexts are first-class mechanisms to control execution. citeturn34search6turn34search17
- Spring Boot provides Liquibase auto-configuration controlled by `spring.liquibase.enabled` (default enabled). citeturn34search3

**Flyway naming best practice**
- Prefer forward-only migrations; create a new migration instead of editing old ones. citeturn34search1

**Liquibase best practice**
- Use labels/contexts to control environments rather than copying changelogs; labels filter execution. citeturn34search6turn34search17

### Query flow checklist for production readiness

Use this as a review rubric for repository query changes:

- Does every API-facing list query have a limit/pagination or scrolling strategy? citeturn23view0turn19view0  
- Is fetch strategy explicit for potential N+1 paths (entity graphs, join fetch, batch fetch)? citeturn19view0turn11search0turn12search0  
- Are parameters always bound (no concatenation), and are dynamic sort fields whitelisted? citeturn33search0turn33search3turn18view0  
- Do transactions start at the service boundary, with clear rollback rules documented? citeturn26view0turn25view1turn26view1  
- Are slow queries observable via DB tools (`EXPLAIN ANALYZE`, statement stats) and app metrics (connection pool metrics, query comments)? citeturn30search1turn30search2turn1search7turn19view0