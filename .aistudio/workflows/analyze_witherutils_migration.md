# Workflow: future Java migration assessment (deferred; explicit request required)

This workflow is read-only and does not authorize release-code changes. It must not be started during ordinary frontend development. The user must explicitly request a future Java migration assessment and confirm that the deferred Java area may be examined.

If explicitly requested:
1. Reconfirm that the user wants a Java/WitherUtils migration assessment now; do not infer this from a frontend request.
2. Inspect the current WitherUtils source tree, build configuration and dependency versions.
3. Locate existing API/Core/Main/Datagen abstractions and similar implemented features.
4. Map only the explicitly approved prototype behavior to existing Java classes and extension points.
5. Identify missing pieces, risks, assets, registration and networking requirements.
6. Present a migration mapping and stop. Actual Java implementation requires a separate explicit approval of a concrete plan.

Without that explicit request, leave the Java area deferred and do not run this workflow.
