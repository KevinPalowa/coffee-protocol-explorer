/*
 * components/scenes/moka-pot.js — stovetop moka pot apparatus (cutaway).
 * flow.nodes: [Boiler, Coffee Basket, Top Chamber]
 *   part 0 Boiler        — faceted base on a gas burner, water window, safety valve
 *   part 1 Coffee Basket — funnel basket + riser tube in the cutaway neck
 *   part 2 Top Chamber   — faceted upper chamber, coffee window, spout, handle, open lid
 */
(function () {
  "use strict";

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var ink = 'stroke="var(--sc-line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    var ink2 = 'stroke="var(--sc-line)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
    var out = [];
    function st(i) { return i < active ? "done" : i === active ? "active" : "ahead"; }

    var pouring = active === 2;
    var heating = active !== 2;
    var wet = active >= 1;

    // cutaway shapes (pot-local coordinates, centre axis x = 340)
    var boilerWin = "M302 280 Q302 277 305 277 L375 277 Q378 277 378 280 L387 325 Q388 331 382 331 L298 331 Q292 331 293 325 Z";
    var topWin = "M309 124 Q309 121 312 121 L368 121 Q371 121 371 124 L360 210 Q359 213 356 213 L324 213 Q321 213 320 210 Z";
    var basketWin = "M288 229 L332 255 H348 L392 229 Z";

    // bubbles: animated with sc-bubble, static dots when reduced
    function fizz(list) {
      var s = "";
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (reduced) {
          s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="var(--sc-crema)" opacity=".75"/>';
        } else {
          s += '<circle class="sc-bubble" cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" style="animation-delay:' + b[3] + 's"/>';
        }
      }
      return s;
    }

    function flame(x, base, top, half, inner) {
      var s = '<path d="M' + x + ' ' + base + ' C' + (x - half) + ' ' + (base - 5) + ' ' + (x - half) + ' ' + (base - 15) + ' ' + x + ' ' + top +
        ' C' + (x + half) + ' ' + (base - 15) + ' ' + (x + half) + ' ' + (base - 5) + ' ' + x + ' ' + base + ' Z" fill="var(--sc-flame)" ' + ink2 + '/>';
      if (inner) {
        var ih = half * 0.42, ib = base - 2, it = (base + top) / 2 + 1;
        s += '<path d="M' + x + ' ' + ib + ' C' + (x - ih) + ' ' + (ib - 4) + ' ' + (x - ih) + ' ' + (ib - 9) + ' ' + x + ' ' + it +
          ' C' + (x + ih) + ' ' + (ib - 9) + ' ' + (x + ih) + ' ' + (ib - 4) + ' ' + x + ' ' + ib + ' Z" fill="var(--sc-flame-2)"/>';
      }
      return s;
    }

    // ---------------------------------------------------------------- defs
    out.push(
      '<defs>' +
        '<clipPath id="moka-boiler-clip"><path d="' + boilerWin + '"/></clipPath>' +
        '<clipPath id="moka-top-clip"><path d="' + topWin + '"/></clipPath>' +
        '<clipPath id="moka-basket-clip"><path d="' + basketWin + '"/></clipPath>' +
      '</defs>'
    );

    // ------------------------------------------------ halos behind active part
    if (active === 0) out.push(K.halo(342, 300, 104, 60));
    if (active === 1) out.push(K.halo(340, 244, 98, 58));
    if (active === 2) out.push(K.halo(504, 148, 124, 92));

    // -------------------------------------------------------------- stove top
    out.push('<rect x="158" y="373" width="528" height="15" rx="7.5" fill="var(--sc-paper-2)" ' + ink2 + '/>');
    out.push('<circle cx="192" cy="380.5" r="4.6" fill="var(--sc-metal-2)" stroke="var(--sc-line)" stroke-width="1.8"/>');
    out.push('<path d="M192 377.8 V380.6" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round"/>');

    // grate arms (cast iron)
    var grateL = "M214 377 L214 351 Q214 345 221 345 L256 345";
    var grateR = "M466 377 L466 351 Q466 345 459 345 L424 345";
    out.push('<path d="' + grateL + '" fill="none" stroke="var(--sc-line)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + grateR + '" fill="none" stroke="var(--sc-line)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + grateL + '" fill="none" stroke="var(--sc-metal-2)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + grateR + '" fill="none" stroke="var(--sc-metal-2)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>');

    // burner ring
    out.push('<ellipse cx="340" cy="372" rx="58" ry="10.5" fill="var(--sc-metal-2)" ' + ink + '/>');

    // animated flame under the boiler (heat stages only)
    if (heating) {
      out.push('<ellipse cx="340" cy="355" rx="70" ry="22" fill="var(--sc-flame-2)" opacity=".26"' + (reduced ? '' : ' class="sc-glow"') + '/>');
      out.push(flame(340, 372, 334, 14, true));
      out.push(flame(320, 372, 344, 9, true));
      out.push(flame(360, 372, 344, 9, true));
      out.push(flame(303, 372, 353, 6, false));
      out.push(flame(377, 372, 353, 6, false));
    }
    out.push('<ellipse cx="340" cy="372" rx="35" ry="5.8" fill="var(--sc-metal)" stroke="var(--sc-line)" stroke-width="2"/>');

    // ------------------------------------------------- cup waiting on the hob
    out.push('<ellipse cx="614" cy="369" rx="54" ry="8.5" fill="var(--sc-paper-2)" ' + ink2 + '/>');
    out.push('<path d="M640 285 C667 283 669 320 637 325" fill="none" stroke="var(--sc-line)" stroke-width="7.5" stroke-linecap="round"/>');
    out.push('<path d="M640 285 C667 283 669 320 637 325" fill="none" stroke="var(--sc-paper)" stroke-width="3.6" stroke-linecap="round"/>');
    out.push('<path d="M581 266 L647 266 C645 312 637 344 628 354 Q614 362 600 354 C591 344 583 312 581 266 Z" fill="var(--sc-paper)" ' + ink + '/>');
    out.push('<path d="M590 288 C591 310 595 330 602 345" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".22"/>');
    out.push('<ellipse cx="614" cy="266" rx="34" ry="8.5" fill="var(--sc-paper)" ' + ink + '/>');
    if (pouring) {
      out.push('<ellipse cx="614" cy="266" rx="27" ry="5.8" fill="var(--sc-coffee)" stroke="var(--sc-line)" stroke-width="1.6"/>');
      out.push('<ellipse cx="607" cy="265.4" rx="15" ry="3" fill="var(--sc-crema)" opacity=".85"/>');
    } else {
      out.push('<ellipse cx="614" cy="266" rx="27" ry="5.8" fill="var(--sc-paper-2)" stroke="var(--sc-line)" stroke-width="1.6"/>');
    }

    // ------------------------------------------------------------- the pot(s)
    out.push(pouring ? '<g transform="translate(6 -96) rotate(58 340 343)">' : '<g>');

    // ---- part 0: boiler -----------------------------------------------------
    out.push(K.part(0, active));
    out.push('<rect x="252" y="332" width="176" height="11" rx="5" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M258 335 L422 335 L403 272 L277 272 Z" fill="var(--sc-metal)"/>');
    out.push('<path d="M258 335 L284 335 L296 272 L277 272 Z" fill="var(--sc-metal-2)"/>');
    out.push('<path d="M396 335 L422 335 L403 272 L384 272 Z" fill="var(--sc-metal-2)" opacity=".82"/>');
    out.push('<path d="M284 335 L296 272 M396 335 L384 272" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".55"/>');
    out.push('<path d="M258 335 L422 335 L403 272 L277 272 Z" fill="none" ' + ink + '/>');

    // cutaway water window
    var bLevel = active === 0 ? 295 : active === 1 ? 315 : 325;
    out.push('<g clip-path="url(#moka-boiler-clip)">');
    out.push('<rect x="288" y="273" width="104" height="62" fill="var(--sc-glass-2)"/>');
    if (bLevel < 332) {
      out.push('<rect x="288" y="' + bLevel + '" width="104" height="' + (338 - bLevel) + '" fill="var(--sc-water)"/>');
      out.push('<rect x="288" y="' + bLevel + '" width="104" height="4" fill="var(--sc-water-soft)"/>');
    }
    if (active === 0) out.push(fizz([[310, 321, 3, 0], [322, 315, 2.2, 0.45], [352, 323, 3.2, 0.9], [364, 315, 2.4, 1.3], [337, 326, 2, 1.7]]));
    if (active === 1) out.push(fizz([[312, 325, 2.6, 0], [327, 323, 2, 0.4], [352, 326, 3, 0.8], [365, 324, 2.2, 1.2], [338, 328, 1.8, 1.6]]));
    out.push('<path d="M304 286 L299 320" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>');
    out.push('</g>');
    out.push('<path d="' + boilerWin + '" fill="none" ' + ink2 + '/>');

    // safety valve on the right flank
    out.push('<rect x="403" y="283" width="16" height="14" rx="4" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    out.push('<circle cx="422" cy="290" r="6.2" fill="var(--sc-amber)" ' + ink2 + '/>');
    out.push('<path d="M419.5 290 H424.5" fill="none" stroke="var(--sc-line)" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>');

    // threaded collar joining boiler and upper chamber
    out.push('<rect x="270" y="256" width="140" height="19" rx="6" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M279 263 H401 M279 268.5 H401" fill="none" stroke="var(--sc-line)" stroke-width="1.6" stroke-linecap="round" opacity=".38"/>');
    out.push('</g>');

    // ---- part 1: coffee basket (funnel + riser tube, cutaway) ---------------
    out.push(K.part(1, active));
    out.push('<path d="M332 253 H348 V316 Q348 321 340 321 Q332 321 332 316 Z" fill="var(--sc-glass-2)" stroke="var(--sc-line)" stroke-width="2" stroke-linejoin="round"/>');
    out.push('<path d="' + basketWin + '" fill="var(--sc-glass-2)" ' + ink2 + '/>');
    out.push('<g clip-path="url(#moka-basket-clip)">');
    out.push('<path d="M295 231 L335 253 H345 L385 231 Z" fill="' + (wet ? 'var(--sc-coffee)' : 'var(--sc-coffee2)') + '"/>');
    var specks = [[308, 236, 1.5], [322, 235, 1.2], [340, 238, 1.7], [356, 234, 1.2], [370, 237, 1.5], [318, 243, 1.4], [332, 245, 1.1], [346, 242, 1.6], [360, 244, 1.2], [328, 250, 1.2], [349, 249, 1.1]];
    for (var s = 0; s < specks.length; s++) {
      out.push('<circle cx="' + specks[s][0] + '" cy="' + specks[s][1] + '" r="' + specks[s][2] + '" fill="' + (wet ? 'var(--sc-coffee2)' : 'var(--sc-coffee)') + '" opacity=".85"/>');
    }
    out.push('</g>');
    out.push('<ellipse cx="340" cy="227" rx="59" ry="9" fill="var(--sc-metal)" ' + ink2 + '/>');
    out.push('<ellipse cx="340" cy="227" rx="49" ry="5.8" fill="' + (wet ? 'var(--sc-coffee)' : 'var(--sc-coffee2)') + '" stroke="var(--sc-line)" stroke-width="1.8"/>');
    out.push('<circle cx="325" cy="226" r="1.3" fill="' + (wet ? 'var(--sc-coffee2)' : 'var(--sc-coffee)') + '" opacity=".85"/>');
    out.push('<circle cx="342" cy="228" r="1.4" fill="' + (wet ? 'var(--sc-coffee2)' : 'var(--sc-coffee)') + '" opacity=".85"/>');
    out.push('<circle cx="355" cy="225" r="1.2" fill="' + (wet ? 'var(--sc-coffee2)' : 'var(--sc-coffee)') + '" opacity=".85"/>');
    out.push('</g>');

    // ---- part 2: top chamber ------------------------------------------------
    out.push(K.part(2, active));
    // spout (pouring lip on the right)
    out.push('<path d="M392 98 L438 102 Q450 105 446 115 Q436 130 420 148 L398 134 Z" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<path d="M437 112 Q427 126 416 138" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>');
    // handle (wood, mounted on the left flank)
    var handle = "M276 124 C240 116 222 142 224 166 C226 190 246 202 288 194";
    out.push('<path d="' + handle + '" fill="none" stroke="var(--sc-line)" stroke-width="14" stroke-linecap="round"/>');
    out.push('<path d="' + handle + '" fill="none" stroke="var(--sc-wood)" stroke-width="9" stroke-linecap="round"/>');
    out.push('<path d="M262 128 C242 132 232 148 232 166" fill="none" stroke="var(--sc-wood-2)" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>');
    // faceted body
    out.push('<path d="M290 216 L286 198 L260 118 L274 100 L406 100 L420 118 L394 198 L390 216 Z" fill="var(--sc-metal)"/>');
    out.push('<path d="M290 216 L286 198 L260 118 L274 100 L296 100 L300 118 L314 216 Z" fill="var(--sc-metal-2)"/>');
    out.push('<path d="M390 216 L394 198 L420 118 L406 100 L384 100 L380 118 L366 216 Z" fill="var(--sc-metal-2)" opacity=".82"/>');
    out.push('<path d="M314 216 L300 118 L296 100 M366 216 L380 118 L384 100" fill="none" stroke="var(--sc-line)" stroke-width="2" stroke-linecap="round" opacity=".55"/>');
    out.push('<path d="M290 216 L286 198 L260 118 L274 100 L406 100 L420 118 L394 198 L390 216 Z" fill="none" ' + ink + '/>');

    // cutaway coffee window
    var tLevel = active === 0 ? 400 : active === 1 ? 184 : 132;
    out.push('<g clip-path="url(#moka-top-clip)">');
    out.push('<rect x="304" y="118" width="72" height="100" fill="var(--sc-glass-2)"/>');
    if (tLevel < 216) {
      out.push('<rect x="304" y="' + tLevel + '" width="72" height="' + (220 - tLevel) + '" fill="var(--sc-coffee)"/>');
      out.push('<rect x="304" y="' + tLevel + '" width="72" height="6" fill="var(--sc-crema)"/>');
      out.push('<rect x="304" y="' + (tLevel + 6) + '" width="72" height="7" fill="var(--sc-coffee2)" opacity=".45"/>');
    }
    if (active === 0) out.push('<path d="M314 132 L318 186" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>');
    if (active === 1) out.push('<path d="M314 132 L316 174" fill="none" stroke="var(--sc-paper)" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>');
    if (active === 1) out.push(fizz([[326, 185, 2.2, 0], [338, 184, 2.8, 0.45], [352, 185, 2.4, 0.9], [362, 184, 2, 1.35]]));
    out.push('</g>');
    out.push('<path d="' + topWin + '" fill="none" ' + ink2 + '/>');

    // rim, hinge, open lid
    out.push('<ellipse cx="340" cy="100" rx="66" ry="10.5" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<ellipse cx="340" cy="100" rx="55" ry="7" fill="var(--sc-metal)" stroke="var(--sc-line)" stroke-width="2"/>');
    out.push('<rect x="281" y="93" width="17" height="13" rx="4.5" fill="var(--sc-metal-2)" ' + ink2 + '/>');
    out.push('<circle cx="289.5" cy="99.5" r="2.2" fill="var(--sc-line)" opacity=".65"/>');
    out.push('<g transform="rotate(-34 278 96)">');
    out.push('<ellipse cx="340" cy="94" rx="64" ry="12.5" fill="var(--sc-metal-2)" ' + ink + '/>');
    out.push('<ellipse cx="340" cy="93" rx="53" ry="8" fill="var(--sc-metal)"/>');
    out.push('<path d="M302 91 Q340 83 378 91" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>');
    out.push('<path d="M340 88 V74" fill="none" stroke="var(--sc-line)" stroke-width="8.5" stroke-linecap="round"/>');
    out.push('<path d="M340 88 V74" fill="none" stroke="var(--sc-metal-2)" stroke-width="4.4" stroke-linecap="round"/>');
    out.push('<circle cx="340" cy="68" r="9.2" fill="var(--sc-wood)" ' + ink + '/>');
    out.push('<circle cx="337" cy="65" r="2.2" fill="var(--sc-paper)" opacity=".55"/>');
    out.push('</g>');
    // handle rivets
    out.push('<circle cx="276" cy="124" r="3.2" fill="var(--sc-metal-2)" stroke="var(--sc-line)" stroke-width="1.8"/>');
    out.push('<circle cx="287" cy="195" r="3.2" fill="var(--sc-metal-2)" stroke="var(--sc-line)" stroke-width="1.8"/>');
    out.push('</g>');

    out.push('</g>'); // end pot wrapper

    // ------------------------------------------------- flows, drops and steam
    if (active === 0) {
      out.push(K.steam(444, 96, { reduced: reduced, scale: 0.8 }));
    } else if (active === 1) {
      out.push(K.steam(444, 96, { reduced: reduced, scale: 0.9 }));
      out.push(K.stream("M340 318 L340 258", { color: "water", width: 5, dur: 0.55, reduced: reduced }));
      out.push(K.drops("M340 222 C335 210 345 198 340 186", { color: "coffee", r: 4, count: 3, dur: 1.2, reduced: reduced }));
    } else {
      var pourD = "M599.5 216.5 C599.5 233 605 251 613 266";
      // solid coffee column with a lighter flowing core + travelling droplets
      out.push('<path d="' + pourD + '" fill="none" stroke="var(--sc-coffee)" stroke-width="5" stroke-linecap="round"/>');
      out.push(K.stream(pourD, { color: "coffee2", width: 2.6, dur: 0.55, reduced: reduced }));
      out.push(K.drops(pourD, { color: "coffee", r: 3.6, count: 2, dur: 0.9, reduced: reduced }));
      out.push(K.steam(624, 256, { reduced: reduced, scale: 0.68 }));
    }

    // --------------------------------------------------- leaders and labels
    if (pouring) {
      out.push(K.leader("M154 70 C250 28 420 20 520 62"));
      out.push(K.leader("M154 172 C220 166 262 120 330 120 C366 120 392 129 411 138"));
      out.push(K.leader("M154 298 C206 296 264 262 324 214"));
    } else {
      out.push(K.leader("M154 70 C196 62 236 76 267 97"));
      out.push(K.leader("M154 172 C186 176 218 214 283 226"));
      out.push(K.leader("M154 298 C190 296 232 298 267 303"));
    }
    out.push(K.label(152, 70, "Top Chamber", st(2), { anchor: "end" }));
    out.push(K.label(152, 172, "Coffee Basket", st(1), { anchor: "end" }));
    out.push(K.label(152, 298, "Boiler", st(0), { anchor: "end" }));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["moka-pot"] = {
    label: "Moka pot",
    viewBox: "0 0 720 400",
    render: render
  };
})();
