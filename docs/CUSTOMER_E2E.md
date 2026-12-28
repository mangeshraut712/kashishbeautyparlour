# Customer journey tests

Run with Node 22.22.3+ on 22.x or Node 24.8+: `npm ci`, `npx playwright install chromium`, then
`npm run test:e2e:ci`. The official tester-army `e2e` SDK is pinned to 0.26.1,
`@e2e-dev/web` 0.17.2, and Playwright 1.65.1. The runner serves the production Pages export under /kashishbeautyparlour/ on a free local port and stops it after the run. One worker
prevents overlapping resource-heavy pages. Telemetry is disabled.

The mobile menu checks cover Escape followed by Tab, browser Back, and moving between mobile and desktop navigation.

Tests use deterministic SDK locators/assertions; no model or provider key is
required. `.e2e/report.json` and trace artifacts contain evidence. CI uploads
these on success and failure.

Coverage: full treatment catalog and category filters, course catalog and
unsent training inquiries, keyboard entry into the filtered gallery, caption and counter separation at 320px, arrow navigation,
immediate reopening after dismissal, page scroll locking and release, Escape focus return and pointer wraparound in the lightbox, Hindi/Marathi switching,
real local chatbot, contact draft editing, unsupported POST requests, desktop
and mobile navigation in the available gold/light theme, booking date/staff/time/summary, phone validation and draft retention on language changes,
bridal draft, wedding quote totals, payment inquiry links, search and reset, blog filters and reader, 404
recovery.

Booking keyboard coverage follows Continue and Back through all four steps on the contact page and checks focus on the first available control without sending a request.

Service search checks include plain-keyboard and curly-apostrophe spellings of
L’Oréal, a nonbreaking hyphen, and Hindi and Marathi vowel distinctions.

The chat keyboard test checks focus on opening, Escape and Close, and an unsent draft after reopening.

Safety boundaries: only synthetic customer inputs. The export prepares a WhatsApp link locally.
The loopback server rejects POSTs. Chat uses the deterministic in-browser
catalog. Booking and bridal forms prepare unsent local drafts and explicitly
say no appointment is reserved. WhatsApp, telephone, maps, UPI/QR, social
sharing, Razorpay, Firebase, SMS, installation prompts and real hardware
permissions remain external boundaries; tests do not grant permissions,
complete payments, or send inquiries. Detached gift/loyalty components are
not reachable customer routes and are not represented as tested features.

The desktop scroll shortcut returns keyboard focus to the salon home link. Check that reduced motion also returns to the top immediately.

The bridal journey corrects a blank name, a short phone number and a past
wedding date in the same form. It checks the prepared link without opening it.

Changes authored by GPT-6.1 Sol / Codex for customer flow verification and honest
booking state. Exact runtime token usage and reasoning mode are unavailable.

ThemeToggle and ThemeProvider exist as unused components; the routed app exposes no theme control, so dark mode is not claimed as tested.

Regression fixes: the offer close control stays above promotional content and
meets a 44px target; unknown locale routes reach the existing home recovery
page. Existing unrelated global styles are preserved.

Independent verification is assigned to GPT-6 Luna / Codex. Its outcome
is recorded separately from implementation evidence.

Local implementation validation (2026-10-03): `npm run type-check` and
`npm run build` passed on Node 22.23.2. Official runner ID
`01a102fd-37ce-7b6e-aa8e-a0398d52e0de` passed all 14 tests in 52.38 seconds.
The production server used port 59229 and was stopped by the runner.
Services screenshots at 375px and 1440px were inspected; both measured zero
horizontal overflow. This is Chromium evidence, not real-device certification.
No commit, push, deployment, outgoing inquiry or payment was performed.

## Homepage photo comparisons

After building the Pages export, run
`npm run test:e2e -- tests/e2e/home-comparison.e2e.ts`. The mobile check
moves the comparison slider with the keyboard, opens both photos and checks
that Escape restores focus without resetting the slider. For a pointer check,
drag the divider, then use the separate view button to open the photos.
On a short screen, scroll to the second photo and confirm Close stays reachable.
