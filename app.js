(function () {
  "use strict";

  var ORDER = ["v60", "moka-pot", "espresso", "cold-brew", "french-press", "aeropress"];
  var methods = window.BREW_METHODS || {};
  var ids = ORDER.filter(function (id) { return methods[id]; });
  Object.keys(methods).forEach(function (id) {
    if (ids.indexOf(id) === -1) ids.push(id);
  });

  var currentId = ids[0] || null;
  var activeStep = 0;

  function $(sel) { return document.querySelector(sel); }

  function renderProgress() {
    var done = 0;
    ids.forEach(function (id) {
      if (localStorage.getItem("brew:done:" + id) === "1") done++;
    });
    var pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    $("#progress-fill").style.width = pct + "%";
    $("#progress-count").textContent = done + " / " + ids.length + " COMPLETE";
  }

  function renderList() {
    var nav = $("#method-list");
    nav.innerHTML = "";
    ids.forEach(function (id) {
      var m = methods[id];
      var btn = document.createElement("button");
      btn.className = "method-item" + (id === currentId ? " is-active" : "");
      var name = document.createElement("span");
      name.className = "method-item__name";
      name.textContent = m.name;
      var meta = document.createElement("span");
      meta.className = "method-item__meta";
      meta.textContent = m.badge + "  ·  " + m.steps.length + " steps";
      btn.appendChild(name);
      btn.appendChild(meta);
      btn.addEventListener("click", function () {
        currentId = id;
        activeStep = 0;
        render();
      });
      nav.appendChild(btn);
    });
  }

  function renderFacts() {
    var m = methods[currentId];
    var grid = $("#facts");
    grid.innerHTML = "";
    m.overview.forEach(function (row) {
      var item = document.createElement("div");
      item.className = "fact";
      var label = document.createElement("span");
      label.className = "fact__label";
      label.textContent = row.label;
      var value = document.createElement("span");
      value.className = "fact__value";
      value.textContent = row.value;
      item.appendChild(label);
      item.appendChild(value);
      grid.appendChild(item);
    });
  }

  function renderSteps() {
    var m = methods[currentId];
    var list = $("#step-list");
    list.innerHTML = "";
    m.steps.forEach(function (step, i) {
      var li = document.createElement("li");
      li.className = "step" + (i === activeStep ? " is-active" : "") + (i < activeStep ? " is-done" : "");
      var btn = document.createElement("button");
      btn.className = "step__btn";
      var num = document.createElement("span");
      num.className = "step__num";
      num.textContent = String(i + 1);
      var body = document.createElement("span");
      body.className = "step__body";
      var title = document.createElement("span");
      title.className = "step__title";
      title.textContent = step.title;
      var sub = document.createElement("span");
      sub.className = "step__sub";
      sub.textContent = step.detail;
      body.appendChild(title);
      body.appendChild(sub);
      btn.appendChild(num);
      btn.appendChild(body);
      btn.addEventListener("click", function () {
        activeStep = i;
        renderSteps();
        renderStepDetail();
        renderFlow();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderStepDetail() {
    var m = methods[currentId];
    var step = m.steps[activeStep];
    var box = $("#step-detail");
    box.innerHTML = "";

    var head = document.createElement("div");
    head.className = "step-detail__head";
    var num = document.createElement("span");
    num.className = "step-detail__num";
    num.textContent = "STEP " + (activeStep + 1) + " OF " + m.steps.length;
    var title = document.createElement("h3");
    title.className = "step-detail__title";
    title.textContent = step.title;
    head.appendChild(num);
    head.appendChild(title);
    box.appendChild(head);

    var desc = document.createElement("p");
    desc.className = "step-detail__desc";
    desc.textContent = step.detail;
    box.appendChild(desc);

    if (step.note) {
      var note = document.createElement("div");
      note.className = "step-detail__note";
      var nl = document.createElement("span");
      nl.className = "step-detail__note-label";
      nl.textContent = step.note.label;
      var nv = document.createElement("span");
      nv.className = "step-detail__note-value";
      nv.textContent = step.note.value;
      note.appendChild(nl);
      note.appendChild(nv);
      box.appendChild(note);
    }

    var nav = document.createElement("div");
    nav.className = "step-detail__nav";
    var prev = document.createElement("button");
    prev.className = "btn";
    prev.textContent = "Prev";
    prev.disabled = activeStep === 0;
    prev.addEventListener("click", function () {
      if (activeStep > 0) { activeStep--; render(); }
    });
    var next = document.createElement("button");
    next.className = "btn btn--primary";
    next.textContent = activeStep === m.steps.length - 1 ? "Finish method" : "Next";
    next.addEventListener("click", function () {
      if (activeStep < m.steps.length - 1) {
        activeStep++;
        render();
      } else {
        localStorage.setItem("brew:done:" + currentId, "1");
        var idx = ids.indexOf(currentId);
        if (idx < ids.length - 1) { currentId = ids[idx + 1]; activeStep = 0; }
        render();
      }
    });
    nav.appendChild(prev);
    nav.appendChild(next);
    box.appendChild(nav);
  }

  function renderFlow() {
    var m = methods[currentId];
    if (window.BrewFlow) window.BrewFlow.render($("#flow-container"), m, activeStep);
    if (window.BrewLog) window.BrewLog.render($("#log-container"), m, activeStep);
  }

  function render() {
    if (!currentId) { return; }
    var m = methods[currentId];
    document.title = m.name + " · Brew Protocol";
    $("#method-badge").textContent = m.badge;
    $("#method-name").textContent = m.name;
    $("#method-desc").textContent = m.description;
    $("#now-brewing").textContent = "NOW BREWING  " + m.name.toUpperCase() + "  ·  " + m.badge;
    renderList();
    renderFacts();
    renderSteps();
    renderStepDetail();
    renderFlow();
    renderProgress();
  }

  render();
})();
