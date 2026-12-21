import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
