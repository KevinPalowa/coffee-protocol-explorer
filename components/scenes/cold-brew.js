/*
 * components/scenes/cold-brew.js — cold brew immersion apparatus.
 * flow.nodes: [Cold Water, Grounds, Steep Jar, Strainer, Glass]
 * Stages: 0 cold water pours into the jar, 1 coarse grounds go in, 2 jar steeps
 * (full of concentrate, swirl + bubbles, lid + timer), 3 jar tilts to strain
 * through the mesh strainer into the glass, 4 iced glass with milk swirl.
 */
(function () {
  "use strict";

  var INK = 'stroke="var(--sc-line)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  var INK2 = 'stroke="var(--sc-line)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';

  /* upright mason jar (center x = 358, base y = 346) */
  var JAR_D =
    "M 318 132 V 150 C 300 154 290 166 290 182 V 320 C 290 336 302 346 318 346 " +
    "H 398 C 414 346 426 336 426 320 V 182 C 426 166 416 154 398 150 V 132 Z";
  var JAR_IN =
    "M 322 136 V 152 C 305 157 296 168 296 184 V 320 C 296 333 305 340 318 340 " +
    "H 398 C 411 340 420 333 420 320 V 184 C 420 168 411 157 394 152 V 136 Z";

  /* glass water pitcher (center x = 76, base y = 346) */
  var JUG_D =
    "M 40 148 C 40 176 34 204 34 238 C 34 294 42 334 58 342 " +
    "C 64 345 70 346 76 346 C 82 346 88 345 94 342 " +
    "C 110 334 118 294 118 238 C 118 204 112 176 112 148 Z";

  /* heap of coarse grounds in the bowl (center x = 204) */
  var MOUND_D =
    "M 152 287 C 150 272 160 260 176 258 C 180 246 194 239 207 245 " +
    "C 215 237 231 240 237 252 C 250 255 259 270 256 287 " +
    "C 240 299 168 299 152 287 Z";

  /* fine mesh strainer held over the glass (center x = 644, rim y = 116) */
  var STRAINER_CONE =
    "M 592 116 C 598 146 618 180 644 198 C 670 180 690 146 696 116 Z";
  var STRAINER_HANDLE =
    "M 614 103 L 590 91 C 581 82 566 79 561 86 C 556 93 563 101 574 99 C 581 98 588 94 590 91";

  /* tall tumbler (center x = 644, rim y = 226, base y = 346) */
  var GLASS_D =
    "M 612 226 L 624 336 C 625 343 630 346 637 346 H 651 " +
    "C 658 346 663 343 664 336 L 676 226 Z";
  var GLASS_IN =
    "M 614.5 228 L 625.5 335 C 626.5 341 631 343.5 637 343.5 H 651 " +
    "C 657 343.5 661.5 341 662.5 335 L 673.5 228 Z";

  /* jar is tipped clockwise 78 degrees while pouring: its center (358, 240)
     swings to (416, 104) and the mouth ends up beside the strainer rim */
  var TILT = "translate(58 -136) rotate(78 358 240)";

  function st(i, active) {
    return i < active ? "done" : i === active ? "active" : "ahead";
  }

  /* scattered dots: list of [cx, cy, r] */
  function dots(list, fill, op, sw) {
    var s = '<g fill="' + fill + '"';
    if (op != null) s += ' opacity="' + op + '"';
    if (sw) s += ' stroke="var(--sc-line)" stroke-width="' + sw + '"';
    s += ">";
    for (var i = 0; i < list.length; i++) {
      s += '<circle cx="' + list[i][0] + '" cy="' + list[i][1] + '" r="' + list[i][2] + '"/>';
    }
    return s + "</g>";
  }

  /* rounded ice cube with a top-left glint */
  function ice(cx, cy, s, rot, op) {
    var h = s / 2;
    var o = '<g transform="rotate(' + rot + " " + cx + " " + cy + ")\"";
    if (op != null) o += ' opacity="' + op + '"';
    o += ">";
    o += '<rect x="' + (cx - h) + '" y="' + (cy - h) + '" width="' + s + '" height="' + s +
      '" rx="4.5" fill="var(--sc-glass-2)" ' + INK2 + "/>";
    o += '<path d="M' + (cx - h + 4.5) + " " + (cy + h - 4) + " V" + (cy - h + 5) + " H" + (cx + h - 6) +
      '" fill="none" stroke="var(--sc-water)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
    return o + "</g>";
  }

  /* small four-point cold glint (static) */
  function glint(cx, cy, r) {
    return (
      '<path d="M' + cx + " " + (cy - r) + " Q" + cx + " " + cy + " " + (cx + r) + " " + cy +
      " Q" + cx + " " + cy + " " + cx + " " + (cy + r) +
      " Q" + cx + " " + cy + " " + (cx - r) + " " + cy +
      " Q" + cx + " " + cy + " " + cx + " " + (cy - r) +
      ' Z" fill="var(--sc-water)" stroke="var(--sc-line)" stroke-width="1.6" stroke-linejoin="round"/>'
    );
  }

  function render(active, reduced) {
    var K = window.BrewSceneKit;
    var out = [];
    var i, b;

    /* ---- clip paths (all prefixed coldbrew-) ---------------------------------- */
    out.push(
      "<defs>" +
        '<clipPath id="coldbrew-jug-clip"><path d="' + JUG_D + '"/></clipPath>' +
        '<clipPath id="coldbrew-jar-clip"><path d="' + JAR_IN + '"/></clipPath>' +
        '<clipPath id="coldbrew-jar-tilt-clip"><path d="' + JAR_IN + '" transform="' + TILT + '"/></clipPath>' +
        '<clipPath id="coldbrew-strainer-clip"><path d="' + STRAINER_CONE + '"/></clipPath>' +
        '<clipPath id="coldbrew-strainer-open-clip"><ellipse cx="644" cy="116" rx="52" ry="11.8"/></clipPath>' +
        '<clipPath id="coldbrew-glass-clip"><path d="' + GLASS_IN + '"/></clipPath>' +
      "</defs>"
    );

    /* ---- halo behind whichever part is active ---------------------------------- */
    if (active === 0) out.push(K.halo(78, 240, 64, 102));
    if (active === 1) out.push(K.halo(204, 276, 72, 76));
    if (active === 2) out.push(K.halo(358, 232, 86, 118));
    if (active === 3) out.push(K.halo(640, 150, 68, 68));
    if (active === 4) out.push(K.halo(644, 280, 56, 76));

    /* ==== part 0: cold water pitcher ========================================== */
    out.push(K.part(0, active));
    out.push('<ellipse cx="76" cy="345" rx="42" ry="5" fill="var(--sc-line)" opacity=".07"/>');
    // handle tucked behind the glass body
    out.push('<path d="M 39 172 C 22 168 20 206 22 238 C 24 268 29 288 46 294" fill="none" stroke="var(--sc-line)" stroke-width="10.5" stroke-linecap="round"/>');
    out.push('<path d="M 39 172 C 22 168 20 206 22 238 C 24 268 29 288 46 294" fill="none" stroke="var(--sc-paper)" stroke-width="5.6" stroke-linecap="round"/>');
    // glass body
    out.push('<path d="' + JUG_D + '" fill="var(--sc-glass)" fill-opacity=".88" ' + INK + "/>");
    // cold water inside
    out.push('<g clip-path="url(#coldbrew-jug-clip)">');
    out.push('<rect x="30" y="190" width="92" height="160" fill="var(--sc-water-soft)"/>');
    out.push('<ellipse cx="76" cy="190" rx="44" ry="6.5" fill="var(--sc-water)" opacity=".55"/>');
    out.push('<path d="M 32 191 Q 48 184 64 191 T 96 191 T 128 191" fill="none" stroke="var(--sc-water)" stroke-width="2.4" stroke-linecap="round"/>');
    out.push('<path d="M 32 228 Q 48 222 64 228 T 96 228 T 128 228" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>');
    out.push(dots([[62, 246, 3.2], [88, 276, 2.4], [70, 304, 2.8], [100, 236, 2.0], [80, 318, 1.8]], "var(--sc-water)", ".85"));
    out.push("</g>");
    // condensation droplets on the outside of the glass
    out.push(dots([[52, 222, 3.2], [102, 262, 2.8], [60, 282, 2.4], [92, 302, 2.2]], "var(--sc-water)", ".92", "1.3"));
    // volume marks + glass shine
    out.push('<path d="M 98 250 h 11 M 98 270 h 11 M 98 290 h 7" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".85"/>');
    out.push('<path d="M 46 214 C 42 246 44 282 50 312" fill="none" stroke="var(--sc-paper)" stroke-width="3" stroke-linecap="round" opacity=".5"/>');
    out.push('<path d="M 55 166 C 53 172 52 178 52 184" fill="none" stroke="var(--sc-paper)" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>');
    // rim + pouring spout
    out.push('<ellipse cx="76" cy="148" rx="38" ry="9" fill="var(--sc-paper)" ' + INK + "/>");
    out.push('<ellipse cx="76" cy="148.5" rx="31" ry="6" fill="var(--sc-glass-2)" stroke="var(--sc-glass-line)" stroke-width="2"/>');
    out.push('<path d="M 100 139 C 110 138 123 135 133 128 C 129 140 122 153 112 161 C 109 152 105 145 100 139 Z" fill="var(--sc-paper)" ' + INK2 + "/>");
    out.push("</g>");

    /* ==== part 1: coarse grounds bowl + wooden scoop ========================== */
    out.push(K.part(1, active));
    out.push('<ellipse cx="204" cy="345" rx="52" ry="5" fill="var(--sc-line)" opacity=".07"/>');
    out.push('<rect x="182" y="337" width="44" height="9" rx="4.5" fill="var(--sc-paper-2)" ' + INK2 + "/>");
    out.push('<path d="M 148 288 C 150 318 172 339 204 339 C 236 339 258 318 260 288 A 56 12.5 0 0 1 148 288 Z" fill="var(--sc-paper)" ' + INK + "/>");
    out.push('<ellipse cx="204" cy="288" rx="56" ry="12.5" fill="var(--sc-paper-2)" ' + INK + "/>");
    // wooden scoop handle sticking out of the heap (drawn before the mound)
    out.push('<path d="M 200 274 L 144 242" fill="none" stroke="var(--sc-line)" stroke-width="12.5" stroke-linecap="round"/>');
    out.push('<path d="M 200 274 L 144 242" fill="none" stroke="var(--sc-wood)" stroke-width="7.4" stroke-linecap="round"/>');
    out.push('<path d="M 194 278 L 146 250" fill="none" stroke="var(--sc-wood-2)" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>');
    out.push('<path d="M 190 265.5 L 151 243" fill="none" stroke="var(--sc-crema)" stroke-width="2" stroke-linecap="round" opacity=".65"/>');
    out.push('<circle cx="149.5" cy="245" r="2" fill="var(--sc-paper-2)" stroke="var(--sc-line)" stroke-width="1.4"/>');
    // heap of coarse grounds
    out.push('<path d="' + MOUND_D + '" fill="var(--sc-coffee)" ' + INK + "/>");
    // front lip of the bowl over the base of the heap
    out.push('<path d="M 148 288 A 56 12.5 0 0 0 260 288" fill="none" ' + INK + "/>");
    // coarse texture
    out.push(dots([[168, 272, 2.2], [180, 262, 2.6], [192, 250, 2.0], [204, 256, 2.6], [216, 250, 2.2], [230, 250, 2.0], [240, 262, 2.4], [176, 282, 2.2], [190, 276, 2.6], [204, 286, 2.0], [218, 278, 2.4], [232, 274, 2.6], [244, 278, 2.0], [210, 266, 2.2], [166, 282, 1.8]], "var(--sc-coffee2)"));
    out.push(dots([[174, 268, 1.8], [186, 256, 1.6], [198, 264, 2.0], [210, 272, 1.8], [224, 258, 1.8], [236, 268, 1.6], [182, 286, 1.6], [196, 280, 1.8], [226, 286, 1.6], [240, 284, 1.5], [202, 248, 1.6], [222, 246, 1.5]], "var(--sc-coffee)", ".85"));
    out.push("</g>");

    /* ==== part 2: steep jar =================================================== */
    out.push(K.part(2, active));
    if (active === 3) {
      // pouring: jar lifted and tipped toward the strainer
      out.push('<g transform="' + TILT + '">');
      out.push('<path d="' + JAR_D + '" fill="var(--sc-glass)" fill-opacity=".85" ' + INK + "/>");
      out.push("</g>");
      // concentrate left in the jar, surface stays level
      out.push('<g clip-path="url(#coldbrew-jar-tilt-clip)">');
      out.push('<rect x="300" y="112" width="240" height="90" fill="var(--sc-coffee)"/>');
      out.push('<rect x="300" y="112" width="240" height="6" fill="var(--sc-crema)"/>');
      out.push('<rect x="300" y="118" width="240" height="3" fill="var(--sc-coffee2)" opacity=".6"/>');
      // spent grounds sliding along the low wall
      out.push('<path d="M 332 170 C 352 160 372 170 392 162 C 412 154 434 162 454 152 L 460 196 H 328 Z" fill="var(--sc-coffee2)"/>');
      out.push(dots([[344, 174, 1.8], [360, 170, 2.0], [382, 172, 1.8], [404, 166, 2.2], [426, 164, 1.8], [444, 160, 1.6]], "var(--sc-coffee)", ".9"));
      out.push(dots([[350, 148, 2.2], [370, 164, 1.8], [396, 146, 2.4], [420, 158, 2.0], [444, 142, 2.2], [466, 136, 1.8], [486, 128, 1.6], [366, 172, 1.8], [408, 138, 1.6]], "var(--sc-crema)", ".75"));
      out.push("</g>");
      // rotated glass overlays: shine, marks, open threaded rim with coffee at the lip
      out.push('<g transform="' + TILT + '">');
      out.push('<path d="M 304 198 C 302 234 302 282 306 318" fill="none" stroke="var(--sc-paper)" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>');
      out.push('<path d="M 400 260 h 12 M 400 278 h 12 M 400 296 h 8" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".7"/>');
      out.push('<ellipse cx="358" cy="132" rx="40" ry="9" fill="var(--sc-glass-2)" ' + INK + "/>");
      out.push('<ellipse cx="358" cy="132" rx="31" ry="5.5" fill="var(--sc-coffee)" stroke="var(--sc-glass-line)" stroke-width="1.8"/>');
      out.push('<path d="M 320 141 C 326 147 341 150 358 150 C 375 150 390 147 396 141" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>');
      out.push("</g>");
      out.push("</g>");
    } else {
      var lidOn = active === 2 || active === 4;
      out.push('<ellipse cx="358" cy="345" rx="58" ry="5.5" fill="var(--sc-line)" opacity=".07"/>');
      out.push('<path d="' + JAR_D + '" fill="var(--sc-glass)" fill-opacity=".85" ' + INK + "/>");
      // open threaded mouth whenever the lid is off
      if (!lidOn) {
        out.push('<path d="M 320 142 C 326 148 341 151 358 151 C 375 151 390 148 396 142" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>');
        out.push('<ellipse cx="358" cy="132" rx="40" ry="9" fill="var(--sc-glass-2)" ' + INK + "/>");
        out.push('<ellipse cx="358" cy="132" rx="31" ry="5.5" fill="var(--sc-paper-2)" stroke="var(--sc-glass-line)" stroke-width="1.8"/>');
      }
      // contents clipped to the jar interior
      out.push('<g clip-path="url(#coldbrew-jar-clip)">');
      if (active === 0) {
        // cold water pooling while the stream pours in
        out.push('<rect x="290" y="294" width="140" height="54" fill="var(--sc-water-soft)"/>');
        out.push('<ellipse cx="358" cy="294" rx="62" ry="7" fill="var(--sc-water)" opacity=".55"/>');
        out.push('<path d="M 294 294 Q 314 287 334 294 T 374 294 T 420 294" fill="none" stroke="var(--sc-water)" stroke-width="2.4" stroke-linecap="round"/>');
        out.push('<rect x="351" y="142" width="5" height="148" rx="2.5" fill="var(--sc-water)" opacity=".7"/>');
        out.push('<ellipse cx="354" cy="296" rx="15" ry="3.4" fill="none" stroke="var(--sc-water)" stroke-width="2.2"/>');
        out.push(dots([[330, 318, 2.6], [384, 322, 2.2], [350, 332, 1.8], [398, 310, 2.0], [372, 334, 1.6]], "var(--sc-water)", ".85"));
      } else if (active === 1) {
        // bed of coarse grounds at the bottom + a few fines still falling in
        out.push('<path d="M 292 344 V 316 C 304 306 318 318 332 310 C 346 302 362 316 378 310 C 392 304 406 314 424 312 V 344 Z" fill="var(--sc-coffee)"/>');
        out.push(dots([[308, 322, 2.4], [322, 318, 2.0], [336, 326, 2.6], [350, 314, 2.2], [366, 324, 2.6], [382, 316, 2.0], [398, 322, 2.4], [408, 318, 1.8], [318, 334, 2.0], [342, 336, 2.2], [360, 332, 1.8], [386, 334, 2.2], [402, 334, 1.8], [330, 312, 1.6], [372, 312, 1.6]], "var(--sc-coffee2)"));
        out.push(dots([[314, 328, 1.5], [344, 322, 1.6], [356, 336, 1.5], [378, 330, 1.6], [392, 326, 1.5], [406, 330, 1.4]], "var(--sc-crema)", ".85"));
        out.push(dots([[349, 160, 2.0], [353, 196, 1.7], [348, 236, 2.1], [352, 272, 1.6], [346, 288, 1.8]], "var(--sc-coffee2)"));
      } else if (active === 2) {
        // full steep: concentrate, crema ring, steeping grounds, slow swirl + bubbles
        out.push('<rect x="290" y="176" width="140" height="170" fill="var(--sc-coffee)"/>');
        out.push('<ellipse cx="358" cy="176" rx="57" ry="7.5" fill="var(--sc-crema)"/>');
        out.push('<ellipse cx="360" cy="176.5" rx="44" ry="4.8" fill="var(--sc-coffee)" opacity=".85"/>');
        out.push('<path d="M 302 178 A 57 7.5 0 0 0 414 178" fill="none" stroke="var(--sc-crema)" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>');
        // grounds floating on the surface
        out.push('<g fill="var(--sc-coffee2)">' +
          '<ellipse cx="322" cy="176" rx="4.2" ry="1.8"/><ellipse cx="336" cy="173" rx="3.2" ry="1.6"/>' +
          '<ellipse cx="350" cy="179" rx="4.4" ry="1.8"/><ellipse cx="372" cy="173" rx="3.6" ry="1.6"/>' +
          '<ellipse cx="386" cy="178" rx="4.2" ry="1.8"/><ellipse cx="400" cy="174" rx="3" ry="1.5"/>' +
          '<ellipse cx="362" cy="180" rx="2.6" ry="1.4"/></g>');
        // sediment layer of spent grounds
        out.push('<path d="M 292 344 V 326 C 304 320 318 328 332 322 C 346 316 362 326 378 322 C 392 318 406 324 424 322 V 344 Z" fill="var(--sc-coffee2)"/>');
        out.push(dots([[310, 332, 2.2], [324, 328, 1.8], [338, 334, 2.4], [352, 328, 2.0], [366, 334, 2.2], [382, 328, 2.0], [396, 334, 2.4], [408, 330, 1.8]], "var(--sc-coffee)", ".9"));
        out.push(dots([[318, 337, 1.6], [332, 339, 1.5], [346, 331, 1.6], [360, 338, 1.6], [374, 331, 1.5], [390, 338, 1.6], [402, 326, 1.5]], "var(--sc-crema)", ".8"));
        // suspended fines
        out.push(dots([[318, 214, 1.8], [336, 250, 2.2], [384, 232, 1.8], [402, 268, 2.2], [326, 286, 1.8], [394, 300, 2.0], [412, 216, 1.6], [304, 258, 1.6]], "var(--sc-crema)", ".55"));
        // slow swirl arcs (SMIL rotation only when motion is allowed)
        var sw = "";
        if (!reduced) sw += '<animateTransform attributeName="transform" type="rotate" from="0 358 250" to="360 358 250" dur="11s" repeatCount="indefinite"/>';
        sw += '<path d="M 318 236 C 332 222 352 222 366 236 C 378 248 396 248 408 234" fill="none" stroke="var(--sc-crema)" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>';
        sw += '<path d="M 326 270 C 340 258 360 260 372 272 C 384 284 398 282 408 268" fill="none" stroke="var(--sc-crema)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>';
        out.push("<g>" + sw + "</g>");
        // rising bubbles (CSS-animated, skipped when reduced)
        if (!reduced) {
          var bub = [[330, 306, 3.2, 0], [352, 296, 2.4, 0.45], [376, 310, 3.4, 0.9], [396, 290, 2.6, 1.25], [342, 278, 2.2, 1.6]];
          for (b = 0; b < bub.length; b++) {
            out.push('<circle class="sc-bubble" cx="' + bub[b][0] + '" cy="' + bub[b][1] + '" r="' + bub[b][2] + '" style="animation-delay:' + bub[b][3] + 's"/>');
          }
        } else {
          out.push('<g fill="var(--sc-crema)" stroke="var(--sc-line)" stroke-width="1.4"><circle cx="336" cy="302" r="2.6"/><circle cx="368" cy="292" r="2.2"/><circle cx="392" cy="304" r="2.8"/></g>');
        }
      } else if (active === 4) {
        // emptied after straining: just a few drops clinging to the glass
        out.push(dots([[312, 204, 2.4], [402, 228, 2.0], [336, 172, 1.8], [408, 296, 2.2]], "var(--sc-coffee2)", ".55"));
      }
      out.push("</g>");
      // glass reflections + volume marks
      out.push('<path d="M 304 198 C 302 234 302 282 306 318" fill="none" stroke="var(--sc-paper)" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>');
      out.push('<path d="M 414 208 C 415 222 415 236 414 250" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>');
      out.push('<path d="M 400 260 h 12 M 400 278 h 12 M 400 296 h 8" fill="none" stroke="var(--sc-glass-line)" stroke-width="2" stroke-linecap="round" opacity=".7"/>');
      // screw-band lid
      if (lidOn) {
        out.push('<rect x="311" y="112" width="94" height="20" rx="7" fill="var(--sc-metal)" ' + INK + "/>");
        out.push('<ellipse cx="358" cy="112" rx="47" ry="9.5" fill="var(--sc-metal-2)" ' + INK + "/>");
        out.push('<path d="M 334 122 V 129 M 350 124 V 131 M 366 124 V 131 M 382 122 V 129" fill="none" stroke="var(--sc-line)" stroke-width="1.6" stroke-linecap="round" opacity=".3"/>');
        out.push('<path d="M 330 108 Q 358 99 386 108" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>');
      }
      // steep timer badge while steeping
      if (active === 2) {
        out.push("<g>" +
          '<rect x="316" y="62" width="88" height="24" rx="12" fill="var(--sc-paper)" stroke="var(--sc-line)" stroke-width="2"/>' +
          '<circle cx="331" cy="74" r="6.4" fill="none" stroke="var(--sc-line)" stroke-width="1.8"/>' +
          '<path d="M 331 70.5 V 74 L 334.2 76.2" fill="none" stroke="var(--sc-line)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="342" y="78" font-size="11" font-weight="700" fill="var(--sc-line)">12-24 h</text>' +
          "</g>");
      }
      out.push("</g>");
    }

    /* ==== part 3: fine mesh strainer ========================================== */
    out.push(K.part(3, active));
    // wire handle
    out.push('<path d="' + STRAINER_HANDLE + '" fill="none" stroke="var(--sc-line)" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + STRAINER_HANDLE + '" fill="none" stroke="var(--sc-metal-2)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>');
    // mesh basket
    out.push('<path d="' + STRAINER_CONE + '" fill="var(--sc-metal)" ' + INK + "/>");
    out.push('<g clip-path="url(#coldbrew-strainer-clip)">');
    if (active >= 3) {
      // spent grounds caught in the mesh
      out.push('<path d="M 606 140 C 618 130 630 140 644 132 C 658 128 672 134 682 144 C 678 164 662 186 644 197 C 628 186 610 162 606 140 Z" fill="var(--sc-coffee)"/>');
      out.push(dots([[622, 148, 2.0], [636, 141, 1.8], [650, 150, 2.4], [664, 146, 1.8], [630, 160, 2.2], [644, 168, 2.0], [658, 162, 2.2], [638, 180, 1.8], [650, 178, 1.6], [620, 154, 1.6]], "var(--sc-crema)", ".85"));
      out.push(dots([[628, 172, 1.6], [652, 156, 1.6], [642, 148, 1.5], [666, 154, 1.5], [638, 190, 1.4]], "var(--sc-coffee2)"));
    }
    out.push('<g fill="none" stroke="var(--sc-line)" stroke-width="1.5" stroke-linecap="round" opacity=".32">' +
      '<path d="M 606 128 C 610 148 623 175 640 194"/>' +
      '<path d="M 625 130 C 628 152 635 176 642 195"/>' +
      '<path d="M 644 131 V 196"/>' +
      '<path d="M 663 130 C 660 152 653 176 646 195"/>' +
      '<path d="M 682 128 C 678 148 665 175 648 194"/>' +
      '<path d="M 606 142 Q 644 158 682 142"/>' +
      '<path d="M 616 160 Q 644 172 672 160"/>' +
      '<path d="M 626 176 Q 644 185 662 176"/>' +
      "</g>");
    out.push("</g>");
    // rim ring + basket opening with mesh
    out.push('<ellipse cx="644" cy="116" rx="59" ry="15.5" fill="var(--sc-metal-2)" ' + INK + "/>");
    out.push('<ellipse cx="644" cy="116" rx="52" ry="11.8" fill="var(--sc-metal)" ' + INK2 + "/>");
    out.push('<g fill="none" stroke="var(--sc-line)" stroke-width="1.4" stroke-linecap="round" opacity=".28">' +
      '<path d="M 600 113 Q 644 126 688 113"/>' +
      '<path d="M 610 107 Q 644 118 678 107"/>' +
      '<path d="M 628 105 Q 627 116 631 127"/>' +
      '<path d="M 660 105 Q 661 116 657 127"/>' +
      "</g>");
    if (active >= 3) {
      out.push('<g clip-path="url(#coldbrew-strainer-open-clip)">');
      out.push('<ellipse cx="644" cy="123" rx="36" ry="7" fill="var(--sc-coffee)"/>');
      out.push(dots([[628, 122, 1.6], [646, 124, 1.8], [662, 121, 1.5]], "var(--sc-crema)", ".85"));
      out.push("</g>");
    }
    out.push("</g>");

    /* ==== part 4: serving glass over ice ====================================== */
    out.push(K.part(4, active));
    out.push('<ellipse cx="644" cy="345" rx="36" ry="5" fill="var(--sc-line)" opacity=".07"/>');
    out.push('<path d="' + GLASS_D + '" fill="var(--sc-glass)" fill-opacity=".85" ' + INK + "/>");
    out.push('<ellipse cx="644" cy="226" rx="32" ry="7.5" fill="var(--sc-glass-2)" ' + INK + "/>");
    if (active === 4) {
      // finished drink: concentrate, milk cap and swirl ribbons
      out.push('<g clip-path="url(#coldbrew-glass-clip)">');
      out.push('<rect x="612" y="250" width="64" height="96" fill="var(--sc-coffee)"/>');
      out.push('<path d="M 610 250 H 680 V 264 C 672 272 664 262 656 268 C 648 274 640 264 632 270 C 624 276 616 268 610 272 Z" fill="var(--sc-milk)"/>');
      out.push('<path d="M 620 268 C 634 284 620 300 637 314 C 647 323 650 334 645 346" fill="none" stroke="var(--sc-milk)" stroke-width="8" stroke-linecap="round"/>');
      out.push('<path d="M 662 268 C 656 284 668 294 655 308 C 649 315 650 322 653 330" fill="none" stroke="var(--sc-milk)" stroke-width="6" stroke-linecap="round"/>');
      out.push('<path d="M 624 288 C 632 296 644 296 652 288" fill="none" stroke="var(--sc-crema)" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>');
      out.push('<path d="M 616 252 H 672" fill="none" stroke="var(--sc-crema)" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>');
      out.push("</g>");
      // striped paper straw resting on the rim, then ice floating in front of it
      out.push('<path d="M 647 340 L 688 178" fill="none" stroke="var(--sc-line)" stroke-width="10.6" stroke-linecap="round"/>');
      out.push('<path d="M 647 340 L 688 178" fill="none" stroke="var(--sc-paper)" stroke-width="6.4"/>');
      out.push('<path d="M 647 340 L 688 178" fill="none" stroke="var(--sc-flame)" stroke-width="6.4" stroke-dasharray="5 7"/>');
      out.push('<g clip-path="url(#coldbrew-glass-clip)">');
      out.push(ice(632, 248, 21, -10));
      out.push(ice(656, 252, 19, 13));
      out.push(ice(645, 273, 17, 4, ".82"));
      out.push("</g>");
    } else if (active === 3) {
      // glass filling with concentrate while the strainer drips into it
      out.push('<g clip-path="url(#coldbrew-glass-clip)">');
      out.push('<rect x="612" y="266" width="64" height="80" fill="var(--sc-coffee)"/>');
      out.push('<ellipse cx="644" cy="266" rx="29.5" ry="5.5" fill="var(--sc-crema)"/>');
      out.push('<ellipse cx="644" cy="266.5" rx="22" ry="3.6" fill="var(--sc-coffee)" opacity=".9"/>');
      out.push("</g>");
      out.push('<g clip-path="url(#coldbrew-glass-clip)">');
      out.push(ice(633, 270, 21, -10));
      out.push(ice(656, 274, 19, 13));
      out.push(ice(644, 294, 17, 4, ".8"));
      out.push("</g>");
    } else {
      // cold glass waiting with ice at the bottom
      out.push('<g clip-path="url(#coldbrew-glass-clip)">');
      out.push(ice(634, 319, 21, -10));
      out.push(ice(655, 325, 18, 13));
      out.push(ice(642, 301, 19, 5));
      out.push("</g>");
    }
    // glass shine
    out.push('<path d="M 621 246 C 620 274 623 306 628 330" fill="none" stroke="var(--sc-paper)" stroke-width="3" stroke-linecap="round" opacity=".5"/>');
    out.push('<path d="M 668 246 C 669 260 669 272 668 284" fill="none" stroke="var(--sc-paper)" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>');
    if (active === 4) {
      // chilled glints beside the finished glass
      out.push(glint(602, 230, 6));
      out.push(glint(605, 251, 3.5));
    }
    out.push("</g>");

    /* ---- moving liquid / grounds (drawn over the apparatus) ------------------- */
    if (active === 0) {
      var pour = "M 132 130 C 156 56 272 44 354 130";
      out.push(K.stream(pour, { color: "water", width: 5.5, dur: 0.7, reduced: reduced }));
      out.push(K.drops("M 296 86 C 320 98 342 110 354 130", { color: "water", r: 3.4, count: 2, dur: 1.0, reduced: reduced }));
    } else if (active === 1) {
      var toss = "M 214 248 C 240 150 296 106 340 128";
      out.push(K.drops(toss, { color: "coffee", r: 4.0, count: 4, dur: 1.6, reduced: reduced }));
      out.push(K.drops("M 218 250 C 246 158 300 114 344 132", { color: "coffee2", r: 2.8, count: 3, dur: 1.6, reduced: reduced }));
    } else if (active === 3) {
      var strainPour = "M 530 121 C 550 116 580 112 606 121";
      out.push(K.stream(strainPour, { color: "coffee", width: 5.2, dur: 0.7, reduced: reduced }));
      out.push(K.drops("M 556 113 C 574 111 592 113 607 122", { color: "coffee", r: 3.4, count: 2, dur: 0.9, reduced: reduced }));
      out.push(K.stream("M 644 198 L 644 232", { color: "coffee", width: 4, dur: 0.7, reduced: reduced }));
      out.push(K.drops("M 644 200 L 644 262", { color: "coffee", r: 3.2, count: 2, dur: 1.0, reduced: reduced }));
    }

    /* ---- leaders + labels (every flow node) ----------------------------------- */
    out.push(K.leader("M 528 363 C 526 300 540 214 599 139"));
    out.push(K.label(80, 376, "Cold Water", st(0, active)));
    out.push(K.label(202, 376, "Grounds", st(1, active)));
    out.push(K.label(352, 376, "Steep Jar", st(2, active)));
    out.push(K.label(520, 376, "Strainer", st(3, active)));
    out.push(K.label(644, 376, "Glass", st(4, active)));

    return out.join("");
  }

  window.BREW_SCENES = window.BREW_SCENES || {};
  window.BREW_SCENES["cold-brew"] = {
    label: "Cold brew jar",
    viewBox: "0 0 720 400",
    render: render
  };
})();
