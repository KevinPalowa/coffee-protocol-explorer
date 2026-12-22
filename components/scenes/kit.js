/*
 * components/scenes/kit.js
 * Shared helpers for the illustrated brew scenes (window.BrewSceneKit).
 * Scenes draw into a 720 x 400 SVG viewBox and register themselves as:
 *   window.BREW_SCENES["<method-id>"] = { label, viewBox, render(active, reduced) }
 * `active` is the index of the active stage in method.flow.nodes.
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function partClass(i, active) {
    return "sc-part " + (i < active ? "is-done" : i === active ? "is-active" : "is-ahead");
  }

  /* <g> wrapper for an apparatus part tied to flow.nodes[i] */
  function part(i, active) {
    return '<g class="' + partClass(i, active) + '" data-part="' + i + '">';
  }

  /* Soft pulsing halo behind the active part. Draw BEFORE the apparatus. */
  function halo(cx, cy, rx, ry) {
    return '<ellipse class="sc-halo" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>';
  }

  /*
   * Travelling droplets along an SVG path.
   * opts: { color: "water"|"coffee"|"coffee2"|"crema"|"amber"|"milk", r: 4.5, count: 3, dur: 1.5, reduced: bool }
   */
  function drops(d, opts) {
    opts = opts || {};
    if (opts.reduced) return "";
    var color = "var(--sc-" + (opts.color || "water") + ")";
    var r = opts.r || 4.5;
    var count = opts.count || 3;
    var dur = opts.dur || 1.5;
    var out = "";
    for (var k = 0; k < count; k++) {
      var begin = ((k * dur) / count).toFixed(2) + "s";
      out +=
        '<circle class="sc-drop" r="' + r + '" fill="' + color + '" opacity="0">' +
          '<animateMotion dur="' + dur + 's" begin="' + begin + '" repeatCount="indefinite" path="' + d + '"/>' +
          '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="' + dur + 's" begin="' + begin + '" repeatCount="indefinite"/>' +
        "</circle>";
    }
    return out;
  }

  /*
   * Flowing stream along a path (animated dashes moving forward).
   * opts: { color, width: 5, dur: 0.8, reduced: bool }
   */
  function stream(d, opts) {
    opts = opts || {};
    var color = "var(--sc-" + (opts.color || "water") + ")";
    var w = opts.width || 5;
    var dur = opts.dur || 0.8;
    var dash = Math.max(4, w * 1.6);
    var gap = Math.max(4, 24 - dash);
    if (opts.reduced) {
      return (
        '<path class="sc-stream is-static" d="' + d + '" fill="none" stroke="' + color +
        '" stroke-width="' + w + '" stroke-linecap="round"/>'
      );
    }
    return (
      '<path class="sc-stream" d="' + d + '" fill="none" stroke="' + color +
      '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' +
      dash.toFixed(1) + " " + gap.toFixed(1) + '" style="animation-duration:' + dur + 's"/>'
    );
  }

  /* Rising steam wisps above (x, y). opts: { reduced, scale, color } */
  function steam(x, y, opts) {
    opts = opts || {};
    if (opts.reduced) return "";
    var color = opts.color || "var(--sc-steam)";
    var scale = opts.scale || 1;
    var out =
      '<g class="sc-steam" transform="translate(' + x + " " + y + ") scale(" + scale +
      ')" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linecap="round">';
    for (var k = 0; k < 3; k++) {
      var dx = (k - 1) * 11;
      out +=
        '<path class="sc-steam__wisp" style="animation-delay:' + (k * 0.55).toFixed(2) +
        's" d="M' + dx + ' 0 c-4 -6 4 -10 0 -16 c-4 -6 4 -10 0 -16"/>';
    }
    return out + "</g>";
  }

  /*
   * Stage label pill. state: "done" | "active" | "ahead".
   * opts: { anchor: "start"|"middle"|"end" (default middle), size: 12.5 }
   */
  function label(x, y, text, state, opts) {
    opts = opts || {};
    var fs = opts.size || 12.5;
    var padX = 10;
    var h = 25;
    var checkW = state === "done" ? 15 : 0;
    var w = Math.max(opts.minW || 0, String(text).length * fs * 0.61 + padX * 2 + checkW);
    var x0 = opts.anchor === "start" ? x : opts.anchor === "end" ? x - w : x - w / 2;
    var out = '<g class="sc-label sc-label--' + state + '" transform="translate(' + x0.toFixed(1) + " " + (y - h / 2).toFixed(1) + ')">';
    out += '<rect class="sc-label__bg" x="0" y="0" width="' + w.toFixed(1) + '" height="' + h + '" rx="12.5"/>';
    if (state === "done") {
      out += '<path class="sc-label__check" d="M' + padX + ' 13 l3.2 3.2 l6 -6.6"/>';
    }
    out += '<text class="sc-label__text" x="' + (padX + checkW).toFixed(1) + '" y="16.5">' + esc(text) + "</text></g>";
    return out;
  }

  /* Thin dashed leader line from a label to a part. */
  function leader(d) {
    return '<path class="sc-leader" d="' + d + '"/>';
  }

  window.BrewSceneKit = {
    esc: esc,
    part: part,
    partClass: partClass,
    halo: halo,
    drops: drops,
    stream: stream,
    steam: steam,
    label: label,
    leader: leader
  };
})();
