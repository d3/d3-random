import {it} from "vitest";
import {mean, range, variance} from "d3-array";
import {randomBeta, randomLcg} from "d3-random";
import {assertInDelta} from "./asserts.js";

function dmean(alpha, beta) {
  return alpha / (alpha + beta);
}

function dvariance(alpha, beta) {
  return (alpha * beta) / Math.pow(alpha + beta, 2) / (alpha + beta + 1);
}

it("randomBeta(alpha, beta) returns random numbers with a mean of alpha / (alpha + beta)", () => {
  const r = randomBeta.source(randomLcg(0.8275880644751501));
  assertInDelta(mean(range(10000).map(r(1, 1))), dmean(1, 1), 0.05);
  assertInDelta(mean(range(10000).map(r(1, 2))), dmean(1, 2), 0.05);
  assertInDelta(mean(range(10000).map(r(2, 1))), dmean(2, 1), 0.05);
  assertInDelta(mean(range(10000).map(r(3, 4))), dmean(3, 4), 0.05);
  assertInDelta(mean(range(10000).map(r(0.5, 0.5))), dmean(0.5, 0.5), 0.05);
  assertInDelta(mean(range(10000).map(r(2.7, 0.3))), dmean(2.7, 0.3), 0.05);
});

it("randomBeta(alpha, beta) returns random numbers with a variance of (alpha * beta) / (alpha + beta)^2 / (alpha + beta + 1)", () => {
  const r = randomBeta.source(randomLcg(0.8272345925494458));
  assertInDelta(variance(range(10000).map(r(1, 1))), dvariance(1, 1), 0.05);
  assertInDelta(variance(range(10000).map(r(1, 2))), dvariance(1, 2), 0.05);
  assertInDelta(variance(range(10000).map(r(2, 1))), dvariance(2, 1), 0.05);
  assertInDelta(variance(range(10000).map(r(3, 4))), dvariance(3, 4), 0.05);
  assertInDelta(variance(range(10000).map(r(0.5, 0.5))), dvariance(0.5, 0.5), 0.05);
  assertInDelta(variance(range(10000).map(r(2.7, 0.3))), dvariance(2.7, 0.3), 0.05);
});

it("randomBeta preserves the relative mass at both ends for small shapes", () => {
  const r = randomBeta.source(randomLcg(0.42));
  for (const [a, b] of [[0.001, 0.001], [0.001, 0.003], [0.003, 0.001]]) {
    const samples = range(20000).map(r(a, b));
    assertInDelta(mean(samples), dmean(a, b), 0.02);
    assertInDelta(variance(samples), dvariance(a, b), 0.02);
  }
});

it("randomBeta compares tiny powers even when both logarithms overflow", () => {
  for (const [a, b, expected] of [[1, 2, 0], [2, 1, 1]]) {
    const sample = randomBeta.source(() => 0.5)(a * Number.MIN_VALUE, b * Number.MIN_VALUE);
    assertInDelta(sample(), expected, 0);
  }
});

it("randomBeta gives equal weights to equal draws even when both logs overflow", () => {
  const r = randomBeta.source(() => 0.5);
  assertInDelta(r(Number.MIN_VALUE, Number.MIN_VALUE)(), 0.5, 0);
});

it("randomBeta preserves representable probabilities below the normal range", () => {
  const r = randomBeta.source(() => 0.5);
  const a = Math.LN2 / 721, b = Math.LN2;
  assertInDelta(r(a, b)(), Math.exp(-720), 1e-322);
});
