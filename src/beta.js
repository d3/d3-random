import defaultSource from "./defaultSource.js";
import gamma from "./gamma.js";

export default (function sourceRandomBeta(source) {
  var G = gamma.source(source);

  function randomBeta(alpha, beta) {
    if (alpha > 0 && alpha < 1 && beta > 0 && beta < 1) {
      // Combine the power factors of the two gamma draws in log space so
      // they cannot both underflow before taking the ratio.
      var A = G(+alpha + 1), B = G(+beta + 1), m = Math.min(alpha, beta);
      return function() {
        var x = A(), u = Math.log(source()) * (m / alpha),
            y = B(), v = Math.log(source()) * (m / beta);
        if (x === 0 || u === -Infinity) return 0;
        if (y === 0) return 1;
        if (u < v) x *= Math.exp((u - v) / m);
        else y *= Math.exp((v - u) / m);
        return x / (x + y);
      };
    }
    var X = G(alpha),
        Y = G(beta);
    return function() {
      var x = X();
      return x === 0 ? 0 : x / (x + Y());
    };
  }

  randomBeta.source = sourceRandomBeta;

  return randomBeta;
})(defaultSource);
