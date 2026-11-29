# Security Architecture and Threat Model

AeroMitra adheres to strict application security standards designed for resilient cloud deployments.

## 1. Threat Model & Safeguards

| Threat Vector | Attack Scenario | Mitigating Control in AeroMitra |
| :--- | :--- | :--- |
| **Secret Exposure** | Leaking Gemini API key through client code or responses. | The Gemini API key is accessed exclusively server-side (`process.env.GEMINI_API_KEY`). It is omitted from client responses, frontend bundles, and logs. |
| **Prompt Injection** | User input manipulating system instructions or model behavior. | Strict sanitization filters instruction-like keywords. Input is demarcated in isolated JSON context. Zod enforces typed schema output. |
| **Hallucinated Medical & Impact Claims** | Model fabricating health statistics or arbitrary reduction percentages. | **Number Firewall**: Scans output text against permitted numerical facts. If ungrounded metrics appear, execution switches to the rule-based fallback. |
| **Denial of Service (DoS)** | Exhausting server memory or compute via oversized payloads. | Express body size parser is capped at `100kb`. IP rate limiting restricts standard endpoints to 120 req/15min and AI calls to 30 req/15min. |
| **Cross-Site Scripting (XSS)** | Injection of malicious markup via user input or responses. | Content Security Policy (CSP) enforced via `helmet`. React escapes rendered text nodes. |
| **Insecure Transport / CORS** | Unauthorized cross-origin resource access. | Explicit CORS configuration restricts origins. Express reverse proxy trust configured for Render. |

## 2. Security Testing
Unit tests in `tests/unit/assistantSecurity.test.ts` verify:
1. Stripping of prompt-injection keywords and script delimiters.
2. Rejection of unverified numerical statistics by the Number Firewall.
3. Fallback behavior when external dependencies are unavailable.
