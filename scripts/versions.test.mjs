import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

const exact = /^\d+\.\d+\.\d+$/;
const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const nvmrc = read(".nvmrc").trim();
const { engines } = JSON.parse(read("package.json"));
const lockedEngines = JSON.parse(read("package-lock.json")).packages[""].engines;

describe("Node version", () => {
  it("pins an exact release in .nvmrc, which CI and local development both read", () => {
    assert.match(nvmrc, exact);
  });
  it("matches .nvmrc in package.json engines", () => {
    assert.equal(engines.node, nvmrc);
  });
  it("matches .nvmrc in the lockfile, so npm ci and the pin agree", () => {
    assert.equal(lockedEngines?.node, nvmrc);
  });
  it("runs on the pinned release, so local checks match CI", () => {
    assert.equal(
      process.versions.node,
      nvmrc,
      `Node ${process.versions.node} is running, but .nvmrc pins ${nvmrc}. Run \`nvm install\`.`,
    );
  });
});

describe("GitHub Actions", () => {
  const workflows = new URL("../.github/workflows/", import.meta.url);
  const steps = readdirSync(workflows)
    .filter((name) => name.endsWith(".yml"))
    .flatMap((name) =>
      [...readFileSync(new URL(name, workflows), "utf8").matchAll(/uses:\s*(.+)/g)].map(
        ([, action]) => ({ name, action: action.trim() }),
      ),
    );

  it("finds the workflow steps it checks", () => {
    assert.ok(steps.length > 0);
  });
  it("pins every action to a commit, with its exact release beside it", () => {
    for (const { name, action } of steps) {
      assert.match(
        action,
        /^[\w.-]+\/[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/,
        `${name}: ${action}`,
      );
    }
  });
});
