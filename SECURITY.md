# Security Assessment - SEBI LODR Compliance Manager

## Executive Summary
The SEBI LODR Compliance Manager adopts a multi-layered security approach, focusing on robust authentication, granular authorization, and secure data handling. By integrating industry-standard practices like JWT-based stateless authentication, role-based access control (RBAC), and AI-driven analysis monitoring, the system ensures the integrity and confidentiality of sensitive regulatory data.

## Threat Model

| Threat | Attack Vector | Mitigation Implemented |
| :--- | :--- | :--- |
| **SQL Injection** | Malicious input in search or filter fields. | Use of Spring Data JPA with Parameterized Queries; Input validation at service level. |
| **JWT Token Theft** | Interception of tokens via XSS or Man-in-the-Middle. | Tokens stored in `localStorage` (recommended to use HttpOnly cookies for production); Short expiration times; HTTPS enforcement in production. |
| **Prompt Injection (AI)** | Manipulating AI service via crafted compliance descriptions. | Input sanitization before sending to Groq API; System-level instructions to AI to ignore overrides. |
| **Brute Force Login** | Repeated automated login attempts. | Spring Security rate limiting (via Redis); Account lockout mechanisms; Strong password policy (Bcrypt hashing). |
| **Unauthorized Access** | Accessing ADMIN endpoints with USER role. | Method-level security (`@PreAuthorize`) on sensitive backend controllers; Frontend route protection. |
| **Sensitive Data Exposure** | Plaintext storage of passwords or PI. | Bcrypt hashing for passwords; Minimal PII storage; Secure `.env` management. |

## Security Tests Conducted

| Test | Input Used | Result |
| :--- | :--- | :--- |
| Broken Authentication | Attempted access to `/api/compliance` without JWT. | **PASSED**: Received 401 Unauthorized. |
| Privilege Escalation | Attempted POST to `/api/compliance` with USER token. | **PASSED**: Received 403 Forbidden. |
| Input Validation | Sent null title in POST request. | **PASSED**: Received 400 Bad Request. |
| SQL Injection Probe | Entered `' OR 1=1 --` in search bar. | **PASSED**: No unexpected records returned; Query executed as literal string. |
| JWT Tampering | Modified payload of a valid JWT. | **PASSED**: Token rejected by `JwtUtil.validateToken`. |

## Findings Fixed
- **Issue**: Lack of title validation in `ComplianceService` allowed creation of empty records.
- **Fix**: Added explicit null/empty checks in `create()` method throwing `IllegalArgumentException`.
- **Issue**: CORS allowed all origins in initial setup.
- **Fix**: Restricted `allowedOrigins` in `SecurityConfig` to specific frontend domains.

## Residual Risks
- **Local Storage**: JWTs are stored in `localStorage` which is susceptible to XSS if a vulnerability exists in dependencies. This is accepted for the current scope but should move to `HttpOnly` cookies for high-security environments.
- **Rate Limiting**: Basic rate limiting is implemented; however, advanced DDoS protection depends on infrastructure-level (Cloudflare/Nginx) configurations.

## Team Sign-off
- [Placeholder: Lead Developer Name]
- [Placeholder: Security Auditor Name]
- [Placeholder: Product Owner Name]
- [Placeholder: Frontend Lead Name]
- [Placeholder: Backend Lead Name]
