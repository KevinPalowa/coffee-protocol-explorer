/*
 * components/scenes/french-press.js — French press (immersion) apparatus.
 * flow.nodes: [Kettle, Grounds, Press Carafe, Cup]
 */
(function () {
  "use strict";

  // Carafe geometry, authored upright around x = 392 and reused when pouring
  // (active === 3) through the TILT transform.
  var GLASS = "M341 164 L420 162 C438 161 456 155 474 140 C466 152 456 164 447 176 L440 328 C439 340 432 346 421 346 L363 346 C352 346 345 340 344 328 L339 178 Z";
  // Inside of the glass, including the pouring spout so liquid fills the spout too.
  var GLASS_IN = "M343 170 L446 170 L470 143 C466 149 461 156 456 161 L445 173 L438 327 C437 337 431 343 421 343 L363 343 C353 343 347 337 346 327 L342.5 180 Z";
  var TILT = "translate(0 -10) rotate(36 392 264)";

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var ink = 'stroke="var(--sc-line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    var ink2 = 'stroke="var(--sc-line)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
    var out = [];
    function st(i) { return i < active ? "done" : i === active ? "active" : "ahead"; }
    var tf = active === 3 ? ' transform="' + TILT + '"' : "";

    out.push(
      '<defs>' +
        '<clipPath id="press-glass-clip"><path d="' + GLASS_IN + '"/></clipPath>' +
        '<clipPath id="press-glass-tilt-clip"><path d="' + GLASS_IN + '" transform="' + TILT + '"/></clipPath>' +
      '</defs>'
    );

    // ---- halo behind the active part -----------------------------------------
    if (active === 0) out.push(K.halo(142, 262, 104, 96));
    if (active === 1) out.push(K.halo(326, 304, 112, 76));
    if (active === 2) out.push(K.halo(392, 224, 112, 132));
    if (active === 3) out.push(K.halo(602, 304, 94, 74));

    // ---- part 0: stovetop kettle ---------------------------------------------
    out.push(K.part(0, active));
    // gooseneck spout
    out.push('<path d="M188 270 C224 270 232 246 236 224 C239 208 248 200 262 205" fill="none" stroke="var(--sc-line)" stroke-width="9.5" stroke-linecap="round"/>');
    out.push('<path d="M188 270 C224 270 232 246 236 224 C239 208 248 200 262 205" fill="none" stroke="var(--sc-paper)" stroke-width="4.6" stroke-linecap="round"/>');
    // body, lid and knob
    out.push('<path d="M88 272 C88 240 110 226 142 226 C174 226 196 240 196 272 L196 292 C196 300 190 306 182 306 L102 306 C94 306 88 300 88 292 Z" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<path d="M101 290 C103 266 112 248 126 237" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".22"/>');
    out.push('<path d="M120 230 Q142 213 164 230 Z" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<circle cx="142" cy="214" r="6" fill="var(--sc-paper-2)" ' + ink + '/>');
    // arched handle
    out.push('<path d="M104 240 C88 164 196 164 180 240" fill="none" stroke="var(--sc-line)" stroke-width="3.4" stroke-linecap="round"/>');
    // warm glow + gas flames licking the base
    if (!reduced) out.push('<ellipse class="sc-glow" cx="142" cy="308" rx="46" ry="12"/>');
    out.push('<path d="M112 316 C104 308 106 298 112 291 C118 298 120 308 112 316 Z" fill="var(--sc-flame)" ' + ink2 + '/>');
    out.push('<path d="M112 316 C108 311 109 305 112 300 C115 305 116 311 112 316 Z" fill="var(--sc-flame-2)"/>');
    out.push('<path d="M142 316 C133 307 135 296 142 288 C149 296 151 307 142 316 Z" fill="var(--sc-flame)" ' + ink2 + '/>');
    out.push('<path d="M142 316 C138 311 139 303 142 298 C145 303 146 311 142 316 Z" fill="var(--sc-flame-2)"/>');
    out.push('<path d="M172 316 C164 308 166 298 172 291 C178 298 180 308 172 316 Z" fill="var(--sc-flame)" ' + ink2 + '/>');
    out.push('<path d="M172 316 C168 311 169 305 172 300 C175 305 176 311 172 316 Z" fill="var(--sc-flame-2)"/>');
    // grate, burner base and indicator light
    out.push('<rect x="76" y="314" width="132" height="9" rx="4.5" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<rect x="96" y="323" width="92" height="13" rx="6.5" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<circle cx="108" cy="329.5" r="2.6" fill="var(--sc-green)"' + (reduced ? '' : ' class="sc-blink"') + '/>');
    out.push(K.steam(252, 190, { reduced: reduced, scale: 0.68 }));
    out.push('</g>');

    // ---- part 2: glass press carafe with cage and plunger --------------------
    out.push(K.part(2, active));
    if (active === 0 || active === 2) {
      out.push(K.steam(392, 148, { reduced: reduced, scale: active === 2 ? 1 : 0.82 }));
    }
    // glass body sits behind the liquid
    out.push('<g' + tf + '><path d="' + GLASS + '" fill="var(--sc-glass)" fill-opacity=".9"/></g>');
    // liquid, clipped to the inside of the glass
    if (active === 0) {
      out.push(
        '<g clip-path="url(#press-glass-clip)">' +
          '<rect x="340" y="284" width="104" height="64" fill="var(--sc-water-soft)"/>' +
          '<rect x="340" y="284" width="104" height="4.5" fill="var(--sc-water)" opacity=".85"/>' +
        '</g>'
      );
    } else if (active === 2) {
      out.push(
        '<g clip-path="url(#press-glass-clip)">' +
          '<rect x="340" y="204" width="104" height="144" fill="var(--sc-coffee)"/>' +
          '<rect x="340" y="204" width="104" height="9.5" fill="var(--sc-crema)"/>' +
        '</g>'
      );
    } else if (active === 3) {
      // the surface stays level while the tilted carafe pours
      out.push(
        '<g clip-path="url(#press-glass-tilt-clip)">' +
          '<rect x="270" y="201" width="290" height="175" fill="var(--sc-coffee)"/>' +
          '<rect x="270" y="201" width="290" height="6" fill="var(--sc-crema)"/>' +
        '</g>'
      );
    }
    // glass outline, marks, cage, handle, lid and plunger (in front of liquid)
    out.push('<g' + tf + '>');
    out.push('<path d="' + GLASS + '" fill="none" ' + ink + '/>');
    out.push('<path d="M424 264 h11 M424 280 h11 M424 296 h8" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".85"/>');
    out.push('<path d="M352 190 L355 318" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>');
    // metal rods, base and top band
    out.push('<rect x="332" y="160" width="8.5" height="180" rx="4.25" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<rect x="444" y="160" width="8.5" height="180" rx="4.25" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<rect x="328" y="334" width="126" height="18" rx="8" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<rect x="328" y="148" width="125" height="19" rx="9.5" fill="var(--sc-metal)" ' + ink + '/>');
    // wooden handle
    out.push('<path d="M333 188 C292 180 278 212 278 236 C278 266 292 284 333 280" fill="none" stroke="var(--sc-line)" stroke-width="12" stroke-linecap="round"/>');
    out.push('<path d="M333 188 C292 180 278 212 278 236 C278 266 292 284 333 280" fill="none" stroke="var(--sc-wood)" stroke-width="6.6" stroke-linecap="round"/>');
    // lid plate
    out.push('<rect x="360" y="136" width="64" height="16" rx="7" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    // plunger: wooden knob, steel rod, mesh filter. Active part 2 presses it down.
    var fy = active === 3 ? 296 : active === 2 ? 222 : 212;
    out.push('<g' + (active === 2 && !reduced ? ' class="sc-press"' : '') + '>');
    out.push('<circle cx="392" cy="88" r="12.5" fill="var(--sc-wood)" ' + ink + '/>');
    out.push('<path d="M383.5 85 C385.5 80.5 389 78.5 393.5 78" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>');
    out.push('<path d="M392 98 L392 ' + (fy + 4) + '" fill="none" stroke="var(--sc-line)" stroke-width="7.6" stroke-linecap="round"/>');
    out.push('<path d="M392 98 L392 ' + (fy + 4) + '" fill="none" stroke="var(--sc-metal)" stroke-width="3.6" stroke-linecap="round"/>');
    out.push('<rect x="383" y="' + (fy - 4) + '" width="18" height="10" rx="4" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    out.push('<rect x="347" y="' + (fy + 2) + '" width="90" height="9" rx="4.5" fill="var(--sc-metal)" ' + ink2 + '/>');
    out.push('<rect x="350" y="' + (fy + 9) + '" width="84" height="9" rx="3" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    out.push('<path d="M360 ' + (fy + 11.5) + ' v4 M373 ' + (fy + 11.5) + ' v4 M386 ' + (fy + 11.5) + ' v4 M399 ' + (fy + 11.5) + ' v4 M412 ' + (fy + 11.5) + ' v4 M424 ' + (fy + 11.5) + ' v4" fill="none" stroke="var(--sc-paper)" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>');
    out.push('</g>');
    // collar drawn over the rod so it reads as sliding through the lid
    out.push('<rect x="380" y="124" width="24" height="16" rx="6" fill="var(--sc-metal)" ' + ink2 + '/>');
    out.push('</g>');
    out.push('</g>');

    // ---- part 1: coarse grounds (bed, crust or pressed puck) and scoop -------
    out.push(K.part(1, active));
    if (active === 1) {
      out.push('<g clip-path="url(#press-glass-clip)">');
      out.push('<path d="M344 344 C348 331 362 321 378 323 C386 313 400 311 410 321 C424 316 436 328 440 344 Z" fill="var(--sc-coffee)" ' + ink2 + '/>');
      out.push('<circle cx="364" cy="334" r="3.2" fill="var(--sc-coffee2)"/><circle cx="378" cy="328" r="3.4" fill="var(--sc-coffee2)"/><circle cx="392" cy="323" r="3.8" fill="var(--sc-coffee2)"/><circle cx="406" cy="327" r="3.4" fill="var(--sc-coffee2)"/><circle cx="420" cy="334" r="3.2" fill="var(--sc-coffee2)"/>');
      out.push('<circle cx="376" cy="338" r="2.6" fill="var(--sc-coffee2)"/><circle cx="396" cy="337" r="3" fill="var(--sc-coffee2)"/><circle cx="412" cy="339" r="2.6" fill="var(--sc-coffee2)"/>');
      out.push('<circle cx="386" cy="325" r="2.4" fill="var(--sc-crema)" opacity=".9"/><circle cx="402" cy="330" r="2.4" fill="var(--sc-crema)" opacity=".9"/><circle cx="368" cy="330" r="2" fill="var(--sc-crema)" opacity=".9"/>');
      out.push('</g>');
    } else if (active === 2) {
      out.push('<g clip-path="url(#press-glass-clip)">');
      out.push('<path d="M340 207 C348 201 356 202 362 196 C370 188 380 191 388 196 C396 189 406 186 414 194 C424 199 434 198 444 205 L444 207 Z" fill="var(--sc-coffee2)" ' + ink2 + '/>');
      out.push('<g fill="var(--sc-coffee)" opacity=".8"><circle cx="366" cy="203" r="2.2"/><circle cx="382" cy="197" r="2.4"/><circle cx="398" cy="199" r="2.2"/><circle cx="412" cy="195" r="2.2"/><circle cx="426" cy="203" r="2.4"/></g>');
      out.push('</g>');
      if (!reduced) {
        var bubbles = [[356, 199, 3.2, 0], [372, 191, 2.4, 0.45], [392, 190, 3.4, 0.9], [410, 191, 2.6, 1.25], [428, 199, 3, 0.25], [388, 202, 2, 1.55], [402, 203, 2.2, 0.7]];
        for (var b = 0; b < bubbles.length; b++) {
          out.push('<circle class="sc-bubble" cx="' + bubbles[b][0] + '" cy="' + bubbles[b][1] + '" r="' + bubbles[b][2] + '" style="animation-delay:' + bubbles[b][3] + 's"/>');
        }
      }
    } else if (active === 3) {
      // spent grounds settled along the tilted bottom
      out.push('<g clip-path="url(#press-glass-tilt-clip)"><g transform="' + TILT + '">');
      out.push('<path d="M344 337 C364 329 420 329 440 337 L440 348 L344 348 Z" fill="var(--sc-coffee2)" ' + ink2 + '/>');
      out.push('</g></g>');
    }
    // scoop of coarse grounds resting beside the carafe
    out.push('<path d="M279 331 L250 322" fill="none" stroke="var(--sc-line)" stroke-width="8.6" stroke-linecap="round"/>');
    out.push('<path d="M279 331 L250 322" fill="none" stroke="var(--sc-wood)" stroke-width="4.6" stroke-linecap="round"/>');
    out.push('<path d="M276 326 C276 340 284 346 296 346 C308 346 316 340 316 326 Z" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<ellipse cx="296" cy="326" rx="20" ry="5.5" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    out.push('<path d="M278 325 C278 316 285 311 291 312 C295 304 306 304 309 311 C314 311 318 317 316 324 C308 329 286 329 278 325 Z" fill="var(--sc-coffee)" ' + ink2 + '/>');
    out.push('<circle cx="288" cy="319" r="2.5" fill="var(--sc-coffee2)"/><circle cx="298" cy="314" r="3" fill="var(--sc-coffee2)"/><circle cx="307" cy="319" r="2.6" fill="var(--sc-coffee2)"/>');
    out.push('<circle cx="295" cy="322" r="2.2" fill="var(--sc-crema)" opacity=".9"/><circle cx="309" cy="323" r="2.2" fill="var(--sc-crema)" opacity=".9"/>');
    out.push('</g>');

    // ---- part 3: cup and saucer ----------------------------------------------
    out.push(K.part(3, active));
    out.push('<ellipse cx="602" cy="342" rx="64" ry="9.5" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<path d="M642 284 C676 280 678 314 638 320" fill="none" stroke="var(--sc-line)" stroke-width="9.5" stroke-linecap="round"/>');
    out.push('<path d="M642 284 C676 280 678 314 638 320" fill="none" stroke="var(--sc-paper)" stroke-width="4.6" stroke-linecap="round"/>');
    out.push('<path d="M556 272 C557 300 566 326 584 335 C592 338.5 608 338.5 616 335 C634 326 643 300 644 272 Z" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<path d="M568 294 C570 308 576 322 587 330" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".22"/>');
    out.push('<ellipse cx="600" cy="272" rx="44" ry="11" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<ellipse cx="600" cy="273.5" rx="36" ry="7.2" fill="var(--sc-paper-2)" ' + ink2 + '/>');
    if (active === 3) {
      out.push('<ellipse cx="600" cy="274.6" rx="34" ry="6.2" fill="var(--sc-coffee)"/>');
      out.push('<ellipse cx="596" cy="273" rx="23" ry="3" fill="var(--sc-crema)" opacity=".95"/>');
      out.push(K.steam(602, 260, { reduced: reduced, scale: 0.82 }));
    }
    out.push('</g>');

    // ---- pouring water / brewed coffee ---------------------------------------
    if (active === 0) {
      var pourW = "M262 208 C290 140 340 122 380 184";
      out.push(K.stream(pourW, { color: "water", width: 5.2, dur: 0.8, reduced: reduced }));
      out.push(K.drops(pourW, { color: "water", r: 3.6, count: 2, dur: 1.05, reduced: reduced }));
      out.push(K.drops("M380 236 L380 281", { color: "water", r: 3.8, count: 3, dur: 1, reduced: reduced }));
    } else if (active === 3) {
      var pourC = "M532 204 C544 208 556 220 565 240 C572 255 580 264 588 270";
      out.push(K.stream(pourC, { color: "coffee", width: 4.8, dur: 0.75, reduced: reduced }));
      out.push(K.drops(pourC, { color: "coffee", r: 3.6, count: 2, dur: 1, reduced: reduced }));
    }

    // ---- leaders + labels ----------------------------------------------------
    if (active === 3) {
      out.push(K.leader("M557 72 C544 98 534 124 526 148 C521 164 515 180 507 194"));
    } else {
      out.push(K.leader("M556 72 C524 82 492 108 452 146"));
    }
    out.push(K.label(142, 375, "Kettle", st(0)));
    out.push(K.label(282, 375, "Grounds", st(1)));
    out.push(K.label(550, 58, "Press Carafe", st(2), { anchor: "start" }));
    out.push(K.label(602, 375, "Cup", st(3)));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["french-press"] = {
    label: "French press",
    viewBox: "0 0 720 400",
    render: render
  };
})();
