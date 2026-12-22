/*
 * components/scenes/v60.js — V60 pour over apparatus.
 * flow.nodes: [Kettle, Grounds, Paper Filter, Carafe]
 */
(function () {
  "use strict";

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var ink = 'stroke="var(--sc-line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    var out = [];
    function st(i) { return i < active ? "done" : i === active ? "active" : "ahead"; }

    out.push('<defs><clipPath id="v60-carafe-clip"><path d="M330 280 H450 L445 344 C443 357 434 363 422 363 H358 C346 363 337 357 335 344 Z"/></clipPath></defs>');

    // halos behind the active part
    if (active === 0) out.push(K.halo(156, 228, 98, 100));
    if (active === 1) out.push(K.halo(390, 198, 104, 72));
    if (active === 2) out.push(K.halo(390, 196, 108, 84));
    if (active === 3) out.push(K.halo(390, 322, 104, 70));

    // ---- part 0: kettle -----------------------------------------------------
    out.push(K.part(0, active));
    out.push('<path d="M112 196 C96 132 216 132 200 196" fill="none" ' + ink + ' stroke-width="3"/>');
    out.push('<path d="M214 246 C250 246 256 224 256 204 C256 192 264 186 276 191" fill="none" stroke="var(--sc-line)" stroke-width="9.5" stroke-linecap="round"/>');
    out.push('<path d="M214 246 C250 246 256 224 256 204 C256 192 264 186 276 191" fill="none" stroke="var(--sc-paper)" stroke-width="4.6" stroke-linecap="round"/>');
    out.push('<path d="M96 252 C96 208 120 182 156 182 C192 182 216 208 216 252 L216 268 C216 279 207 288 196 288 L116 288 C105 288 96 279 96 268 Z" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<path d="M110 262 C112 240 120 222 134 210" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".22"/>');
    out.push('<path d="M132 184 Q156 166 180 184 Z" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<circle cx="156" cy="170" r="5.5" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push('<rect x="100" y="288" width="112" height="9" rx="4.5" fill="var(--sc-paper-2)" ' + ink + '/>');
    out.push(K.steam(276, 176, { reduced: reduced, scale: 0.72 }));
    out.push('</g>');

    // ---- part 2: paper filter + dripper cone --------------------------------
    out.push(K.part(2, active));
    out.push('<path d="M306 150 L376 254 H404 L474 150 Z" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<ellipse cx="390" cy="150" rx="84" ry="13" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<ellipse cx="390" cy="150" rx="77" ry="9.5" fill="var(--sc-paper-2)"/>');
    // wavy paper filter edge peeking out
    out.push('<path d="M322 150 Q332 137 342 150 T362 150 T382 150 T402 150 T422 150 T442 150 T458 150 L410 242 H372 Z" fill="var(--sc-paper)" ' + ink + ' stroke-width="2.2"/>');
    // spiral ribs on the cone
    out.push('<g fill="none" stroke="var(--sc-line)" stroke-width="1.7" stroke-linecap="round" opacity=".3">' +
      '<path d="M320 164 L373 246"/><path d="M334 160 L378 246"/><path d="M460 164 L407 246"/><path d="M446 160 L402 246"/></g>');
    // handle
    out.push('<path d="M470 160 C506 158 510 198 474 204" fill="none" ' + ink + ' stroke-width="2.6"/>');
    // tip
    out.push('<path d="M376 254 H404 L396 266 H384 Z" fill="var(--sc-paper)" ' + ink + ' stroke-width="2.2"/>');
    out.push('</g>');

    // ---- part 1: coffee grounds bed -----------------------------------------
    var bloom = active === 1;
    out.push(K.part(1, active));
    out.push('<ellipse cx="390" cy="196" rx="' + (bloom ? 63 : 57) + '" ry="' + (bloom ? 14 : 10.5) + '" fill="var(--sc-coffee)" ' + ink + ' stroke-width="2.2"/>');
    out.push('<ellipse cx="390" cy="' + (bloom ? 192 : 194) + '" rx="' + (bloom ? 48 : 42) + '" ry="' + (bloom ? 6.5 : 4.5) + '" fill="var(--sc-coffee2)" opacity=".9"/>');
    if (bloom && !reduced) {
      var bubbles = [[362, 192, 3.2, 0], [376, 187, 2.4, 0.5], [398, 190, 3.6, 0.9], [414, 193, 2.6, 1.3], [388, 196, 2, 1.7]];
      for (var b = 0; b < bubbles.length; b++) {
        out.push('<circle class="sc-bubble" cx="' + bubbles[b][0] + '" cy="' + bubbles[b][1] + '" r="' + bubbles[b][2] + '" style="animation-delay:' + bubbles[b][3] + 's"/>');
      }
    }
    out.push('</g>');

    // ---- part 3: glass carafe + scale ---------------------------------------
    out.push(K.part(3, active));
    out.push('<rect x="296" y="370" width="188" height="16" rx="7" fill="var(--sc-paper-2)" ' + ink + ' stroke-width="2.2"/>');
    out.push('<rect x="372" y="375" width="38" height="7" rx="2" fill="var(--sc-green)" stroke="var(--sc-line)" stroke-width="1.2"/>');
    out.push('<circle cx="322" cy="378" r="2.4" fill="var(--sc-line)" opacity=".5"/><circle cx="334" cy="378" r="2.4" fill="var(--sc-line)" opacity=".5"/>');
    out.push('<path d="M458 288 C500 288 500 338 454 338" fill="none" ' + ink + ' stroke-width="2.6"/>');
    out.push('<path d="M322 274 H458 L452 346 C450 362 438 370 424 370 H356 C342 370 330 362 328 346 Z" fill="var(--sc-glass)" fill-opacity=".85" ' + ink + '/>');
    // liquid level inside the carafe
    var level = active === 3 ? 304 : active === 1 ? 334 : active === 2 ? 350 : 400;
    if (level < 370) {
      var liquid = active === 2 ? "var(--sc-water-soft)" : "var(--sc-coffee)";
      out.push('<g clip-path="url(#v60-carafe-clip)">');
      out.push('<rect x="320" y="' + level + '" width="140" height="' + (370 - level) + '" fill="' + liquid + '"/>');
      if (active !== 2) out.push('<rect x="320" y="' + level + '" width="140" height="5.5" fill="var(--sc-crema)"/>');
      out.push('</g>');
    }
    // volume marks + glass highlight
    out.push('<path d="M432 302 h13 M432 318 h13 M432 334 h9" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".85"/>');
    out.push('<path d="M340 292 L344 330" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>');
    out.push('<rect x="314" y="267" width="152" height="11" rx="5.5" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('</g>');

    // ---- flowing water / coffee ---------------------------------------------
    var pour = "M278 190 C308 132 356 118 388 180";
    if (active === 1) {
      out.push(K.stream(pour, { color: "water", width: 5.5, dur: 0.7, reduced: reduced }));
      out.push(K.drops(pour, { color: "water", r: 3.8, count: 2, dur: 1.1, reduced: reduced }));
    } else if (active === 2) {
      out.push(K.stream(pour, { color: "water", width: 4.5, dur: 0.9, reduced: reduced }));
    }
    var drip = "M390 267 L390 316";
    if (active === 1 || active === 3) {
      out.push(K.drops(drip, { color: "coffee", r: 4.2, count: 3, dur: 1.3, reduced: reduced }));
    } else if (active === 2) {
      out.push(K.drops(drip, { color: "water", r: 3.6, count: 3, dur: 1.4, reduced: reduced }));
    }

    // ---- leaders + labels -----------------------------------------------------
    out.push(K.leader("M306 104 C322 124 334 154 348 186"));
    out.push(K.leader("M478 150 H516"));
    out.push(K.leader("M502 322 H516"));
    out.push(K.label(156, 328, "Kettle", st(0)));
    out.push(K.label(264, 96, "Grounds", st(1)));
    out.push(K.label(524, 150, "Paper Filter", st(2), { anchor: "start" }));
    out.push(K.label(524, 322, "Carafe", st(3), { anchor: "start" }));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["v60"] = {
    label: "V60 pour over",
    viewBox: "0 0 720 400",
    render: render
  };
})();
