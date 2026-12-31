import defaultSource from "./defaultSource.js";
import gamma from "./gamma.js";

export default (function sourceRandomBeta(source) {
  var G = gamma.source(source);

  function randomBeta(alpha, beta) {
    alpha = +alpha, beta = +beta;
    // For small shapes, both gamma draws can underflow to zero. Use
    // Jöhnk's rejection sampler and normalize in log space instead.
    if (alpha > 0 && beta > 0 && alpha + beta <= 1) {
      return function() {
        do {
          var u = Math.log1p(-source()),
              v = Math.log1p(-source()),
              x = u / alpha,
              y = v / beta;
        } while (Math.exp(x) + Math.exp(y) > 1);
        // Scale before subtracting if both log weights overflow.
        var d = x - y;
        if (x === -Infinity && y === -Infinity) {
          d = alpha < beta ? (u - v * (alpha / beta)) / alpha : (u * (beta / alpha) - v) / beta;
        }
        // Keep the exponential bounded even for very unequal weights.
        var w = Math.exp(-Math.abs(d));
        return (d < 0 ? w : 1) / (1 + w);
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
