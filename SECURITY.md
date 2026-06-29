# Security Policy

## Reporting a vulnerability

We take the security of this project seriously. If you discover a security
vulnerability, please **do not open a public GitHub issue**.

Instead, report it privately using GitHub's
[private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
("Report a vulnerability" under the repository's **Security** tab), or contact
the maintainers directly.

Please include:

- A description of the vulnerability and its potential impact.
- Steps to reproduce or a proof of concept.
- Any suggested remediation, if known.

We will acknowledge your report as soon as possible and keep you informed of the
progress toward a fix.

## Scope

This repository is the **frontend** of the platform. Issues relating to the
backend API should be reported to the corresponding backend project.

## Best practices for contributors

- Never commit secrets (API keys, tokens, credentials). Use `.env.local`, which
  is gitignored.
- All `NEXT_PUBLIC_*` variables are exposed to the browser — never place
  server-only secrets behind that prefix.
