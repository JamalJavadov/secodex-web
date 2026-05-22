# Professional Testing in Spring Boot

[Download the Markdown guide](sandbox:/mnt/data/spring-boot-testing-deep-guide.md)  
[Download the test pyramid diagram](sandbox:/mnt/data/test_pyramid.png)

_Last updated: 5 April 2026 (Asia/Baku). This is a senior-level, end‑to‑end guide to building a fast, trustworthy, maintainable test-suite for Java Spring Boot applications (repositories → services → mappers → controllers → external integrations)._  

Spring Boot’s testing support is intentionally “batteries included”: it provides test utilities and annotations (via `spring-boot-test` + `spring-boot-test-autoconfigure`), and most teams use `spring-boot-starter-test`, which pulls in those modules plus JUnit Jupiter, AssertJ, Hamcrest and other useful testing libraries. citeturn17view0

## What “good tests” mean in a Spring Boot codebase

A professional Spring Boot test-suite is not “lots of tests”. It is a system that gives quick feedback for everyday changes **and** high confidence for releases, while staying readable and cheap to maintain.

**The practical goal: confidence per unit time.**  
You want the smallest set of tests that reliably detects real regressions. A healthy suite tends to follow a “test pyramid”: many fast unit tests at the base, some integration/slice tests in the middle, and very few end‑to‑end tests at the top. Martin Fowler’s practical take emphasises that higher-level tests integrate slow parts (filesystems, databases, networks), are slower, and should therefore be fewer; unit tests should be many and fast. citeturn8search0

![Test pyramid diagram](test_pyramid.png)

**In Spring Boot, “test level” is mostly “how much Spring you load”.**  
Spring Boot makes it easy to either:
- test pure Java code with JUnit (no Spring),
- test a “slice” of the application context (web, JSON, data),
- or test the full application context and, optionally, a running server. citeturn5view0turn9view1

**Good tests are deterministic and intention-revealing.**  
A deterministic test should not fail because the network is slow today, because it ran at midnight, or because another test ran before it. A good test also explains *why* a behaviour matters (especially negative tests and security tests).

**A senior-level definition you can enforce in code review:**  
A test is “good” when it is (1) deterministic, (2) focused on behaviour, (3) readable, (4) fails for the right reason, and (5) easy to update when the *intended* behaviour changes.

**A habit that changes everything: separate “what” from “how”.**  
Your test names and assertions should describe observable behaviour (“returns 409 on duplicate email”), not incidental implementation (“calls repository twice”). Mockito interaction assertions are sometimes necessary, but behaviour assertions are usually more stable.

**A discipline that keeps suites maintainable: the AAA / GWT patterns.**  
Pick one style and enforce it:
- Arrange → Act → Assert (AAA)
- Given → When → Then (GWT/BDD)

Mockito explicitly provides a BDD alias (`BDDMockito.given`, `then`, etc.) to align with BDD style tests. citeturn2search6

## A practical testing architecture for Spring Boot

Think of tests as a portfolio. You mix multiple test levels and Spring testing mechanisms, choosing the minimum weight that gives the required confidence.

**The Spring Boot toolbox you should master**

| What you are testing | Typical Spring Boot approach | Why | Key notes |
|---|---|---|---|
| Pure business rules | Plain JUnit (no Spring) + mocks/fakes | Fastest feedback, no context startup | Prefer domain-focused assertions |
| Web controllers (request mapping, validation, error mapping) | `@WebMvcTest` (MVC slice) + MockMvc / MockMvcTester | Tests Spring MVC behaviour without running a server | Mock lower layers; verify HTTP contract |
| JSON serialisation/deserialisation | `@JsonTest` + `JacksonTester` | Focused, fast, catches format regressions | Boot initialises JSON testers by default citeturn13search2 |
| JPA repositories & persistence mappings | `@DataJpaTest` | Validates queries, mappings, constraints | Default: transactional + rollback + embedded DB unless overridden citeturn3search1 |
| Outbound HTTP clients (`RestTemplateBuilder` / `RestClient.Builder`) | `@RestClientTest` + `MockRestServiceServer` | Isolates client code; no external network calls | Boot auto‑configures `MockRestServiceServer` citeturn14search0turn14search1 |
| “Realistic integration” with DB/message broker | `@SpringBootTest` + Testcontainers | Uses real infrastructure in Docker | Boot documents Testcontainers integration citeturn9view0turn12view0 |
| End‑to‑end API flows | `@SpringBootTest(webEnvironment = RANDOM_PORT)` + HTTP client | Tests full stack through HTTP | Boot recommends random ports for running-server tests citeturn5view0turn6view3 |

The list of slice annotations is extensive (webmvc, webflux, json, many data modules, etc.) and is documented in the Spring Boot “Test Slices” appendix. citeturn9view1

**How `@SpringBootTest` really works**

Spring Boot provides `@SpringBootTest` as a Spring Boot–aware alternative to plain `@ContextConfiguration`: it creates the test `ApplicationContext` through `SpringApplication`, so external properties, logging and other Boot features are applied as in production. citeturn5view0

Boot lets you control whether a real server is started via `webEnvironment`:
- By default it does **not** start a server (mock web environment).
- With `RANDOM_PORT` it starts an embedded server on a random port.
- With `DEFINED_PORT` it starts on your configured port. citeturn5view0

**Transaction trap (very important):** even if your test method/class is `@Transactional` (so your test transaction rolls back), with `RANDOM_PORT` / `DEFINED_PORT` the client and server run in different threads/transactions. Server-side work does **not** automatically roll back at the end of the test method. citeturn5view0

**Test configuration discovery and context caching**

Boot’s test annotations usually do not require explicit configuration: they search upwards from the test package until they find your `@SpringBootApplication` / `@SpringBootConfiguration`. citeturn5view1

Spring’s test framework caches application contexts between tests; when tests share configuration, loading the context happens once rather than per test class, which is a major performance feature. citeturn5view1

When you truly need custom test-only beans, Boot recommends a nested `@TestConfiguration`. Unlike a nested `@Configuration` (which can replace the primary config), `@TestConfiguration` is used *in addition to* your application’s primary configuration. citeturn5view0

**Slice testing rules that keep you out of trouble**

- **Do not combine slices.** Boot does not support applying multiple `@…Test` slice annotations to the same test class. If you need multiple slices, Boot recommends picking one slice and adding extra `@AutoConfigure…` annotations manually. citeturn5view0
- **Be careful with custom component scanning.** Boot warns that using an explicit `@ComponentScan` on your `@SpringBootApplication` can disable exclude filters that slicing relies on; if you use slicing, you may need to define those filters again. citeturn5view1

**Mocking inside Spring tests in 2026**

Spring Boot’s documentation points to Spring Framework’s `@MockitoBean` and `@MockitoSpyBean` as the preferred way to override beans in the test `ApplicationContext` with Mockito mocks/spies. citeturn6view0turn15search3  
Spring Framework documents that `@MockitoBean` / `@MockitoSpyBean` override a bean with a Mockito mock/spy, and describes how they can be applied in tests. citeturn15search3turn15search13

Spring Boot 3.4 release notes explicitly deprecate `@MockBean` and `@SpyBean` in favour of `@MockitoBean` and `@MockitoSpyBean`. citeturn15search4turn15search9  
Spring Boot 4.0’s migration guide repeats this and notes you can temporarily suppress deprecation warnings while migrating. citeturn15search2  

_Practical rule:_  
- Boot ≤ 3.3: `@MockBean` / `@SpyBean` are common and available. citeturn4search0turn2search12  
- Boot ≥ 3.4 and Boot 4.x: prefer `@MockitoBean` / `@MockitoSpyBean` and plan a migration. citeturn15search4turn15search3  

## Designing scenarios so you don’t miss edge cases

Most test suites fail not because developers can’t write tests, but because they don’t systematically **discover** scenarios. To “remember all scenarios”, you need a repeatable method.

**Build a repeatable scenario inventory**

For each feature/API endpoint, keep a lightweight “scenario matrix” (a living checklist). The tests themselves are the executable source of truth, but the matrix ensures you systematically consider all major risk classes **before** bugs reach production.

A good matrix is small and consistent. Do not create hundreds of cases “just in case”. Instead, cover risk classes, then generate concrete cases with parameterised tests.

**A scenario matrix template you can reuse for every endpoint**

| Scenario category | Typical questions to answer | Examples to test |
|---|---|---|
| Happy path | Does the endpoint do the right thing with valid input? | `201 Created` with correct body; DB updated; audit event |
| Input validation | What invalid input must be rejected? | missing fields, wrong types, too long strings, invalid enums |
| Boundaries | What are the numeric/string boundaries? | min/max values, min/max lengths, empty vs blank vs null |
| State/model constraints | What states are impossible or invalid? | duplicate keys, invalid state transitions, version conflicts |
| Authorisation & access control | Who can access which resources? | wrong role → `403`, unauthenticated → `401` |
| Error mapping | How do failures map to HTTP responses? | not found → `404`, conflict → `409`, validation → `400` |
| Resilience | What if dependencies fail? | timeouts, 5xx from downstream, retries/backoff, correct error |
| Observability | Can we trace issues? | correlation id propagation, meaningful logs |

**Use established test design techniques**

Boundary Value Analysis (BVA) is one of the most widely used test techniques; ISTQB notes it is popular because it is relatively simple and effective at finding a common type of defects. citeturn8search1  
For each boundary you typically want at least: `min-1`, `min`, `min+1`, `max-1`, `max`, `max+1`.

Equivalence partitioning pairs naturally with BVA: find input classes that “should behave the same” and pick one representative case per class. Use BVA around the edges.

**Convert test design into executable JUnit**

JUnit Jupiter provides `@ParameterizedTest` and multiple data sources (`@ValueSource`, `@MethodSource`, and composed sources for `null`/empty/blank). citeturn11view2

Parameterisation is the “professional” solution for covering many input validation cases without creating an unreadable forest of test methods.

**Security scenarios are not optional**

OWASP API Security Top 10 (2023) highlights “Broken Object Level Authorisation” and recommends that every endpoint receiving an object identifier implement object-level authorisation checks to ensure the current user can only access allowed objects. citeturn8search2

Translate this into tests: for every endpoint that accepts an `id`, include at least:
- correct user + correct object → 2xx
- correct user + *someone else’s* object → `403` or `404` (depending on your design)
- unauthenticated → `401`

**Use tagging to manage suite size**

JUnit supports assigning tags with `@Tag` and exposes them through `TestInfo`; the platform supports including/excluding tests by tags. citeturn11view1  
Tags let teams define “fast”, “integration”, “contract”, “slow”, etc., without restructuring the project.

## Layer-by-layer testing patterns for database, repository, service, mapper, and controller

The key is to test behaviour at the lowest level that still provides confidence.

**Repository and database testing**

Spring Boot’s `@DataJpaTest` enables JPA-relevant auto-configuration and limits scanning to repositories and entities. By default it is transactional and rolls back at the end of each test, and it replaces your DataSource with an embedded in-memory database unless overridden (e.g., via `@AutoConfigureTestDatabase`). citeturn3search1

Spring Boot positions Testcontainers as useful for integration tests that talk to real backend services (run in Docker). citeturn9view0

Example: focused repository test

```java
@DataJpaTest
class UserRepositoryTest {

  @Autowired
  private UserRepository users;

  @Test
  void findByEmail_returnsUser_whenPresent() {
    users.save(new UserEntity(null, "alice@example.com", "Alice"));

    Optional<UserEntity> found = users.findByEmail("alice@example.com");

    assertThat(found).isPresent();
    assertThat(found.get().getName()).isEqualTo("Alice");
  }
}
```

Example: repository integration with Testcontainers and dynamic properties  
Spring Boot documents `@DynamicPropertySource` as a flexible way to register properties when values are not known upfront (e.g., container ports). citeturn12view2turn2search1

```java
@Testcontainers
@DataJpaTest
class UserRepositoryPostgresIT {

  @Container
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

  @DynamicPropertySource
  static void dbProps(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", postgres::getJdbcUrl);
    registry.add("spring.datasource.username", postgres::getUsername);
    registry.add("spring.datasource.password", postgres::getPassword);
  }

  @Autowired UserRepository users;

  @Test
  void uniqueEmail_isEnforced() {
    users.save(new UserEntity(null, "alice@example.com", "Alice"));
    assertThatThrownBy(() -> users.save(new UserEntity(null, "alice@example.com", "Alice2")))
      .isInstanceOf(DataIntegrityViolationException.class);
  }
}
```

Boot also shows `@ServiceConnection` as a less verbose way to wire container connection details into Spring Boot auto-configuration. citeturn12view0turn0search3

**Service-layer testing**

Use plain unit tests for business rules and workflows; use JUnit parameterisation to cover edge cases efficiently. citeturn11view2

When you need Spring wiring, use Spring Framework’s `@MockitoBean` / `@MockitoSpyBean` to replace beans in the test `ApplicationContext` with Mockito mocks/spies. citeturn15search3turn15search13

Example: service unit test

```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

  @Mock UserRepository users;
  @InjectMocks UserService service;

  @Test
  void registerUser_rejectsDuplicateEmail() {
    given(users.existsByEmail("alice@example.com")).willReturn(true);

    assertThatThrownBy(() -> service.register("alice@example.com", "Alice"))
      .isInstanceOf(DuplicateEmailException.class);

    then(users).should().existsByEmail("alice@example.com");
    then(users).shouldHaveNoMoreInteractions();
  }
}
```

Mockito’s BDD alias supports this Given/Then structure. citeturn2search6

**Mapper testing**

If you use MapStruct, its reference guide describes it as an annotation processor that generates type-safe, performant mapping code. citeturn13search1

Example: MapStruct mapper unit test

```java
class UserMapperTest {

  private final UserMapper mapper = Mappers.getMapper(UserMapper.class);

  @Test
  void toDto_mapsFields() {
    UserEntity entity = new UserEntity(10L, "alice@example.com", "Alice");

    UserDto dto = mapper.toDto(entity);

    assertThat(dto.id()).isEqualTo(10L);
    assertThat(dto.email()).isEqualTo("alice@example.com");
    assertThat(dto.name()).isEqualTo("Alice");
  }
}
```

**Controller and API testing**

MockMvc performs full Spring MVC request handling using mock request/response objects instead of a running server. citeturn3search4  
Spring Boot documents using MockMvc in a mock environment, including MockMvcTester for an AssertJ fluent API. citeturn6view4

For “real HTTP” tests, Boot shows `@SpringBootTest(webEnvironment = RANDOM_PORT)` + `@AutoConfigureTestRestTemplate` + `TestRestTemplate`. citeturn6view3turn5view0

Example: controller slice test

```java
@WebMvcTest(UserController.class)
class UserControllerTest {

  @Autowired MockMvc mvc;

  @MockitoBean UserService service; // Boot 3.4+/4.x preferred

  @Test
  void getUser_returns200_andBody() throws Exception {
    given(service.getById(42L)).willReturn(new UserDto(42L, "alice@example.com", "Alice"));

    mvc.perform(get("/api/users/{id}", 42))
      .andExpect(status().isOk())
      .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
      .andExpect(jsonPath("$.id").value(42))
      .andExpect(jsonPath("$.email").value("alice@example.com"));
  }
}
```

Spring Security documents how to set up MockMvc with Spring Security, and provides `@WithMockUser` for tests. citeturn1search4turn3search2

Example: running-server integration test

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class UserApiIT {

  @Autowired TestRestTemplate http;

  @Test
  void actuatorHealth_isReachable() {
    var body = http.getForObject("/actuator/health", String.class);
    assertThat(body).contains("UP");
  }
}
```

Boot documents this pattern and warns about transaction rollback behaviour with a running server. citeturn6view3turn5view0

**JSON serialisation tests**

Boot’s `@JsonTest` initialises `JacksonTester` fields by default and limits configuration to JSON-related parts. citeturn13search2turn13search17

```java
@JsonTest
class UserDtoJsonTest {

  @Autowired JacksonTester<UserDto> json;

  @Test
  void serialisesAsExpected() throws Exception {
    var dto = new UserDto(42L, "alice@example.com", "Alice");

    var content = json.write(dto);

    assertThat(content).hasJsonPathNumberValue("$.id");
    assertThat(content).extractingJsonPathStringValue("$.email").isEqualTo("alice@example.com");
  }
}
```

## Testing external dependencies and infrastructure

Spring Boot documents Testcontainers as a way to manage services running inside Docker for integration tests and notes its integration with JUnit. citeturn9view0turn2search3

Testcontainers’ JUnit 5 integration uses `@Testcontainers` and fields annotated with `@Container` (static = per class, instance = per test method). citeturn2search3

Boot documents `@ServiceConnection` as a convenient way to provide connection details that override connection-related properties, and `@DynamicPropertySource` as a more flexible alternative. citeturn12view0turn12view2turn2search1

Spring Framework documents `MockRestServiceServer` for testing RestClient/RestTemplate code by expecting requests and providing stub responses. citeturn14search1turn14search2  
Spring Boot’s `@RestClientTest` focuses on RestClient/RestTemplate builder-based beans and auto-configures a `MockRestServiceServer` by default. citeturn14search0

WireMock describes itself as an HTTP mock server with stubbing/verification and record/playback (and fault/delay injection). citeturn7search6turn7search2

Spring Cloud Contract states that it supports consumer-driven and producer-driven contract testing. citeturn7search13turn7search1

Awaitility describes itself as a DSL for expressing asynchronous expectations concisely and readably. citeturn8search3turn8search15

```java
await().atMost(5, SECONDS)
  .untilAsserted(() -> assertThat(outboxRepository.findAll()).isNotEmpty());
```

## Automation, maintainability, and quality gates

A professional setup separates unit tests from integration tests so CI can run fast tests on every commit and slow tests where appropriate.

Surefire runs unit tests by default and includes patterns like `**/Test*.java`, `**/*Test.java`, and `**/*TestCase.java`. citeturn10search0  
Failsafe runs integration tests by default and includes patterns like `**/IT*.java`, `**/*IT.java`, and `**/*ITCase.java`. citeturn10search1  
Failsafe is explicitly designed for integration tests, while Surefire is designed for unit tests. citeturn1search2

JUnit supports tagging tests with `@Tag` and filtering by tags. citeturn11view1

JaCoCo’s Maven plugin provides the JaCoCo runtime agent for tests and supports report creation; JaCoCo’s coverage analysis relies on control-flow analysis of bytecode. citeturn10search3turn3search7  

Mutation testing is a higher-confidence signal for test-suite strength: PIT describes itself as “state of the art mutation testing” and positions mutation testing as “gold standard test coverage” for Java/JVM. citeturn16search0

ArchUnit describes itself as a library for checking architecture rules (dependencies, layers, cycles) by analysing Java bytecode in plain unit tests. citeturn16search2

**A senior-level checklist for test reviews**
- Deterministic: no real network calls in unit tests, no time-of-day dependencies, no unseeded randomness.
- Behavioural assertions: assert outcomes/invariants; use interaction verification only when it truly matters.
- Clear naming: tests read as specifications (Given/When/Then).
- Isolation: no order dependency; tests clean up after themselves.
- Minimal scope: the lightest Spring test type that provides confidence (unit → slice → integration → E2E).
- Scenario completeness: at least one negative test per risk class (validation, auth, not-found, conflict).

## Reference URLs for offline reading

```text
Spring Boot testing overview:
- https://docs.spring.io/spring-boot/reference/testing/index.html
- https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
- https://docs.spring.io/spring-boot/reference/testing/testcontainers.html
- https://docs.spring.io/spring-boot/appendix/test-auto-configuration/slices.html

Spring annotations & APIs:
- https://docs.spring.io/spring-boot/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html
- https://docs.spring.io/spring-boot/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html
- https://docs.spring.io/spring-boot/api/java/org/springframework/boot/restclient/test/autoconfigure/RestClientTest.html
- https://docs.spring.io/spring-framework/reference/testing/mockmvc.html
- https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html

Testcontainers:
- https://java.testcontainers.org/test_framework_integration/junit_5/

JUnit:
- https://docs.junit.org/5.13.4/user-guide/

Security testing:
- https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/setup.html
- https://docs.spring.io/spring-security/site/docs/current/api/org/springframework/security/test/context/support/WithMockUser.html

Build tooling:
- https://maven.apache.org/surefire/maven-surefire-plugin/examples/inclusion-exclusion.html
- https://maven.apache.org/surefire/maven-failsafe-plugin/examples/inclusion-exclusion.html
- https://maven.apache.org/surefire/maven-failsafe-plugin/

Coverage & quality:
- https://www.jacoco.org/jacoco/trunk/doc/maven.html
- https://www.jacoco.org/jacoco/trunk/doc/flow.html
- https://pitest.org/
- https://www.archunit.org/userguide/html/000_Index.html

Testing strategy & techniques:
- https://martinfowler.com/articles/practical-test-pyramid.html
- https://istqb.org/wp-content/uploads/2025/10/Boundary-Value-Analysis-white-paper.pdf
- https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/

HTTP mocking / contracts:
- https://wiremock.org/docs/record-playback/
- https://masonm.github.io/wiremock/docs/
- https://docs.spring.io/spring-cloud-contract/docs/current/reference/htmlsingle/index.html
```