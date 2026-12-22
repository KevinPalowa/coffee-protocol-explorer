/*
 * components/flow.js
 * Renders the animated brew-stage diagram and the brew-log table.
 * Defines three globals: window.BrewFlow, window.BrewLog and nothing else.
 * Plain ES5-safe JavaScript, no external libraries.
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

  // ---- stage geometry (SVG user units) -------------------------------------
  var VB_H = 300;
  var TILE = 104;
  var HALF = TILE / 2;
  var PAD_X = 34;
  var BASE_CY = 154;
  var LIFT = 28;
  var NAME_DY = 82;
  var DETAIL_DY = 101;

  // ---- node glyphs (44 x 44) -----------------------------------------------
  var ICONS = {
    kettle:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 34c0-8 5-13 12-13s12 5 12 13v2H10z"/>' +
      '<path d="M34 27c4-1 6-5 7-9"/>' +
      '<path d="M10 28c-4 0-6 4-5 8"/>' +
      '<path d="M19 21a3 3 0 0 1 6 0"/>' +
      '<path d="M8 38h28"/></g>',
    boiler:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 17h20v13a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"/>' +
      '<path d="M10 17h24"/>' +
      '<path d="M17 12c0-2 2-2 2-4s-2-2-2-4"/>' +
      '<path d="M25 12c0-2 2-2 2-4s-2-2-2-4"/>' +
      '<path d="M15 39c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0"/></g>',
    water:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 6c6 8 10 12 10 18a10 10 0 0 1-20 0c0-6 4-10 10-18z"/>' +
      '<path d="M17 26a5 5 0 0 0 5 5"/></g>',
    grounds:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<g transform="rotate(-24 16 16)"><ellipse cx="16" cy="16" rx="6.5" ry="9.5"/><path d="M16 8.5c2.5 4 2.5 11 0 15"/></g>' +
      '<g transform="rotate(24 29 28)"><ellipse cx="29" cy="28" rx="6.5" ry="9.5"/><path d="M29 20.5c-2.5 4-2.5 11 0 15"/></g></g>',
    filter:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M7 10h30L26 27h-8z"/>' +
      '<path d="M11 15h22"/>' +
      '<path d="M22 31v2.5"/>' +
      '<path d="M22 37.5v1.5"/></g>',
    cup:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M11 19h22v8a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z"/>' +
      '<path d="M33 22h1.5a4.5 4.5 0 0 1 0 9H33"/>' +
      '<path d="M7 40h30"/>' +
      '<path d="M17 14c-2-2 2-3 0-5s2-3 0-5"/>' +
      '<path d="M26 14c-2-2 2-3 0-5s2-3 0-5"/></g>',
    chamber:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M13 14h18l1 3v17a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5V17z"/>' +
      '<path d="M22 5v13"/>' +
      '<path d="M15 20h14"/>' +
      '<path d="M13 30c3-2 6 2 9 0s6 2 9 0"/></g>',
    portafilter:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 17h22v8a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z"/>' +
      '<path d="M8 17h26"/>' +
      '<rect x="31" y="19" width="11" height="5.5" rx="2.75"/>' +
      '<path d="M18 37v3M25 37v3"/></g>',
    basket:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 14h26l-4 20H13z"/>' +
      '<path d="M7 14h30"/>' +
      '<path d="M18 11a4 4 0 0 1 8 0"/>' +
      '<circle cx="18" cy="25" r="1.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="23" cy="28" r="1.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="26" cy="23" r="1.2" fill="currentColor" stroke="none"/></g>',
    generic:
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 6l13 7.5v15L22 36 9 28.5v-15z"/>' +
      '<circle cx="22" cy="21" r="4.5"/></g>'
  };

  var KINDS = {
    kettle: { cls: "sand", icon: "kettle", drop: "water", steam: true },
    boiler: { cls: "orange", icon: "boiler", drop: "amber", steam: true },
    water: { cls: "blue", icon: "water", drop: "water" },
    grounds: { cls: "latte", icon: "grounds", drop: "coffee" },
    filter: { cls: "green", icon: "filter", drop: "water" },
    cup: { cls: "cup", icon: "cup", drop: "coffee", steam: true },
    chamber: { cls: "violet", icon: "chamber", drop: "coffee" },
    portafilter: { cls: "rose", icon: "portafilter", drop: "coffee" },
    basket: { cls: "latte", icon: "basket", drop: "coffee" },
    generic: { cls: "card", icon: "generic", drop: "amber" }
  };

  var DROPS = {
    water: "#5b9fe0",
    coffee: "#b0623a",
    amber: "#e8a33a"
  };

  function kindOf(name) {
    var s = String(name || "").toLowerCase();
    if (/kettle|pour|jug/.test(s)) return "kettle";
    if (/boiler|stove|burner/.test(s)) return "boiler";
    if (/portafilter|group head/.test(s)) return "portafilter";
    if (/basket/.test(s)) return "basket";
    if (/filter|strainer|mesh|paper/.test(s)) return "filter";
    if (/press|jar|steep|chamber/.test(s) && !/top chamber/.test(s)) return "chamber";
    if (/carafe|cup|glass|mug|server|top chamber/.test(s)) return "cup";
    if (/water|ice/.test(s)) return "water";
    if (/grind|ground|coffee|bean|puck|dose/.test(s)) return "grounds";
    return "generic";
  }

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
    if (!(stepsLen > 1)) return 0;
    var r = Math.round((i / (stepsLen - 1)) * (nodeCount - 1));
    return Math.min(Math.max(r, 0), nodeCount - 1);
  }

  function clampActive(method, activeStepIndex) {
    var nodes = method && method.flow && method.flow.nodes;
    var steps = (method && method.steps) || [];
    if (!nodes || !nodes.length || !steps.length) return -1;
    var idx = typeof activeStepIndex === "number" ? activeStepIndex : 0;
    if (idx < 0 || idx >= steps.length) return -1;
    return computeActive(steps[idx], idx, steps.length, nodes.length);
  }

  function steamMarkup() {
    var y = -HALF - 6;
    return (
      '<g class="node-steam" aria-hidden="true">' +
      '<path class="steam" style="animation-delay:0s" d="M-12 ' + y + ' c-4 -6 4 -9 0 -15 c-4 -6 4 -9 0 -14"/>' +
      '<path class="steam" style="animation-delay:.8s" d="M0 ' + y + ' c-4 -6 4 -9 0 -15 c-4 -6 4 -9 0 -14"/>' +
      '<path class="steam" style="animation-delay:1.6s" d="M12 ' + y + ' c-4 -6 4 -9 0 -15 c-4 -6 4 -9 0 -14"/>' +
      "</g>"
    );
  }

  window.BrewFlow = {
    activeIndex: function (method, activeStepIndex) {
      return clampActive(method, activeStepIndex);
    },

    render: function (containerEl, method, activeStepIndex) {
      if (!containerEl) return;
      var nodes = method && method.flow && method.flow.nodes;
      if (!nodes || !nodes.length) {
        containerEl.innerHTML = "";
        return;
      }

      var n = nodes.length;
      var items = [];
      var i;
      for (i = 0; i < n; i++) items.push(norm(nodes[i]));

      var active = clampActive(method, activeStepIndex);
      var reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // illustrated apparatus scene, when one is registered for this method
      var scene = window.BREW_SCENES && method && window.BREW_SCENES[method.id];
      if (scene && typeof scene.render === "function") {
        containerEl.innerHTML =
          '<svg class="brew-flow brew-scene" xmlns="http://www.w3.org/2000/svg" viewBox="' +
          (scene.viewBox || "0 0 720 400") +
          '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
          esc(method.name) + ' brew process">' +
          scene.render(active, reduced) +
          "</svg>";
        return;
      }

      // fallback: generic node flow diagram
      var GAP = n >= 5 ? 50 : 72;
      var VB_W = 2 * PAD_X + TILE + (n - 1) * (TILE + GAP);
      var centers = [];
      for (i = 0; i < n; i++) {
        var p = n > 1 ? i / (n - 1) : 0.5;
        var cx = n > 1 ? PAD_X + HALF + i * (TILE + GAP) : VB_W / 2;
        var cy = BASE_CY - Math.sin(p * Math.PI) * LIFT;
        centers.push({ x: cx, y: cy });
      }

      // lanes between nodes
      var lanes = [];
      for (i = 0; i < n - 1; i++) {
        var a = centers[i];
        var b = centers[i + 1];
        var tip = b.x - HALF - 3;
        var base = tip - 9;
        var sx = a.x + HALF;
        var sy = a.y;
        var ex = base + 2;
        var ey = b.y;
        var dx = ex - sx;
        var c1x = sx + dx * 0.5;
        var c2x = ex - dx * 0.5;
        var d =
          "M " + sx.toFixed(1) + " " + sy.toFixed(1) +
          " C " + c1x.toFixed(1) + " " + sy.toFixed(1) +
          ", " + c2x.toFixed(1) + " " + ey.toFixed(1) +
          ", " + ex.toFixed(1) + " " + ey.toFixed(1);
        lanes.push({
          d: d,
          arrow: "M " + base.toFixed(1) + " " + (ey - 6).toFixed(1) +
            " L " + tip.toFixed(1) + " " + ey.toFixed(1) +
            " L " + base.toFixed(1) + " " + (ey + 6).toFixed(1) + " Z"
        });
      }

      var out = [];
      out.push(
        '<svg class="brew-flow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VB_W + " " + VB_H +
          '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Brew stage diagram">'
      );

      // lanes (under the nodes)
      for (i = 0; i < n - 1; i++) {
        var laneCls = "lane";
        var arrowCls = "lane-arrow";
        if (active > 0 && i < active - 1) {
          laneCls += " is-done";
          arrowCls += " is-done";
        } else if (active > 0 && i === active - 1) {
          laneCls += " is-live";
          arrowCls += " is-live";
        } else {
          laneCls += " is-ahead";
          arrowCls += " is-ahead";
        }
        out.push('<path class="' + laneCls + '" d="' + lanes[i].d + '"/>');
        out.push('<path class="' + arrowCls + '" d="' + lanes[i].arrow + '"/>');

        // droplets travelling the live lane
        if (active > 0 && i === active - 1 && !reduced) {
          var targetKind = kindOf(items[i + 1].name);
          var dropColor = DROPS[KINDS[targetKind].drop] || DROPS.amber;
          for (var k = 0; k < 3; k++) {
            var begin = (k * 0.5).toFixed(2) + "s";
            out.push(
              '<circle class="droplet" r="5.5" fill="' + dropColor + '" opacity="0">' +
                '<animateMotion dur="1.5s" begin="' + begin + '" repeatCount="indefinite" path="' + lanes[i].d + '"/>' +
                '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.8;1" dur="1.5s" begin="' + begin + '" repeatCount="indefinite"/>' +
              "</circle>"
            );
          }
        }
      }

      // nodes
      for (i = 0; i < n; i++) {
        var item = items[i];
        var kind = kindOf(item.name);
        var meta = KINDS[kind];
        var state = i < active ? "done" : i === active ? "active" : "upcoming";
        var c = centers[i];

        out.push(
          '<g class="node node--' + state + ' node--' + meta.cls + '" transform="translate(' +
            c.x.toFixed(1) + " " + c.y.toFixed(1) + ')">'
        );
        out.push('<g class="node__inner">');
        if (state === "active") {
          out.push('<rect class="node-ring" x="-60" y="-60" width="120" height="120" rx="32"/>');
        }
        out.push('<rect class="node-shadow" x="-48" y="-47" width="' + TILE + '" height="' + TILE + '" rx="26"/>');
        out.push('<rect class="node-tile tile--' + meta.cls + '" x="-' + HALF + '" y="-' + HALF + '" width="' + TILE + '" height="' + TILE + '" rx="26"/>');
        if (meta.steam && !reduced) out.push(steamMarkup());
        out.push('<g class="node-icon" transform="translate(-25 -25) scale(1.136)">' + ICONS[meta.icon] + "</g>");
        if (state === "done") {
          out.push(
            '<g class="node-check" transform="translate(40 -40)">' +
              '<circle r="12"/>' +
              '<path d="m-5 0.5 3.4 3.4L5.5 -3.5"/>' +
            "</g>"
          );
        }
        out.push('<text class="node-name" y="' + NAME_DY + '" text-anchor="middle">' + esc(item.name) + "</text>");
        if (item.detail) {
          out.push('<text class="node-detail" y="' + DETAIL_DY + '" text-anchor="middle">' + esc(item.detail) + "</text>");
        }
        out.push("</g></g>");
      }

      out.push("</svg>");
      containerEl.innerHTML = out.join("");
    }
  };

  window.BrewLog = {
    render: function (containerEl, method, activeStepIndex) {
      if (!containerEl) return;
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
      out.push('<table class="brew-log"><thead><tr>');
      out.push("<th>Time</th><th>From</th><th>To</th><th>Event</th><th class=\"c-amount\">Amount</th>");
      out.push("</tr></thead><tbody>");
      for (var i = 0; i < log.length; i++) {
        var e = log[i] || {};
        var rowCls = i < visible - 1 ? "is-done" : i === visible - 1 ? "is-live" : "is-ahead";
        out.push('<tr class="' + rowCls + '">');
        out.push('<td class="c-time">' + esc(e.time) + "</td>");
        out.push("<td>" + esc(e.from) + "</td>");
        out.push('<td class="c-to">' + esc(e.to) + "</td>");
        out.push('<td class="c-event">' + esc(e.event) + "</td>");
        out.push('<td class="c-amount">' + esc(e.amount) + "</td>");
        out.push("</tr>");
      }
      out.push("</tbody></table>");
      containerEl.innerHTML = out.join("");
    }
  };
})();
