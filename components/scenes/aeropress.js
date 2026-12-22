/*
 * components/scenes/aeropress.js — AeroPress pressure brewer apparatus.
 * flow.nodes: [Kettle, Grounds, Chamber, Cup]
 */
(function () {
  "use strict";

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var ink = 'stroke="var(--sc-line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    var out = [];
    function st(i) { return i < active ? "done" : i === active ? "active" : "ahead"; }
    function dots(list, fill) {
      var i;
      for (i = 0; i < list.length; i++) {
        out.push('<circle cx="' + list[i][0] + '" cy="' + list[i][1] + '" r="' + list[i][2] + '" fill="' + fill + '"/>');
      }
    }

    // geometry shared by the chamber body, its inner clip and the mug
    var chamberPath = "M 390 150 L 502 150 L 496 256 Q 495.5 264 487 264 L 405 264 Q 396.5 264 396 256 Z";
    var chamberClip = "M 392 150 L 500 150 L 494.4 256 Q 493.9 262.2 486 262.2 L 406 262.2 Q 398.1 262.2 397.6 256 Z";
    var cupPath = "M 374 296 H 518 L 509 358 C 508 366 501 371 493 371 H 399 C 391 371 384 366 383 358 Z";
    var cupClip = "M 376 296 H 516 L 507.2 357.8 C 506.2 365 500 369.2 492.5 369.2 H 399.5 C 392 369.2 385.8 365 384.8 357.8 Z";

    out.push('<defs>' +
      '<clipPath id="aero-chamber-clip"><path d="' + chamberClip + '"/></clipPath>' +
      '<clipPath id="aero-cup-clip"><path d="' + cupClip + '"/></clipPath>' +
      '</defs>');

    // halos behind the active part
    if (active === 0) out.push(K.halo(160, 230, 106, 104));
    if (active === 1) out.push(K.halo(446, 232, 86, 54));
    if (active === 2) out.push(K.halo(446, 182, 98, 118));
    if (active === 3) out.push(K.halo(438, 328, 116, 58));

    // ---- part 0: kettle -----------------------------------------------------
    out.push(K.part(0, active));
    out.push(active === 0 && !reduced ? '<g class="sc-pour-tilt">' : '<g>');
    // wooden arch handle (behind the body)
    out.push('<path d="M 122 192 C 110 128 208 128 196 192" fill="none" stroke="var(--sc-line)" stroke-width="10" stroke-linecap="round"/>');
    out.push('<path d="M 122 192 C 110 128 208 128 196 192" fill="none" stroke="var(--sc-wood)" stroke-width="4.8" stroke-linecap="round"/>');
    // gooseneck spout
    var spout = "M 212 254 C 242 254 248 226 250 200 C 252 180 262 170 280 169";
    out.push('<path d="' + spout + '" fill="none" stroke="var(--sc-line)" stroke-width="10" stroke-linecap="round"/>');
    out.push('<path d="' + spout + '" fill="none" stroke="var(--sc-metal)" stroke-width="4.8" stroke-linecap="round"/>');
    // body
    out.push('<path d="M 118 184 C 98 206 92 246 100 276 C 104 292 116 300 132 300 H 186 C 202 300 214 292 218 276 C 226 246 220 206 200 184 Z" fill="var(--sc-metal)" ' + ink + '/>');
    out.push('<path d="M 113 264 C 109 240 114 216 126 200" fill="none" stroke="var(--sc-milk)" stroke-width="3" stroke-linecap="round" opacity=".55"/>');
    out.push('<path d="M 102 272 C 132 283 190 283 218 270" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".22"/>');
    // lid + knob
    out.push('<path d="M 128 186 Q 159 164 190 186 Z" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<circle cx="159" cy="170" r="6.5" fill="var(--sc-amber)" ' + ink + '/>');
    // base
    out.push('<rect x="106" y="292" width="108" height="16" rx="6" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('</g>');
    out.push(K.steam(281, 152, { reduced: reduced, scale: 0.82 }));
    out.push('</g>');

    // ---- pour stream (drawn before the chamber so it tucks behind the rim) ---
    if (active === 0) {
      var pour = "M 275 168 C 302 147 336 131 379 148";
      out.push(K.stream(pour, { color: "water", width: 5.5, dur: 0.75, reduced: reduced }));
      out.push(K.drops(pour, { color: "water", r: 3.4, count: 2, dur: 1.15, reduced: reduced }));
    }

    // ---- part 2: chamber + plunger ------------------------------------------
    out.push(K.part(2, active));
    // translucent chamber body
    out.push('<path d="' + chamberPath + '" fill="var(--sc-glass)" fill-opacity=".82" ' + ink + '/>');
    // liquid inside the chamber (rinse water while the kettle pours, brew while pressing)
    if (active === 0) {
      out.push('<g clip-path="url(#aero-chamber-clip)">');
      out.push('<rect x="384" y="190" width="124" height="76" fill="var(--sc-water-soft)"/>');
      out.push('<rect x="384" y="190" width="124" height="5.5" fill="var(--sc-water)" opacity=".85"/>');
      out.push('</g>');
    } else if (active === 2) {
      out.push('<g clip-path="url(#aero-chamber-clip)">');
      out.push('<rect x="384" y="182" width="124" height="84" fill="var(--sc-coffee)"/>');
      out.push('<rect x="384" y="182" width="124" height="6" fill="var(--sc-coffee2)"/>');
      out.push('<rect x="384" y="182" width="124" height="2" fill="var(--sc-crema)" opacity=".85"/>');
      if (!reduced) {
        var cb = [[424, 183, 2.6, 0], [452, 182, 3, 0.55], [474, 184, 2.3, 1]];
        for (var c = 0; c < cb.length; c++) {
          out.push('<circle class="sc-bubble" cx="' + cb[c][0] + '" cy="' + cb[c][1] + '" r="' + cb[c][2] + '" style="animation-delay:' + cb[c][3] + 's"/>');
        }
      }
      out.push('</g>');
    }
    // glass highlights + chamber measure ticks
    out.push('<path d="M 400 186 L 403 228" fill="none" stroke="var(--sc-milk)" stroke-width="3" stroke-linecap="round" opacity=".5"/>');
    out.push('<path d="M 407 190 L 408 208" fill="none" stroke="var(--sc-milk)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>');
    out.push('<path d="M 478 194 H 487 M 478 214 H 487 M 478 234 H 484" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".8"/>');
    // rim + opening
    out.push('<rect x="378" y="140" width="136" height="16" rx="8" fill="var(--sc-glass-2)" ' + ink + '/>');
    out.push('<ellipse cx="446" cy="148" rx="56" ry="5.5" fill="var(--sc-paper-2)" ' + ink + ' stroke-width="2.2"/>');
    // plunger: rod + thumb pad + rubber seal. Presses down while active === 2.
    var pressed = active === 3 ? 68 : 0;
    var pressCls = active === 2 && !reduced ? ' class="sc-press"' : '';
    out.push('<g' + pressCls + ' transform="translate(0 ' + pressed + ')">');
    out.push('<rect x="437" y="48" width="18" height="118" rx="5" fill="var(--sc-glass-2)" ' + ink + '/>');
    out.push('<path d="M 443 60 V 148" fill="none" stroke="var(--sc-milk)" stroke-width="2" stroke-linecap="round" opacity=".5"/>');
    out.push('<rect x="416" y="34" width="60" height="16" rx="8" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M 428 39 H 452" fill="none" stroke="var(--sc-milk)" stroke-width="2" stroke-linecap="round" opacity=".45"/>');
    out.push('<g clip-path="url(#aero-chamber-clip)">');
    out.push('<rect x="389" y="158" width="114" height="18" rx="6" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M 388 164 H 504 M 388 170.5 H 504" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>');
    out.push('</g>');
    out.push('</g>');
    // front lip of the rim sits in front of the rod
    out.push('<path d="M 390 148 A 56 5.5 0 0 0 502 148" fill="none" ' + ink + '/>');
    // paper filter + screw cap
    out.push('<path d="M 395 264 H 497 L 495 270 H 397 Z" fill="var(--sc-paper)" ' + ink + ' stroke-width="2.2"/>');
    out.push('<path d="M 393 270 H 499 L 493 281 Q 491 286 485 286 H 407 Q 401 286 399 281 Z" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M 396 276 H 496" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>');
    out.push('</g>');

    // ---- part 1: coffee grounds bed inside the chamber ----------------------
    var bedY = active === 1 ? 242 : active === 3 ? 249 : 246;
    var bedRy = active === 1 ? 7.5 : active === 3 ? 5 : 6.5;
    var bedFill = active === 1 ? "var(--sc-coffee)" : "var(--sc-coffee2)";
    out.push(K.part(1, active));
    out.push('<g clip-path="url(#aero-chamber-clip)">');
    out.push('<rect x="384" y="' + bedY + '" width="124" height="' + (263 - bedY) + '" fill="' + bedFill + '"/>');
    out.push('<ellipse cx="446" cy="' + bedY + '" rx="58" ry="' + bedRy + '" fill="' + bedFill + '" ' + ink + ' stroke-width="2.2"/>');
    if (active === 1) {
      // dry, level bed: lighter top surface with dark and light speckles
      out.push('<ellipse cx="446" cy="240.5" rx="42" ry="4.4" fill="var(--sc-coffee2)"/>');
      dots([[418, 241, 1.6], [432, 239.5, 1.4], [446, 242, 1.8], [461, 240, 1.5], [474, 242, 1.4], [438, 243, 1.2], [466, 243, 1.3]], "var(--sc-coffee)");
      dots([[404, 241, 1.5], [410, 246, 1.3], [484, 245, 1.5], [490, 240, 1.3], [424, 247, 1.2], [470, 247, 1.3]], "var(--sc-coffee2)");
    } else if (active === 3) {
      // spent puck left after the plunge
      dots([[418, 249, 1.5], [434, 247.5, 1.3], [450, 250, 1.6], [466, 248, 1.4], [480, 249.5, 1.3]], "var(--sc-coffee)");
      dots([[410, 257, 1.4], [430, 259, 1.3], [448, 256, 1.4], [468, 260, 1.4], [484, 256, 1.3]], "var(--sc-coffee)");
    } else {
      // wet bed settling under the pour (active 0) or the brew (active 2)
      dots([[414, 246, 1.6], [428, 244.5, 1.4], [443, 247.5, 1.8], [458, 245, 1.5], [472, 247, 1.4], [484, 245, 1.3], [420, 249, 1.3], [452, 250, 1.3]], "var(--sc-coffee)");
      dots([[408, 255, 1.5], [424, 259, 1.3], [442, 256, 1.4], [462, 260, 1.4], [480, 255, 1.3], [450, 261, 1.2]], "var(--sc-coffee)");
    }
    out.push('</g>');
    out.push('</g>');

    // ---- part 3: glass mug + coaster ----------------------------------------
    out.push(K.part(3, active));
    // wooden coaster
    out.push('<rect x="356" y="371" width="180" height="11" rx="5.5" fill="var(--sc-wood)" ' + ink + ' stroke-width="2.2"/>');
    out.push('<path d="M 372 376.5 H 412 M 436 377 H 470 M 486 376.5 H 520" fill="none" stroke="var(--sc-wood-2)" stroke-width="2" stroke-linecap="round" opacity=".8"/>');
    // handle (behind the glass)
    var handle = "M 377 310 C 338 305 336 352 383 350";
    out.push('<path d="' + handle + '" fill="none" stroke="var(--sc-line)" stroke-width="11" stroke-linecap="round"/>');
    out.push('<path d="' + handle + '" fill="none" stroke="var(--sc-glass-2)" stroke-width="5.4" stroke-linecap="round"/>');
    // glass body
    out.push('<path d="' + cupPath + '" fill="var(--sc-glass)" fill-opacity=".8" ' + ink + '/>');
    // brewed coffee inside the mug
    var level = active === 3 ? 312 : active === 2 ? 336 : 400;
    if (level < 371) {
      var cremaH = active === 3 ? 6 : 5.5;
      out.push('<g clip-path="url(#aero-cup-clip)">');
      out.push('<rect x="370" y="' + level + '" width="152" height="' + (373 - level) + '" fill="var(--sc-coffee)"/>');
      out.push('<rect x="370" y="' + level + '" width="152" height="' + cremaH + '" fill="var(--sc-crema)"/>');
      out.push('<rect x="370" y="' + (level + cremaH) + '" width="152" height="2.5" fill="var(--sc-coffee2)" opacity=".9"/>');
      if (active === 3 && !reduced) {
        var mb = [[418, 313, 3, 0], [448, 311.5, 2.4, 0.55], [476, 314, 2.8, 1.05]];
        for (var m = 0; m < mb.length; m++) {
          out.push('<circle class="sc-bubble" cx="' + mb[m][0] + '" cy="' + mb[m][1] + '" r="' + mb[m][2] + '" style="animation-delay:' + mb[m][3] + 's"/>');
        }
      }
      out.push('</g>');
    }
    // glass highlights
    out.push('<path d="M 391 318 L 394 354" fill="none" stroke="var(--sc-milk)" stroke-width="3" stroke-linecap="round" opacity=".5"/>');
    out.push('<path d="M 399 322 L 400 338" fill="none" stroke="var(--sc-milk)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>');
    // rim + opening
    out.push('<ellipse cx="446" cy="296" rx="74" ry="9" fill="var(--sc-glass-2)" ' + ink + '/>');
    out.push('<ellipse cx="446" cy="296" rx="65" ry="6.2" fill="var(--sc-paper-2)" ' + ink + ' stroke-width="2.2"/>');
    out.push('</g>');

    // ---- coffee dripping from the cap into the mug (pressing) ---------------
    if (active === 2) {
      out.push(K.stream("M 446 287 V 336", { color: "coffee", width: 4.8, dur: 0.7, reduced: reduced }));
      out.push(K.drops("M 428 288 C 426 306 430 322 429 336", { color: "coffee", r: 3.4, count: 2, dur: 1.25, reduced: reduced }));
      out.push(K.drops("M 464 288 C 466 306 462 322 463 336", { color: "coffee", r: 3.4, count: 2, dur: 1.35, reduced: reduced }));
    }

    // ---- cup steam + hiss marks (stop at the hiss) --------------------------
    if (active === 3) {
      out.push(K.steam(410, 297, { reduced: reduced, scale: 0.6 }));
      out.push(K.steam(482, 297, { reduced: reduced, scale: 0.6 }));
      var blinkA = reduced ? '' : ' class="sc-blink"';
      var blinkB = reduced ? '' : ' class="sc-blink" style="animation-delay:.4s"';
      out.push('<g fill="none" stroke="var(--sc-line)" stroke-width="2.2" stroke-linecap="round"' + (reduced ? ' opacity=".6"' : '') + '>');
      out.push('<path' + blinkA + ' d="M 386 254 q -7 8 0 16"/>');
      out.push('<path' + blinkA + ' d="M 506 254 q 7 8 0 16"/>');
      out.push('<path' + blinkB + ' d="M 379 249 q -10 13 0 26"/>');
      out.push('<path' + blinkB + ' d="M 513 249 q 10 13 0 26"/>');
      out.push('</g>');
    }

    // ---- leaders + labels ----------------------------------------------------
    out.push(K.leader("M 553 140 L 516 148"));
    out.push(K.leader("M 553 236 L 498 243"));
    out.push(K.leader("M 553 332 L 514 336"));
    out.push(K.label(160, 346, "Kettle", st(0)));
    out.push(K.label(560, 140, "Chamber", st(2), { anchor: "start" }));
    out.push(K.label(560, 236, "Grounds", st(1), { anchor: "start" }));
    out.push(K.label(560, 332, "Cup", st(3), { anchor: "start" }));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["aeropress"] = {
    label: "AeroPress",
    viewBox: "0 0 720 400",
    render: render
  };
})();
