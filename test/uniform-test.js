import assert from "node:assert";
import {it} from "vitest";
import {mean, min, range} from "d3-array";
import {randomLcg, randomUniform} from "d3-random";
import {assertInDelta} from "./asserts.js";

it("randomUniform() returns random numbers with a mean of 0.5", () => {
  const r = randomUniform.source(randomLcg(0.5233099016390388));
  assertInDelta(mean(range(10000).map(r())), 0.5, 0.05);
});

it("randomUniform() returns random numbers within the range [0,1)", () => {
  const r = randomUniform.source(randomLcg(0.6458793845385908));
  assert(min(range(10000).map(r())) >= 0);
  assert(min(range(10000).map(r())) < 1);
});

it("randomUniform(max) returns random numbers with a mean of max / 2", () => {
  const r = randomUniform.source(randomLcg(0.678948531603278));
  assertInDelta(mean(range(10000).map(r(42))), 21, 0.5);
});

it("randomUniform(max) returns random numbers within the range [0,max)", () => {
  const r = randomUniform.source(randomLcg(0.48468185818988196));
  assert(min(range(10000).map(r(42))) >= 0);
  assert(min(range(10000).map(r(42))) < 42);
});

it("randomUniform(min, max) returns random numbers with a mean of (min + max) / 2", () => {
  const r = randomUniform.source(randomLcg(0.23751000425183233));
  assertInDelta(mean(range(10000).map(r(10, 42))), 26, 0.5);
});

it("randomUniform(min, max) returns random numbers within the range [min,max)", () => {
  const r = randomUniform.source(randomLcg(0.3607454145271254));
  assert(min(range(10000).map(r(10, 42))) >= 10);
  assert(min(range(10000).map(r(10, 42))) < 42);
});

it("randomUniform(min, max) samples finite opposite bounds even when their span overflows", () => {
  const bound = Number.MAX_VALUE;
  const inputs = [0, 0.125, 0.5, 0.875, 1 - Number.EPSILON / 2][Symbol.iterator]();
  const sample = randomUniform.source(() => inputs.next().value)(-bound, bound);
  assert.strictEqual(sample(), -bound);
  assert.strictEqual(sample(), -0.75 * bound);
  assert.strictEqual(sample(), 0);
  assert.strictEqual(sample(), 0.75 * bound);
  const last = sample();
  assert(last > 0 && last < bound);
});

it("randomUniform(min, max) preserves interpolation for asymmetric finite bounds", () => {
  const bound = Number.MAX_VALUE;
  const sample = randomUniform.source(() => 0.5)(-bound, bound / 2);
  assert.strictEqual(sample(), -bound / 4);
});
