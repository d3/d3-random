import defaultSource from "./defaultSource.js";

export default (function sourceRandomUniform(source) {
  function randomUniform(min, max) {
    min = min == null ? 0 : +min;
    max = max == null ? 1 : +max;
    if (arguments.length === 1) max = min, min = 0;
    var range = max - min;
    if (!Number.isFinite(range) && Number.isFinite(min) && Number.isFinite(max)) {
      // Interpolate between the endpoints without forming the overflowing span.
      return function() {
        var u = source();
        return (1 - u) * min + u * max;
      };
    }
    return function() {
      return source() * range + min;
    };
  }

  randomUniform.source = sourceRandomUniform;

  return randomUniform;
})(defaultSource);
