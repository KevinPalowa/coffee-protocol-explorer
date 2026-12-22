/*
 * components/scenes/espresso.js — espresso machine apparatus.
 * flow.nodes: [Boiler, Puck, Portafilter, Cup]
 */
(function () {
  "use strict";

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var out = [];
    var i;
    var mono = 'font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-weight="800"';

    function inkW(w) {
      return 'stroke="var(--sc-line)" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"';
    }
    var ink = inkW(2.4);
    function st(n) { return n < active ? "done" : n === active ? "active" : "ahead"; }
    function fx(n) { return (Math.round(n * 10) / 10).toFixed(1); }
    function T(x, y, s, size, fill, anchor, ls, op) {
      return '<text x="' + x + '" y="' + y + '" ' + mono + ' font-size="' + size + '" fill="' + fill + '"' +
        (anchor ? ' text-anchor="' + anchor + '"' : "") +
        (ls ? ' letter-spacing="' + ls + '"' : "") +
        (op ? ' opacity="' + op + '"' : "") + ">" + s + "</text>";
    }

    // shared geometry
    var CUP_C = "M 296 310 L 302 336 C 303 343 308 347 315 347 H 337 C 344 347 349 343 350 336 L 356 310 Z";
    var PUCK_OUT = "M 527 105 L 527 142 C 527 154 535 160 547 160 H 573 C 585 160 593 154 593 142 L 593 105 Z";
    var PUCK_IN = "M 534 105 L 534 140 C 534 149 540 153 549 153 H 571 C 580 153 586 149 586 140 L 586 105 Z";

    out.push('<defs>' +
      '<clipPath id="espresso-cup-clip"><path d="' + CUP_C + '"/></clipPath>' +
      '<clipPath id="espresso-puck-clip"><path d="' + PUCK_IN + '"/></clipPath>' +
      '<clipPath id="espresso-sight-clip"><rect x="362" y="102" width="24" height="152" rx="12"/></clipPath>' +
      '</defs>');

    // ---- halos behind the active part ---------------------------------------
    if (active === 0) out.push(K.halo(238, 212, 200, 162));
    if (active === 1) out.push(K.halo(560, 112, 82, 82));
    if (active === 2) out.push(K.halo(346, 260, 152, 60));
    if (active === 3) out.push(K.halo(326, 326, 92, 52));

    // ---- part 0: machine body, boiler gauge, steam wand, drip tray ----------
    out.push(K.part(0, active));

    // body + warming tray + cup rail
    out.push('<rect x="60" y="64" width="356" height="292" rx="26" fill="var(--sc-paper)" ' + inkW(2.6) + '/>');
    out.push('<rect x="52" y="52" width="372" height="20" rx="10" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<path d="M 68 44 H 408 M 68 44 V 54 M 238 44 V 53 M 408 44 V 54" fill="none" ' + inkW(2.2) + '/>');

    // pressure gauge (0 - 15 bar, amber arc up to 9 bar)
    var GX = 148, GY = 146, R_ARC = 27.5;
    function ga(v) { return (210 - v * 16) * Math.PI / 180; }
    function gpx(a, r) { return fx(GX + Math.cos(a) * r); }
    function gpy(a, r) { return fx(GY - Math.sin(a) * r); }
    var a0 = ga(0), a9 = ga(9), a15 = ga(15);
    var arcAll = "M " + gpx(a0, R_ARC) + " " + gpy(a0, R_ARC) + " A " + R_ARC + " " + R_ARC + " 0 1 1 " + gpx(a15, R_ARC) + " " + gpy(a15, R_ARC);
    var arc9 = "M " + gpx(a0, R_ARC) + " " + gpy(a0, R_ARC) + " A " + R_ARC + " " + R_ARC + " 0 0 1 " + gpx(a9, R_ARC) + " " + gpy(a9, R_ARC);
    var ticks = "";
    for (i = 0; i <= 15; i++) {
      var td = ga(i);
      var major = i % 3 === 0;
      var tr1 = major ? 31 : 34;
      ticks += '<path d="M ' + gpx(td, tr1) + ' ' + gpy(td, tr1) + ' L ' + gpx(td, 37.4) + ' ' + gpy(td, 37.4) +
        '" fill="none" stroke="var(--sc-line)" stroke-width="' + (major ? "2.2" : "1.4") +
        '" stroke-linecap="round" opacity="' + (major ? ".85" : ".5") + '"/>';
    }
    var bars = active === 1 ? 0 : 9;
    var na = ga(bars);
    var nx1 = gpx(na, -7.5), ny1 = gpy(na, -7.5), nx2 = gpx(na, 28.5), ny2 = gpy(na, 28.5);

    if (active === 0) {
      out.push('<circle cx="148" cy="146" r="52.5" fill="none" stroke="var(--sc-flame)" stroke-width="2.6" stroke-dasharray="5 7" stroke-linecap="round"' +
        (reduced ? "" : ' class="sc-blink"') + '/>');
    }
    out.push('<circle cx="148" cy="146" r="46" fill="var(--sc-metal-2)" ' + inkW(2.6) + '/>');
    out.push('<circle cx="148" cy="146" r="38.5" fill="var(--sc-paper)" ' + inkW(2.2) + '/>');
    out.push('<path d="' + arcAll + '" fill="none" stroke="var(--sc-line)" stroke-width="5" stroke-linecap="round" opacity=".15"/>');
    out.push('<path d="' + arc9 + '" fill="none" stroke="var(--sc-amber)" stroke-width="5" stroke-linecap="round"/>');
    out.push(ticks);
    out.push(T(148, 177, "9 bar", 10, "var(--sc-line)", "middle", ".4"));
    out.push('<path d="M ' + nx1 + ' ' + ny1 + ' L ' + nx2 + ' ' + ny2 + '" fill="none" stroke="var(--sc-line)" stroke-width="5.2" stroke-linecap="round"/>');
    out.push('<path d="M ' + nx1 + ' ' + ny1 + ' L ' + nx2 + ' ' + ny2 + '" fill="none" stroke="var(--sc-flame)" stroke-width="2.4" stroke-linecap="round"/>');
    out.push('<circle cx="148" cy="146" r="5.2" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
    out.push('<circle cx="148" cy="146" r="1.7" fill="var(--sc-line)"/>');

    // PID display
    out.push('<rect x="214" y="82" width="132" height="40" rx="10" fill="var(--sc-line)" ' + inkW(2.2) + '/>');
    out.push(T(226, 95, "BOILER", 6.8, "var(--sc-paper)", null, "1.1", ".65"));
    out.push(T(226, 114, "92\u00B0C", 15.5, "var(--sc-paper)"));
    out.push(T(334, 114, bars + " BAR", 10.5, "var(--sc-paper)", "end"));

    // indicator lamps (power / heat / pump)
    var powerOn = true, heatOn = active !== 2, pumpOn = active === 2;
    function lamp(cx, on, color, pulse) {
      var g = "";
      if (pulse) {
        g += '<circle cx="' + cx + '" cy="146" r="12.5" fill="none" stroke="var(--sc-flame)" stroke-width="2.2"' +
          (reduced ? "" : ' class="sc-blink"') + '/>';
      }
      g += '<circle cx="' + cx + '" cy="146" r="8.5" fill="' + (on ? color : "var(--sc-paper)") + '" ' + inkW(2) + '/>';
      if (on) g += '<circle cx="' + (cx - 2.6) + '" cy="143.4" r="2.6" fill="var(--sc-paper)" opacity=".6"/>';
      return g;
    }
    out.push('<rect x="214" y="128" width="132" height="36" rx="18" fill="var(--sc-paper-2)" ' + inkW(2.2) + '/>');
    out.push(lamp(240, powerOn, "var(--sc-green)", false));
    out.push(lamp(280, heatOn, "var(--sc-flame-2)", active === 0));
    out.push(lamp(320, pumpOn, "var(--sc-flame-2)", active === 2));
    out.push(T(240, 178.5, "PWR", 7, "var(--sc-line)", "middle", ".9", ".72"));
    out.push(T(280, 178.5, "HEAT", 7, "var(--sc-line)", "middle", ".9", ".72"));
    out.push(T(320, 178.5, "PUMP", 7, "var(--sc-line)", "middle", ".9", ".72"));

    // boiler sight glass
    out.push('<rect x="358" y="92" width="32" height="16" rx="5" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
    out.push('<rect x="362" y="102" width="24" height="152" rx="12" fill="var(--sc-glass)" ' + inkW(2.2) + '/>');
    out.push('<g clip-path="url(#espresso-sight-clip)">' +
      '<rect x="364" y="134" width="20" height="122" fill="var(--sc-water)"/>' +
      '<rect x="364" y="134" width="20" height="4.5" fill="var(--sc-water-soft)"/>' +
      '<rect x="367" y="140" width="3.6" height="104" rx="1.8" fill="var(--sc-paper)" opacity=".5"/>' +
      '</g>');
    out.push('<rect x="358" y="250" width="32" height="17" rx="5" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
    out.push('<path d="M 392 138 H 400 M 392 172 H 400 M 392 206 H 398 M 392 240 H 398" fill="none" ' + inkW(2) + ' opacity=".35"/>');
    if (active === 0 && !reduced) {
      var sb = [[370, 242, 2.6, 0], [377, 228, 2, 0.6], [371, 212, 2.2, 1.2], [376, 196, 1.8, 0.3]];
      for (i = 0; i < sb.length; i++) {
        out.push('<circle class="sc-bubble" cx="' + sb[i][0] + '" cy="' + sb[i][1] + '" r="' + sb[i][2] + '" style="animation-delay:' + sb[i][3] + 's"/>');
      }
    }

    // steam knob, vent slats, nameplate
    out.push('<circle cx="112" cy="254" r="18" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<circle cx="112" cy="254" r="11.5" fill="var(--sc-metal)" ' + inkW(2.2) + '/>');
    out.push('<path d="M 112 254 L 117 247" fill="none" ' + inkW(2.6) + '/>');
    out.push('<path d="M 88 302 H 136 M 88 311 H 136 M 88 320 H 136 M 88 329 H 136" fill="none" ' + inkW(2.4) + ' opacity=".28"/>');
    out.push('<rect x="168" y="300" width="88" height="24" rx="12" fill="var(--sc-paper-2)" ' + inkW(2.2) + '/>');
    out.push(T(212, 315.4, "ESPRESSO", 8, "var(--sc-line)", "middle", ".9"));

    // steam wand
    out.push('<path d="M 60 268 C 42 264 30 278 28 300 L 28 315" fill="none" stroke="var(--sc-line)" stroke-width="8" stroke-linecap="round"/>');
    out.push('<path d="M 60 268 C 42 264 30 278 28 300 L 28 315" fill="none" stroke="var(--sc-metal)" stroke-width="3.8" stroke-linecap="round"/>');
    out.push('<circle cx="60" cy="268" r="8" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<circle cx="28" cy="318" r="5" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
    if (active === 0) out.push(K.steam(28, 307, { reduced: reduced, scale: 0.68 }));

    // group head mounted on the body
    out.push('<rect x="270" y="190" width="112" height="19" rx="8" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<circle cx="281" cy="199.5" r="2.8" fill="var(--sc-paper)" ' + inkW(1.8) + '/>');
    out.push('<circle cx="371" cy="199.5" r="2.8" fill="var(--sc-paper)" ' + inkW(1.8) + '/>');
    out.push('<rect x="266" y="203" width="120" height="28" rx="10" fill="var(--sc-metal)" ' + inkW(2.6) + '/>');
    out.push('<path d="M 278 213 H 298 M 278 220 H 288" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>');
    out.push('<path d="M 371 211 V 223" fill="none" ' + inkW(2.2) + ' opacity=".18"/>');
    out.push('<rect x="282" y="229" width="88" height="8" rx="3.5" fill="var(--sc-line)"/>');

    // drip tray with grate
    out.push('<rect x="96" y="356" width="340" height="18" rx="8" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<rect x="104" y="349" width="324" height="12" rx="6" fill="var(--sc-metal)" ' + ink + '/>');
    var slots = "";
    for (i = 122; i <= 410; i += 24) slots += "M " + i + " 353 V 357.5 ";
    out.push('<path d="' + slots.replace(/\s+$/, "") + '" fill="none" ' + inkW(2.2) + ' opacity=".45"/>');
    out.push('</g>');

    // ---- part 1: puck cutaway (detail callout) ------------------------------
    out.push(K.part(1, active));
    out.push('<circle cx="560" cy="112" r="67" fill="var(--sc-paper-2)" fill-opacity=".55" stroke="var(--sc-glass-line)" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/>');
    out.push('<path d="' + PUCK_OUT + '" fill="var(--sc-metal)"/>');
    out.push('<path d="' + PUCK_IN + '" fill="var(--sc-coffee)"/>');
    out.push('<g clip-path="url(#espresso-puck-clip)">');
    out.push('<rect x="534" y="105" width="52" height="7" fill="var(--sc-coffee2)"/>');
    var speckles = [
      [541, 118, 1.4, "coffee2"], [549, 121, 1.1, "line"], [558, 117, 1.3, "crema"], [566, 122, 1.5, "coffee2"],
      [575, 118, 1.2, "line"], [580, 125, 1.3, "coffee2"], [540, 128, 1.2, "crema"], [548, 133, 1.5, "coffee2"],
      [557, 129, 1.1, "line"], [566, 134, 1.3, "coffee2"], [575, 131, 1.4, "crema"], [542, 139, 1.3, "coffee2"],
      [552, 142, 1.2, "line"], [561, 139, 1.5, "coffee2"], [571, 143, 1.2, "crema"], [579, 139, 1.2, "coffee2"],
      [551, 148, 1.2, "coffee2"], [562, 148, 1.1, "line"], [572, 148, 1.3, "coffee2"]
    ];
    for (i = 0; i < speckles.length; i++) {
      var sp = speckles[i];
      out.push('<circle cx="' + sp[0] + '" cy="' + sp[1] + '" r="' + sp[2] + '" fill="var(--sc-' + sp[3] + ')" opacity=".85"/>');
    }
    if (active === 2) {
      // hot water wets the puck during extraction
      out.push('<rect x="534" y="110" width="52" height="44" fill="var(--sc-water)" opacity=".18"/>');
      out.push('<rect x="534" y="105" width="52" height="6" fill="var(--sc-water)"/>');
      out.push('<path d="M 539 107.6 H 561" fill="none" stroke="var(--sc-paper)" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>');
    }
    out.push('</g>');
    out.push('<path d="' + PUCK_OUT + '" fill="none" ' + inkW(2.2) + '/>');
    out.push('<path d="' + PUCK_IN + '" fill="none" ' + inkW(2.2) + '/>');
    out.push('<path d="M 529 128 L 532.5 123 M 529 138 L 532.5 133 M 587.5 123 L 591 128 M 587.5 133 L 591 138" fill="none" ' + inkW(1.6) + ' opacity=".35"/>');
    out.push('<rect x="520" y="96" width="80" height="10" rx="5" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
    out.push('<path d="M 527 101 H 540" fill="none" stroke="var(--sc-paper)" stroke-width="2" stroke-linecap="round" opacity=".55"/>');
    if (active === 1) {
      // tamper presses the bed while tamping; at rest it hovers, under reduced motion it sits pressed
      out.push(reduced ? '<g transform="translate(0 14)">' : '<g class="sc-press">');
      out.push('<circle cx="560" cy="59" r="12" fill="var(--sc-wood)" ' + inkW(2.2) + '/>');
      out.push('<path d="M 553 55 Q 555 50 560 50" fill="none" stroke="var(--sc-paper)" stroke-width="2" stroke-linecap="round" opacity=".55"/>');
      out.push('<rect x="553" y="69" width="14" height="14" rx="3" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
      out.push('<rect x="532" y="81" width="56" height="10" rx="4.5" fill="var(--sc-metal-2)" ' + inkW(2.2) + '/>');
      out.push('<path d="M 539 86 H 553" fill="none" stroke="var(--sc-paper)" stroke-width="2" stroke-linecap="round" opacity=".55"/>');
      out.push('</g>');
    }
    out.push('</g>');

    // ---- part 2: portafilter locked under the group head --------------------
    out.push(K.part(2, active));
    // wooden handle
    out.push('<path d="M 402 241 C 430 239 458 244 476 249 C 485 251 486 261 477 264 C 458 268 430 269 402 265 Z" fill="var(--sc-wood)" ' + ink + '/>');
    out.push('<path d="M 416 249.5 C 434 247.5 454 251 470 255" fill="none" stroke="var(--sc-wood-2)" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>');
    // locking flange
    out.push('<rect x="252" y="236" width="148" height="12" rx="6" fill="var(--sc-metal-2)" ' + ink + '/>');
    // basket bowl
    out.push('<path d="M 276 248 L 276 255 C 276 265 286 271 298 271 H 354 C 366 271 376 265 376 255 L 376 248 Z" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<path d="M 287 255 V 261" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>');
    out.push('<path d="M 365 254 C 366 260 362 264 356 266" fill="none" ' + inkW(2.2) + ' opacity=".2"/>');
    // handle ferrule
    out.push('<rect x="390" y="238" width="18" height="22" rx="5" fill="var(--sc-metal-2)" ' + ink + '/>');
    // spout manifold + twin spouts
    out.push('<rect x="296" y="265" width="60" height="11" rx="5.5" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M 310 276 H 322 L 319 292 Q 316 296 313 292 Z" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M 330 276 H 342 L 339 292 Q 336 296 333 292 Z" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('</g>');

    // ---- part 3: demitasse cup on the drip tray ------------------------------
    out.push(K.part(3, active));
    var cupL = active === 3 ? 313.5 : active === 2 ? 322 : 0;
    var cremaT = active === 3 ? 5.5 : 4.5;
    // foot + handle (behind the bowl)
    out.push('<rect x="309" y="345" width="34" height="6" rx="3" fill="var(--sc-paper-2)" ' + inkW(2.2) + '/>');
    out.push('<path d="M 354 318 C 382 314 384 342 350 338" fill="none" stroke="var(--sc-line)" stroke-width="8.2" stroke-linecap="round"/>');
    out.push('<path d="M 354 318 C 382 314 384 342 350 338" fill="none" stroke="var(--sc-paper)" stroke-width="4" stroke-linecap="round"/>');
    // cup silhouette, glaze stripe and highlight
    out.push('<path d="' + CUP_C + '" fill="var(--sc-paper)"/>');
    out.push('<path d="M 302 334 Q 326 341 350 334 M 303.5 339 Q 326 345 348.5 339" fill="none" ' + inkW(2) + ' opacity=".22"/>');
    out.push('<path d="M 301 321 L 304 331" fill="none" stroke="var(--sc-milk)" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>');
    // espresso inside the cup (cutaway view)
    if (cupL > 0) {
      out.push('<g clip-path="url(#espresso-cup-clip)">');
      out.push('<rect x="290" y="' + cupL + '" width="72" height="' + fx(352 - cupL) + '" fill="var(--sc-coffee)"/>');
      out.push('<rect x="290" y="' + cupL + '" width="72" height="' + cremaT + '" fill="var(--sc-crema)"/>');
      out.push('<rect x="290" y="' + fx(cupL + cremaT) + '" width="72" height="2.2" fill="var(--sc-coffee2)" opacity=".7"/>');
      out.push('<rect x="294" y="' + cupL + '" width="8" height="' + fx(352 - cupL) + '" fill="var(--sc-line)" opacity=".12"/>');
      out.push('</g>');
    }
    out.push('<path d="' + CUP_C + '" fill="none" ' + ink + '/>');
    // rim and opening
    out.push('<ellipse cx="326" cy="310" rx="30" ry="7.5" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<ellipse cx="326" cy="310" rx="25" ry="5.4" fill="' + (active === 3 ? "var(--sc-crema)" : "var(--sc-paper-2)") + '" ' + inkW(2.1) + '/>');
    if (active === 3) {
      out.push('<path d="M 310 310.5 Q 322 306.8 338 311.6" fill="none" stroke="var(--sc-coffee2)" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>');
      out.push('<path d="M 313 308.2 Q 320 305.9 327 306.4" fill="none" stroke="var(--sc-paper)" stroke-width="2" stroke-linecap="round" opacity=".75"/>');
      out.push(K.steam(350, 300, { reduced: reduced, scale: 0.72 }));
    }
    out.push('</g>');

    // ---- extraction streams, drips ------------------------------------------
    var sL = "M 316 294 C 316 301 316 311 316 322.5";
    var sR = "M 336 294 C 336 301 336 311 336 322.5";
    if (active === 2) {
      out.push(K.stream(sL, { color: "coffee", width: 5, dur: 0.55, reduced: reduced }));
      out.push(K.stream(sR, { color: "coffee", width: 5, dur: 0.55, reduced: reduced }));
      out.push(K.stream(sL, { color: "coffee2", width: 2, dur: 0.55, reduced: reduced }));
      out.push(K.stream(sR, { color: "coffee2", width: 2, dur: 0.55, reduced: reduced }));
      out.push(K.drops(sL, { color: "coffee", r: 2.3, count: 3, dur: 1.0, reduced: reduced }));
      out.push(K.drops(sR, { color: "coffee", r: 2.3, count: 3, dur: 1.0, reduced: reduced }));
    } else if (active === 3) {
      out.push(K.drops("M 316 294 L 316 315", { color: "coffee", r: 2.3, count: 2, dur: 1.8, reduced: reduced }));
      out.push(K.drops("M 336 294 L 336 315", { color: "coffee", r: 2.3, count: 2, dur: 1.8, reduced: reduced }));
    }

    // ---- leaders + labels -----------------------------------------------------
    out.push(K.leader("M 130 39 C 131 62 140 82 148 96"));
    out.push(K.leader("M 640 37 C 632 43 620 53 607 64"));
    out.push(K.leader("M 526 233 C 508 234 484 240 461 247"));
    out.push(K.leader("M 526 330 H 381"));
    out.push(K.label(118, 26, "Boiler", st(0)));
    out.push(K.label(642, 30, "Puck", st(1), { anchor: "start" }));
    out.push(K.label(528, 232, "Portafilter", st(2), { anchor: "start" }));
    out.push(K.label(528, 330, "Cup", st(3), { anchor: "start" }));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["espresso"] = {
    label: "Espresso machine",
    viewBox: "0 0 720 400",
    render: render
  };
})();
