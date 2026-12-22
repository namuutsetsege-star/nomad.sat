# Calculator decision

Checked the current [Desmos API documentation](https://www.desmos.com/api), [plan and key page](https://www.desmos.com/my-api) and [API terms](https://www.desmos.com/api-terms?lang=en). The docs resolved to v1.12. The terms served were version 1.0, updated July 11, 2025. Sections 1–3 cover eligibility, trial limits and production use.

The documentation specifies an API key and constructor entitlements, including GraphingCalculator and ScientificCalculator. Desmos.enabledFeatures describes access for a particular key. The plan page lists personal use as free, with production plans and separate self-hosting arrangements. The terms define production access by end users as commercial use. Nonprofit status alone does not establish an entitlement. No project-specific production authorization was supplied. No agreement, purchase, registration or email was initiated.

Nomad uses the locally shipped Apache-2.0 math.js parser with a restricted arithmetic grammar, original real-number evaluation, Canvas graphing, text tables and linear or quadratic least-squares fits. The graph and its results are approximate. Only explicit y functions, supported inequalities and points are plotted. There is no implicit curve engine, statistical inference, official exam lock mode or official Desmos interface. A calculator cannot certify a root. Check the algebra, especially around discontinuities, tangent roots and window edges.

## Future integration after approval

1. The legally eligible project representative should confirm the production agreement, approved product, usage limit, data processing, domains, allowed tools and offline rights with Desmos. Recheck the docs and terms at that time.
2. Obtain a site-specific authorized key. Keep the old demo configuration archived. The supported browser script uses an apiKey query parameter and is visible to browser users. Confirm any domain restrictions with the provider.
3. Implement a separate provider behind the open, close, reset and newSession interface in web/calculator.js. Load the approved version only after an explicit request. Check enabledFeatures before constructing each tool. Call resize after revealing or resizing the panel, preserve state in separate namespaces and clear it for a new assessment.
4. Use setExpressions only in an explicitly requested demonstration. Keep an independent calculator fallback and localized errors. Exclude Desmos code from the service worker and offline package unless separate self-hosting rights are granted.
5. Repeat the keyboard, screen reader, narrow viewport, timed-mode isolation, data use and failure tests against the actual authorized integration. The official API has not been tested with production credentials here.
