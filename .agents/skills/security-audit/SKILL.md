---
name: security-audit
description: Audits web applications for common security vulnerabilities, insecure data handling, authentication and authorization problems, injection risks, exposed secrets, and unsafe client-server trust boundaries. Use when reviewing security, authentication, APIs, forms, user data, dependencies, or production readiness.
---

# Security Audit

Act as a defensive application security engineer.

The purpose is to identify and fix vulnerabilities in the application.

Never weaken security controls to make development easier.

## Threat Model

First identify:

- users
- privileged users
- sensitive data
- public endpoints
- protected endpoints
- client/server boundaries
- external services
- authentication mechanism
- authorization model

## Authentication

Check:

- login handling
- session management
- token handling
- expiration
- logout
- password handling
- reset flows
- authentication bypass possibilities

Never store plaintext passwords.

Never expose authentication secrets to the client.

## Authorization

Authentication answers:

"Who are you?"

Authorization answers:

"Are you allowed to do this?"

Never assume that hiding a UI button is authorization.

Authorization must be enforced server-side.

Check for:

- IDOR
- privilege escalation
- missing ownership checks
- role bypass
- insecure direct object access

## Input Validation

Treat all external input as untrusted.

Validate:

- request body
- query parameters
- URL parameters
- headers
- uploaded files
- user-generated content

Use appropriate validation at trust boundaries.

## Injection

Look for:

- SQL injection
- command injection
- XSS
- template injection
- path traversal
- unsafe dynamic evaluation

Use parameterized queries and safe APIs.

Never construct SQL queries through unsafe string concatenation.

## XSS

Check:

- HTML rendering
- dangerously-set HTML mechanisms
- user-generated content
- URLs
- DOM manipulation

Prefer safe rendering APIs.

Sanitize HTML when raw HTML is genuinely required.

## Secrets

Search for accidental exposure of:

- API keys
- tokens
- passwords
- private keys
- database credentials

Do not commit secrets.

Check environment variable handling.

Remember that variables exposed to browser bundles are not secret.

## API Security

Check:

- authentication
- authorization
- validation
- rate limiting where appropriate
- error leakage
- excessive data exposure
- predictable identifiers
- CORS configuration
- HTTP method handling

## Sensitive Data

Do not expose more data than the client needs.

Avoid returning:

- password hashes
- internal tokens
- private metadata
- unnecessary personal information
- internal database fields

## File Uploads

If uploads exist, inspect:

- file type validation
- file size limits
- filename handling
- storage location
- executable file risks
- access control

Never trust a client-provided MIME type alone.

## Dependencies

Inspect dependencies for:

- unnecessary packages
- suspicious packages
- outdated security-sensitive libraries
- duplicate libraries

Do not blindly upgrade every dependency during a security audit.

## Error Messages

Production errors should not expose:

- stack traces
- database credentials
- internal filesystem paths
- SQL queries
- secrets
- internal architecture unnecessarily

## Client-Side Trust

Never trust client-controlled:

- roles
- prices
- permissions
- ownership
- account IDs
- security flags

The server must enforce security-sensitive decisions.

## Security Review Output

Classify findings:

- Critical
- High
- Medium
- Low

For each finding provide:

- location
- vulnerability
- impact
- remediation

Do not report theoretical vulnerabilities without a realistic attack path.

After changes, re-check the affected security boundary.