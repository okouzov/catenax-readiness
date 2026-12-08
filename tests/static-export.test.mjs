import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("exports both GitHub Pages routes with the repository base path", async () => {
  const [landing, submissions] = await Promise.all([
    readFile(new URL("out/index.html", root), "utf8"),
    readFile(new URL("out/submissions/index.html", root), "utf8"),
  ]);

  assert.match(landing, /Your route into Europe/i);
  assert.match(landing, /\/catenax-readiness\/_next\//);
  assert.match(landing, /\/catenax-readiness\/gate-logo-transparent\.png/);
  assert.match(landing, /\/catenax-readiness\/catena-x-transparent\.png/);
  assert.match(landing, /\/catenax-readiness\/submissions/);
  assert.match(landing, /https:\/\/www\.gate-ai\.eu\/en\/privacy-policy\//);
  assert.match(
    landing,
    /https:\/\/okouzov\.github\.io\/catenax-readiness\/og\.png/,
  );

  assert.match(submissions, /Review submitted interest/i);
  assert.match(submissions, /\/catenax-readiness\/gate-logo-white-transparent\.png/);
  assert.match(submissions, /\/catenax-readiness\/catena-x-logo-white-transparent\.png/);
  assert.match(submissions, /\/catenax-readiness\/_next\//);
});

test("distinguishes the closed accelerator from a general GATE enquiry", async () => {
  const landing = await readFile(new URL("out/index.html", root), "utf8");
  assert.match(landing, /2026 Data Space Accelerator: applications closed/);
  assert.match(landing, /General Catena-X enquiry/);
  assert.match(landing, /not an application to the Data Space Accelerator/);
  assert.match(landing, /https:\/\/innovationamp\.eu\/en\/easy-application\//);
  assert.match(landing, /https:\/\/catena-x\.net\/ecosystem\/onboarding\//);
  for (const field of ["employees", "annualRevenue", "focusArea"]) {
    assert.match(landing, new RegExp(`<select(?=[^>]*name="${field}")(?=[^>]*required)[^>]*>`));
  }
  assert.doesNotMatch(landing, /fully EU-funded|€20–25K|€30,000|Initial eligibility snapshot|Application Pack/i);
});
