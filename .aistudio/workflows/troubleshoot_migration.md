# Workflow: troubleshoot a future Java migration (deferred)

**DEFERRED. Do not run during current frontend work. Requires explicit user resumption of Java development and an approved Java implementation to troubleshoot.**

1. Capture exact error message, stack trace and reproduction steps.
2. Categorize the failure: compile, registry, datagen, resource, client rendering, menu, networking, persistence or runtime.
3. Read the affected file and call chain in the current checkout.
4. Compare the change with the approved plan and baseline diff.
5. Identify the smallest plausible cause and support it with source/log evidence.
6. Present a correction proposal with affected files and risks.
7. If outside the approved scope, obtain approval again.
8. After approval, make the minimal correction and repeat relevant verification.

Do not hide errors by disabling code, upgrade dependencies as a shortcut, replace APIs without impact analysis, or report unsupported fixes.
