# Security Policy

## Reporting a Vulnerability

**Please do not open a public issue for security problems.**

Report it privately through [GitHub's private vulnerability reporting](https://github.com/davesawatzky/diatonicvue/security/advisories/new)

Include whatever you have: the affected version, a short proof of concept, and what an attacker could actually do with it. A working reproduction helps us confirm the issue quickly.

We aim to acknowledge reports within a few business days. Once we've confirmed an issue, we'll tell you what the fix timeline looks like and keep you updated until it ships.

Once a fix ships we publish a GitHub Security Advisory and credit you by name, unless you'd prefer we didn't.

Please give us a chance to release a fix before going public. If you haven't heard back in a couple of weeks, follow up on the report. Something went wrong on our end.

## Supported Versions

| Version          | Status                |
| ---------------- | --------------------- |
| 1.x              | Actively maintained   |
| Earlier releases | End of life, no fixes |

DiatonicVue is released under the MIT license. For feature requests and general bug reports, use [GitHub Issues](https://github.com/davesawatzky/diatonicvue/issues) or [Discussions](https://github.com/davesawatzky/diatonicvue/discussions).

If you're on an older major, upgrade to the latest release. We won't be backporting fixes.

## Scope

In scope:

- Anything that lets an attacker run code, escalate privileges, or corrupt application state through a DiatonicVue component or utility
- XSS reachable through documented component APIs
- Prototype pollution and similar object integrity issues in the utility APIs

Out of scope:

- Issues in the documentation site or demo applications
- Dependency CVEs with no reachable code path in DiatonicVue. Report those upstream
- Missing security headers or configuration on our websites

If you're unsure, report it anyway. We'd rather triage something out of scope than miss a real issue.

## Past Advisories

Published advisories are listed under [Security Advisories](https://github.com/davesawatzky/diatonicvue/security/advisories).
