# Kuinu Visual Analyzer (KVA) — prototype 0.1.0

KVA is a development-time instrument, not a runtime dependency or an automatic
design judge. It complements KPA. Application-owned Visual Masters and their
semantics remain authoritative. Its JSON outputs are measurements that an
Academy student can interpret and reconcile against agreed visual criteria.

## Installation

From the Kuinu repository root, with Node.js 22 or newer:

```sh
npm --prefix tools/kva install
npm --prefix tools/kva test
(cd tools/kva && npx playwright install chromium)
npm --prefix tools/kva run test:browser
```

Capture uses isolated Playwright Chromium; Linux CI installs the associated
system dependencies. An existing compatible browser can be selected via
`KVA_CHROMIUM_PATH`. No application build or npm dependency is introduced.
Only use explicitly authorized local/test pages with synthetic fixtures.
KVA does not sign in, automate production applications or provision data.

## Inspect a Visual Master

```sh
node tools/kva/analyze.mjs inspect --image /path/to/master.png \
  --regions /path/to/regions.json --out /path/to/master-report.json
```

Regions are optional, in raster pixels: top left origin; [x,y,width,height].
The entire image is always included. Example regions file:

```json
{
  "regions": [{"id":"header","bounds":[0,0,320,60]}],
  "masks": [{"id":"dynamic-badge","bounds":[280,10,30,20]}]
}
```

The registered Kindergruppe Visual Master concept can be used directly as
the regions configuration (reads properties.regionMeasurements.value and verifies the master hash/dimensions). For an inspection of an actual render, use a plain regions file rather than the master contract.
No protected application asset is bundled in the framework. Inspect reports
include hash, dimensions, region bounds, median RGB per channel, dominant
quantized 16-level RGB bins (lower bounds, not sampled CSS tokens),
near-white fraction and nonopaque fraction. Near-white is not a
semantic whitespace detector. PNG RGB is composited over white; alpha is
measured separately. No color-profile conversion or CSS inference.

## Capture an actual application scenario

Prepare a stable local test fixture yourself. Create capture-settings.json:

```json
{
  "scenario":"synthetic collection ready",
  "applicationRevision":"actual revision",
  "viewport":{"width":1695,"height":928},
  "deviceScaleFactor":1,
  "locale":"de-CH",
  "readySelector":"[data-test-ready]",
  "selectors":[{"id":"header","selector":"header"},{"id":"grid","selector":"[data-test-collection]"}]
}
```

Use actual supported selectors, not the illustrative selectors above.
A selector must identify exactly one element to produce measurements.
Unknown or multiple matches are explicitly recorded. Choose a fresh output
directory with an existing parent.

```sh
node tools/kva/analyze.mjs capture --url http://127.0.0.1:8080/fixture \
  --config capture-settings.json --outdir evidence-run-001
```

Outputs capture.png and capture.json, including actual viewport, DPR,
browser version, screenshot hash, readiness, selector bounds in CSS and
raster pixels, selected computed CSS properties and resource problems.
No page text, form values, cookies or credentials are collected by the
DOM probe. Screenshots may themselves contain sensitive data: never use
real personal data or secrets. Use a fresh browser context; no saved
authentication or session reuse. Default access is loopback, same-origin
requests; explicitly allow necessary external asset origins using
allowedAssetOrigins (e.g. a known CDN). Top-level navigation is restricted
to the loopback origin, and WebSockets are blocked. This is a development
guardrail, not a secure sandbox for hostile websites. A failed or blocked
resource marks capture incomplete. Wait for fixture readiness, fonts,
images and disable animations; actual fixture must remain stable.
DOM is measured immediately after the screenshot, not atomically with it.
No full page capture; only the viewport.

## Compare two matching renders

```sh
node tools/kva/analyze.mjs compare --master /path/to/master.png \
  --actual evidence-run-001/capture.png --regions /path/to/regions.json \
  --evidence evidence-run-001/capture.json --threshold 12 \
  --out comparison.json --diff difference.png
```

Specify verified comparable scenario, source revision, fonts, browser and
viewport; evidence metadata is user supplied, not proof of comparability.
Supply masks explicitly for justified dynamic regions (union of rectangles);
masked and unmeasured counts remain visible. No image resizing or
registration: unequal dimensions produce a non-comparable report. For
each region KVA reports exact and thresholded RGB differences, alpha
differences, mean absolute and RMS RGB errors (0–255), changed-pixel bounds,
and each image's measurements. Diff: pink = changed above threshold;
blue = masked; light gray = unchanged. An equal PNG reports zero
difference, not visual acceptance. The default threshold 12 is diagnostic,
not an approved tolerance. No pixel-score gate. Output files are never
silently overwritten; an interrupted write can leave partial evidence.
Limits: 16 million pixels, 64 MiB PNG, 100 regions and 100 masks.

Exit 0 = evidence produced (even if differences exist); 1 = non-comparable
or incomplete capture; 2 = invalid input or execution failure.
KVA deliberately does not auto-detect layouts, infer meaning from colors,
adjust DOM/CSS, prescribe accessibility compliance, or accept an
implementation. Actual business behavior, focus, contrast, responsive
states and owner approval remain separate. Future increments can add
geometry detection, target-to-DOM mapping, evidence validation and
more advanced perceptual comparison with explicit approval.
