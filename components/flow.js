/*
 * components/flow.js
 * Renders the brew-flow diagram and brew-log table for the brew protocol explorer.
 * Defines exactly two globals: window.BrewFlow and window.BrewLog. Nothing else.
 * Plain ES5-safe JavaScript, no external libraries, no DOM access outside the
 * container element passed in.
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

  var CHAR_W = 7.6;    // approximate advance width of the node-name mono glyph
  var DETAIL_W = 6.3;  // detail line is a smaller font
  var BOX_PAD_X = 16;
  var BOX_H = 54;
  var BOX_MIN_W = 84;
  var BOX_RX = 12;
  var GAP = 68;
  var PAD = 20;
  var SVG_H = 100;
  var DOT_R = 4;

  function norm(node) {
    if (node && typeof node === "object") {
      return { name: node.name || "", detail: node.detail || "" };
    }
    return { name: node == null ? "" : String(node), detail: "" };
  }

  function computeActive(step, i, stepsLen, nodeCount) {
    if (step && typeof step.stage === "number" && isFinite(step.stage)) {
      var s = Math.round(step.stage);
      return Math.min(Math.max(s, 0), nodeCount - 1);
    }
    if (!(stepsLen > 1)) {
      return 0;
    }
    var r = Math.round((i / (stepsLen - 1)) * (nodeCount - 1));
    return Math.min(Math.max(r, 0), nodeCount - 1);
  }

  window.BrewFlow = {
    render: function (containerEl, method, activeStepIndex) {
      if (!containerEl) {
        return;
      }
      var nodes = method && method.flow && method.flow.nodes;
      if (!nodes || !nodes.length) {
        containerEl.innerHTML = "";
        return;
      }

      var n = nodes.length;
      var items = [];
      var i;
      for (i = 0; i < n; i++) {
        items.push(norm(nodes[i]));
      }

      var steps = (method && method.steps) || [];
      var active = -1;
      if (steps.length) {
        var idx = typeof activeStepIndex === "number" ? activeStepIndex : 0;
        if (idx >= 0 && idx < steps.length) {
          active = computeActive(steps[idx], idx, steps.length, n);
        }
      }

      var widths = [];
      var boxLeft = [];
      var total = PAD;
      var cursor = PAD;
      for (i = 0; i < n; i++) {
        var nameW = items[i].name.length * CHAR_W + BOX_PAD_X * 2;
        var detW = items[i].detail ? items[i].detail.length * DETAIL_W + BOX_PAD_X * 2 : 0;
        var w = Math.max(nameW, detW, BOX_MIN_W);
        widths.push(w);
        boxLeft.push(cursor);
        cursor += w + GAP;
        total += w + GAP;
      }
      total = total - GAP + PAD;

      var cy = SVG_H / 2;
      var top = cy - BOX_H / 2;
      var reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      var out = [];
      out.push(
        '<svg class="brew-flow" xmlns="http://www.w3.org/2000/svg" ' +
          'viewBox="0 0 ' + total + ' ' + SVG_H + '" preserveAspectRatio="xMidYMid meet">'
      );

      for (i = 0; i < n - 1; i++) {
        var x1 = boxLeft[i] + widths[i];
        var x2 = boxLeft[i + 1];
        var cls = "edge";
        if (active > 0 && i < active) {
          cls += " is-done";
        }
        out.push(
          '<line class="' + cls + '" x1="' + x1 + '" y1="' + cy + '" x2="' + x2 + '" y2="' + cy + '"/>'
        );
        if (active > 0 && i < active) {
          var dotCls = "dot" + (i === active - 1 ? " dot--live" : "");
          out.push(
            '<circle class="' + dotCls + '" r="' + DOT_R + '" cx="' + x1 + '" cy="' + cy + '">'
          );
          if (!reduced) {
            out.push(
              '<animate attributeName="cx" values="' + x1 + ';' + x2 + '" dur="1.3s" begin="' +
                (i * 0.3) + 's" repeatCount="indefinite"/>'
            );
          }
          out.push("</circle>");
        }
      }

      for (i = 0; i < n; i++) {
        var boxCls = "node-box";
        var nameCls = "node-label";
        if (i < active) {
          boxCls += " is-done";
          nameCls += " is-done";
        } else if (i === active) {
          boxCls += " is-active";
          nameCls += " is-active";
        }
        var cx = boxLeft[i] + widths[i] / 2;
        out.push(
          '<rect class="' + boxCls + '" x="' + boxLeft[i] + '" y="' + top +
            '" width="' + widths[i] + '" height="' + BOX_H + '" rx="' + BOX_RX + '"/>'
        );
        if (items[i].detail) {
          out.push(
            '<text class="' + nameCls + '" x="' + cx + '" y="' + (cy - 3) + '" text-anchor="middle">' +
              esc(items[i].name) + "</text>"
          );
          out.push(
            '<text class="node-detail" x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle">' +
              esc(items[i].detail) + "</text>"
          );
        } else {
          out.push(
            '<text class="' + nameCls + '" x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle">' +
              esc(items[i].name) + "</text>"
          );
        }
      }

      out.push("</svg>");
      out.push(
        '<div class="flow-legend">' +
          '<span class="flow-legend__item"><span class="flow-legend__swatch flow-legend__swatch--done"></span>Complete</span>' +
          '<span class="flow-legend__item"><span class="flow-legend__swatch flow-legend__swatch--active"></span>Current stage</span>' +
          '<span class="flow-legend__item"><span class="flow-legend__swatch flow-legend__swatch--ahead"></span>Up next</span>' +
        "</div>"
      );

      containerEl.innerHTML = out.join("");
    }
  };

  window.BrewLog = {
    render: function (containerEl, method, activeStepIndex) {
      if (!containerEl) {
        return;
      }
      var log = method && method.log;
      if (!log || !log.length) {
        containerEl.innerHTML = "";
        return;
      }

      var steps = (method && method.steps) || [];
      var visible = log.length;
      if (steps.length) {
        var idx = typeof activeStepIndex === "number" ? activeStepIndex : 0;
        visible = Math.max(1, Math.round(((idx + 1) / steps.length) * log.length));
      }

      var out = [];
      out.push('<table class="brew-log">');
      out.push(
        "<thead><tr><th>TIME</th><th>FROM</th><th>TO</th><th>EVENT</th><th>AMOUNT</th></tr></thead>"
      );
      out.push("<tbody>");
      for (var i = 0; i < log.length; i++) {
        var e = log[i] || {};
        var rowCls = "";
        if (i === visible - 1) {
          rowCls = "is-live";
        } else if (i > visible - 1) {
          rowCls = "is-ahead";
        }
        out.push('<tr class="' + rowCls + '">');
        out.push("<td>" + esc(e.time) + "</td>");
        out.push("<td>" + esc(e.from) + "</td>");
        out.push("<td>" + esc(e.to) + "</td>");
        out.push('<td class="is-event">' + esc(e.event) + "</td>");
        out.push("<td>" + esc(e.amount) + "</td>");
        out.push("</tr>");
      }
      out.push("</tbody></table>");
      containerEl.innerHTML = out.join("");
    }
  };
})();
