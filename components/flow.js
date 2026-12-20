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

  // Layout constants for the SVG flow diagram (mono font is ~12px).
  var CHAR_W = 7.6;    // approximate advance width of one mono glyph
  var BOX_PAD_X = 18;  // horizontal padding inside each rounded box
  var BOX_H = 46;      // box height
  var BOX_MIN_W = 72;  // minimum box width
  var BOX_RX = 12;     // corner radius
  var GAP = 64;        // gap between boxes (space for the edge)
  var PAD = 20;        // outer padding left/right
  var SVG_H = 90;      // viewBox height
  var DOT_R = 4;       // animated dot radius

  // Resolve the active node index for a given step.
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
      var i;

      // Active node comes from the active step (stage if set, else mapped).
      var steps = (method && method.steps) || [];
      var active = -1;
      if (steps.length) {
        var idx = activeStepIndex;
        if (typeof idx !== "number") {
          idx = 0;
        }
        if (idx >= 0 && idx < steps.length) {
          active = computeActive(steps[idx], idx, steps.length, n);
        }
      }

      // Widths and horizontal layout.
      var widths = [];
      var boxLeft = [];
      var total = PAD;
      var cursor = PAD;
      for (i = 0; i < n; i++) {
        var w = String(nodes[i] == null ? "" : nodes[i]).length * CHAR_W + BOX_PAD_X * 2;
        if (w < BOX_MIN_W) {
          w = BOX_MIN_W;
        }
        widths.push(w);
        boxLeft.push(cursor);
        cursor += w + GAP;
        total += w + GAP;
      }
      total = total - GAP + PAD;

      var cy = SVG_H / 2;
      var top = cy - BOX_H / 2;
      var out = [];

      out.push(
        '<svg class="brew-flow" xmlns="http://www.w3.org/2000/svg" ' +
          'viewBox="0 0 ' + total + ' ' + SVG_H + '" preserveAspectRatio="xMidYMid meet">'
      );

      // Edges between consecutive nodes; the edge into the active node is highlighted.
      for (i = 0; i < n - 1; i++) {
        var x1 = boxLeft[i] + widths[i];
        var x2 = boxLeft[i + 1];
        var edgeCls = "edge";
        if (i === active - 1) {
          edgeCls += " is-active";
        }
        out.push(
          '<line class="' + edgeCls + '" x1="' + x1 + '" y1="' + cy +
            '" x2="' + x2 + '" y2="' + cy + '"/>'
        );
      }

      // Boxes and labels.
      for (i = 0; i < n; i++) {
        var boxCls = "node-box";
        var lblCls = "node-label";
        if (i === active) {
          boxCls += " is-active";
          lblCls += " is-active";
        }
        var cx = boxLeft[i] + widths[i] / 2;
        out.push(
          '<rect class="' + boxCls + '" x="' + boxLeft[i] + '" y="' + top +
            '" width="' + widths[i] + '" height="' + BOX_H + '" rx="' + BOX_RX + '"/>'
        );
        out.push(
          '<text class="' + lblCls + '" x="' + cx + '" y="' + (cy + 4) +
            '" text-anchor="middle">' + esc(nodes[i]) + '</text>'
        );
      }

      // Dot travelling along the active edge toward the active node.
      if (active > 0) {
        var reduced =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var dx1 = boxLeft[active - 1] + widths[active - 1];
        var dx2 = boxLeft[active];
        out.push(
          '<circle class="dot" r="' + DOT_R + '" cx="' + dx1 + '" cy="' + cy + '">'
        );
        if (!reduced) {
          out.push(
            '<animate attributeName="cx" values="' + dx1 + ';' + dx2 +
              '" dur="1.2s" repeatCount="indefinite"/>'
          );
        }
        out.push("</circle>");
      }

      out.push("</svg>");
      containerEl.innerHTML = out.join("");
    }
  };

  window.BrewLog = {
    render: function (containerEl, method) {
      if (!containerEl) {
        return;
      }
      var log = method && method.log;
      if (!log || !log.length) {
        containerEl.innerHTML = "";
        return;
      }

      var out = [];
      out.push('<table class="brew-log">');
      out.push(
        "<thead><tr><th>TIME</th><th>FROM</th><th>TO</th><th>EVENT</th><th>AMOUNT</th></tr></thead>"
      );
      out.push("<tbody>");
      for (var i = 0; i < log.length; i++) {
        var e = log[i] || {};
        out.push("<tr>");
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
