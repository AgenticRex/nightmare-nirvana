# Security Policy

## Scope

This document covers the @nightmare-nirvana/core package and associated tooling.

## Reporting a Vulnerability

To report a security vulnerability, open a GitHub issue with the label "security" or email the maintainers directly. Do not disclose vulnerabilities publicly until a fix is released.

## API Key Handling

Nightmare/Nirvana passes API keys to model providers (OpenAI, Anthropic) via HTTP headers. Keys are read from environment variables at construction time and are never logged, stored, or transmitted to any other endpoint.

Do not pass API keys via command-line arguments or include them in input JSON files. Use environment variables only.

## Prompt Content

The system prompt and user prompt passed to model adapters may contain content from your originalOutput and context fields. In production deployments, treat prompt content with the same care as the data it contains.

## Eval Scenarios

The eval scenarios in evals/scenarios/ contain intentionally flawed AI outputs for testing purposes. They are test fixtures, not real recommendations. The legal-adjacent, medical-adjacent, and finance-adjacent scenarios include fictional plans with embedded flaws -- they are designed to be attacked by Nightmare analysis, not followed.

## Disclaimer

Nightmare/Nirvana reviews AI-generated outputs and returns structured risk assessments. It is middleware, not a replacement for expert judgment. Output from this system should not be treated as legal, medical, financial, or safety-critical advice. In domains where expert judgment is required, use this system as one input among many, not as a final authority.

## Generated Reports

Reports written to evals/reports/ may contain sensitive information from your input data. The .gitignore is pre-configured to exclude generated reports (*.md, *.json in that directory) from version control. Verify your .gitignore before committing if you run evals against proprietary data.
