# Workflow: future Java migration plan (deferred)

This workflow is retained for a possible future phase. Do not create a Java migration plan as part of current frontend work. The user has stated that there are currently no changes or plans in the Java porting area.

Entry condition: the user explicitly decides to resume the Java area and requests a migration plan for a defined feature.

If that condition is met, gather a frontend analysis, current Java source analysis and mapping first. The plan must include:
1. Goal and explicit exclusions.
2. Verifiable acceptance criteria.
3. Exact files to create/change and the reason for each.
4. Registration and datagen steps.
5. Data flow, persistence and networking.
6. Client/server safety.
7. Resources and translations.
8. Build/test/manual verification.
9. Risks, compatibility and open questions.

Every file must be listed; “other necessary files” is not blanket permission. Present the plan and ask for explicit approval. Do not implement before approval.
