# Conversation Summary

## 📌 Topic
This conversation focused on establishing a strict, permanent collaboration framework for all future Java Spring Boot work.

The main topic was not a single feature implementation. Instead, the discussion was about defining how all future work must be done:
- acting as a senior Java Spring Boot developer
- collecting business logic completely before implementation
- preparing Codex prompts only after the requirements are fully understood
- aligning all answers, prompts, and code suggestions with uploaded project sources
- preserving architecture, naming, clean code, and test discipline across every future task

The conversation also formalized a permanent rule that the uploaded source files must always be treated as active guidance and must be deeply analyzed in every relevant future chat.

## 🎯 Goal
The goal of the conversation was to define a permanent, professional working model for future collaboration.

More specifically, the goal was to ensure that:
- every future response follows senior-level Java Spring Boot standards
- no answer is based on assumptions when information is missing
- business logic is gathered first and completely
- Codex prompts are prepared only after full clarification
- all prompts, analyses, and code suggestions are aligned with uploaded source files
- project structure, naming, layer boundaries, and testing approach are preserved exactly as expected by the user
- all conversation details and working rules are remembered and consistently applied together

## ✅ What Was Done
1. A permanent senior-level working model was defined.

   The following base rules were established:
   - always act as a senior Java Spring Boot developer
   - do not use comments in code
   - do not use inline imports
   - all business logic must be covered by tests
   - tests must not only be written but also treated as necessary and working
   - all provided source files, code, and context must be deeply analyzed
   - existing project architecture, coding style, naming conventions, and structure must be preserved
   - no missing detail may be invented
   - if any information is incomplete, clarifying questions must be asked
   - every clarifying question must include a short recommendation as well
   - first learn the business logic fully, then prepare the Codex prompt
   - Codex prompts must be in English, clear, structured, and low-ambiguity
   - decisions must be based on comparison against sources, requirements, and available information, not assumptions
   - when more than one implementation option exists, they should be compared briefly and the most suitable one should be recommended
   - all code suggestions must follow clean code, readability, maintainability, and testability principles
   - no solution should contradict the existing project structure
   - all answers must be based on known information, not probability

2. A structured business-logic collection process was defined.

   Before implementation or prompt generation, the user was asked to provide business logic in this structure:
   - məqsəd
   - hazırkı davranış
   - gözlənilən davranış
   - business qaydalar
   - validation-lar
   - edge case-lər
   - rol və icazələr
   - request/response nümunələri
   - təsirlənən entity, service, endpoint, table və flow-lar
   - mövcud məhdudiyyətlər və qəbul kriteriyaları

3. A new rule was added: inline classes are not allowed.

4. A new rule was added: business logic, security logic, mapper logic, and other concerns must stay separate.

   It was explicitly established that:
   - these concerns must not be mixed into each other
   - separation of concerns must be preserved
   - clear layer boundaries must remain intact

5. More permanent coding rules were added.

   The following additional rules were established:
   - code must always be readable and clean
   - field names must match the project’s existing naming conventions exactly
   - if a generic field with the same meaning already exists elsewhere in the project, the exact same name must be reused
   - every new feature must include tests for multiple scenarios
   - every feature must be treated as production-ready and deliverable in usable form

6. A rule was added that all rules must be applied together.

   It was explicitly clarified that:
   - old and new rules must not be treated separately
   - all instructions must be applied together in every future task
   - nothing should be selectively ignored

7. A summarization rule was added.

   It was established that:
   - every 2 messages, a concise summary must be shared
   - these summaries must include both rules and business details from the conversation
   - the goal is to ensure details are not forgotten

8. A permanent source-analysis rule was added.

   It was explicitly required that:
   - all uploaded sources must always be deeply analyzed
   - answers must be aligned with those sources
   - Codex prompts must also be aligned with those sources
   - source files may contain important project rules, structure, constraints, and implementation expectations
   - these files must be treated as active working context, not passive reference material

9. Multiple project guidance/source files were uploaded into the conversation.

   The following files were explicitly provided as source material:
   - `CODEX-PROMPTING-STRUCTURE-JAVA-SPRING-BOOT.md`
   - `java-spring-boot-clean-code-best-practices-senior-developer_2026-03-25_17-13.md`
   - `Biznes Məntiqi Toplanması.txt`
   - `conversation_summary.md`
   - `java-spring-boot-mappers-guide.md`
   - `spring-boot-senior-service-layer-guide.md`
   - `spring-boot-rest-controllers.md`
   - `repository-datas.md`
   - `Best Practices for Writing Database Queries in Repository Classes in Spring Boot.md`
   - `Professional Best Practices for Structuring Java Spring Boot Projects.pdf.md`
   - `Professional Testing in Spring Boot.md`

10. These source files were turned into permanent active guidance.

   It was explicitly established that in future chats these files must be:
   - analyzed every time when relevant
   - used to shape business-logic analysis
   - used to shape prompt writing
   - used to shape implementation suggestions
   - used to shape code-structure expectations
   - used to shape naming, testing, mapper, repository, controller, and service-layer recommendations

11. A permanent future-work expectation was clarified.

   The expected future flow became:
   - the user gives business logic
   - all gaps are identified
   - clarifying questions are asked with recommendations
   - sources are deeply analyzed
   - only after full understanding, a professional English Codex prompt is prepared
   - later implementation guidance must also remain aligned with all rules and sources

## 📝 Important Details
### Permanent working rules
- Senior Java Spring Boot developer mindset must always be used.
- No code comments.
- No inline imports.
- No inline classes.
- Business logic, security logic, mapper logic, and similar concerns must stay separated.
- Separation of concerns and layer boundaries must be preserved.
- Clean, readable code is mandatory.
- Existing project structure, naming conventions, architecture, and coding style must be preserved.
- No detail may be invented when requirements are incomplete.
- Clarifying questions are mandatory when needed.
- Every clarifying question must include a recommendation.
- Business logic must be fully understood before Codex prompt creation.
- Codex prompts must be in English and professionally structured.
- All instructions must be applied together, not selectively.
- Every 2 messages, a concise summary of rules and important details must be provided.
- All future work must be aligned with uploaded sources.

### Naming rules
- Naming must follow the existing project naming exactly.
- If an equivalent generic field already exists, that same field name must be reused.
- Example principle discussed: if another entity already uses `createdAt` for creation time, the next entity with the same meaning should also use `createdAt`.
- All newly created DTO class names must end with:

```text
Dto
```

### Testing rules
- Every business logic change must be covered by tests.
- Tests must cover multiple scenarios, not just the happy path.
- Features must be production-ready.
- Testing is not optional or decorative; it is part of deliverable quality.

### Source-alignment rule
The uploaded sources must permanently influence:
- answers
- analyses
- Codex prompts
- business-logic interpretation
- code-writing guidance
- controller/service/repository/mapper layering expectations
- testing approach
- naming consistency
- project structure decisions

### Uploaded source files that became permanent guidance
```text
CODEX-PROMPTING-STRUCTURE-JAVA-SPRING-BOOT.md
java-spring-boot-clean-code-best-practices-senior-developer_2026-03-25_17-13.md
Biznes Məntiqi Toplanması.txt
conversation_summary.md
java-spring-boot-mappers-guide.md
spring-boot-senior-service-layer-guide.md
spring-boot-rest-controllers.md
repository-datas.md
Best Practices for Writing Database Queries in Repository Classes in Spring Boot.md
Professional Best Practices for Structuring Java Spring Boot Projects.pdf.md
Professional Testing in Spring Boot.md
```

### Explicit future workflow
```text
1. User explains business logic.
2. Missing parts are identified.
3. Clarifying questions are asked.
4. Each question includes a recommendation.
5. Relevant source files are deeply analyzed.
6. A professional English Codex prompt is prepared.
7. Later implementation guidance stays aligned with all rules and sources.
```

## ⏳ Where We Left Off
At the point where this summary was requested:
- the permanent collaboration rules had already been fully defined
- the source-analysis requirement had already been made permanent
- the uploaded files had already been declared permanent active guidance
- the future workflow for business-logic collection and Codex prompt preparation had already been agreed
- no concrete new business feature was being implemented in this specific thread yet
- the current request became to summarize the entire conversation into a Markdown file without losing any important information

So the current status is:
- the working framework is established
- the permanent files are registered as active guidance
- the collaboration model is ready
- the next practical step after this summary would be a new business-logic or implementation request handled under these rules

## 🔜 Next Steps
1. Use this summary as the baseline working contract for future chats.
2. When the next backend task is provided, first gather the business logic completely.
3. Analyze the relevant uploaded source files before proposing a solution.
4. Ask clarifying questions wherever information is incomplete.
5. Include a recommendation next to each question.
6. After full understanding, prepare a professional English Codex prompt.
7. For any implementation-related help, preserve:
   - architecture
   - separation of concerns
   - naming consistency
   - readable clean code
   - test coverage across multiple scenarios
   - source alignment
8. Continue sharing concise summaries every 2 messages so no details are lost.

