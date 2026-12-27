// Body details: height, birthday, and the sizes he measures with a tape.

PAGE_VIEWS.n4body = () => {
  const c = homeSettings(),
    b = c.body,
    u = b.unit;
  const Z = shapeSizes();
  let h =
    Z[0] && Z[2]
      ? '<div class="pf-hero">' +
        graphSvg(
          240,
          206,
          "<defs>" +
            shapeInk("pfbd", 0, 240) +
            '</defs><path fill="none" stroke="url(#pfbd)" stroke-width="1.2" stroke-linecap="round" d="' +
            shapePaths(120, 234, 206, [Z[0], Z[1] || (Z[0] + Z[2]) / 2, Z[2]], 33) +
            '"/>'
        ) +
        "</div>"
      : "";
  h += settingsGroup(
    settingsRow("Height", b.h ? b.h + " cm" : "Add", "n4bset", { attr: ' data-k="h"' }) +
      settingsRow("Birthday", b.bd || "Add", "n4bset", { attr: ' data-k="bd"' }) +
      settingsRow("Sex", b.sex || "Add", "n4bset", { attr: ' data-k="sex"' })
  );
  h += settingsGroup(
    settingsRow("Starting weight", goalStartWeight(c) ? fmtNumber(goalStartWeight(c)) + " kg" : "Add", "n4bset", { attr: ' data-k="w0"' }) +
      settingsRow("Goal weight", b.wg ? b.wg + " kg" : "Add", "n4bset", { attr: ' data-k="wg"' }),
    "Weight"
  );
  h += settingsGroup(
    c.meas
      .map(m => settingsRow(esc(m.n), m.v ? (+m.v).toFixed(1) + " " + u : "Add", "n4mset", { attr: ' data-id="' + m.id + '"' }))
      .join("") + settingsRow("Add a measurement", "", "n4madd", { blue: true }),
    "Sizes"
  );
  h += choiceLine(
    "Sizes in",
    [
      ["in", "Inches"],
      ["cm", "Centimetres"],
    ],
    u,
    picksWith("n4unit"),
    "Weight is always in kilograms"
  );
  return settingsPage("n4body", "Body", h);
};
ACT.n4bset = el => {
  const k = el.dataset.k,
    b = homeSettings().body,
    L = { h: ["Height", "cm"], w0: ["Starting weight", "kg"], wg: ["Goal weight", "kg"] };
  if (k === "sex")
    return openPickSheet(
      "Sex",
      "",
      '<div class="n4-pk1">' +
        ["Male", "Female", "Prefer not to say"]
          .map(
            o =>
              '<button class="n4-sr" data-a="n4bpick" data-k="sex" data-v="' +
              o +
              '"><span class="n4-st">' +
              o +
              "</span>" +
              (b.sex === o ? CHECK_ICON : "") +
              "</button>"
          )
          .join("") +
        "</div>"
    );
  if (k === "bd")
    return openPickSheet(
      "Birthday",
      "",
      '<div class="n4-ed"><label>Birthday<input id="n4bv" type="date" value="' +
        esc(b.bdIso || "") +
        '"></label><button class="n4-edsave" data-a="n4bsave" data-k="bd">Save</button></div>'
    );
  openPickSheet(
    L[k][0],
    "",
    '<div class="n4-ed"><label>' +
      L[k][0] +
      " (" +
      L[k][1] +
      ')<input id="n4bv" inputmode="decimal" value="' +
      ((k === "w0" ? goalStartWeight(homeSettings()) : b[k]) || "") +
      '"></label><button class="n4-edsave" data-a="n4bsave" data-k="' +
      k +
      '">Save</button></div>'
  );
  setTimeout(() => {
    const i = $("#n4bv");
    if (i) i.focus();
  }, 350);
};
ACT.n4bpick = el => {
  const c = homeSettings();
  c.body[el.dataset.k] = el.dataset.v;
  saveHomeSettings({ body: c.body });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4bsave = el => {
  const k = el.dataset.k,
    v = $("#n4bv").value.trim(),
    c = homeSettings();
  if (k === "bd") {
    if (!v) return closeSheet();
    const p = v.split("-");
    c.body.bdIso = v;
    c.body.bd = +p[2] + " " + MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0];
  } else {
    const x = parseFloat(v.replace(",", "."));
    if (!(x > 0)) return toast("Type a number");
    c.body[k] = Math.round(x * 10) / 10;
    if (k === "w0") c.body.w0t = 1;
  }
  saveHomeSettings({ body: c.body });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4mset = el => {
  const c = homeSettings(),
    m = c.meas.find(x => x.id === el.dataset.id);
  if (!m) return;
  openPickSheet(
    m.n,
    "",
    '<div class="n4-ed"><label>' +
      esc(m.n) +
      " (" +
      c.body.unit +
      ')<input id="n4mv" inputmode="decimal" value="' +
      (m.v || "") +
      '"></label><button class="n4-edsave" data-a="n4msave" data-id="' +
      m.id +
      '">Save</button>' +
      '<button class="n4-edrm" data-a="n4mrm" data-id="' +
      m.id +
      '">Remove ' +
      esc(m.n) +
      "</button></div>"
  );
  setTimeout(() => {
    const i = $("#n4mv");
    if (i) i.focus();
  }, 350);
};
ACT.n4msave = el => {
  const c = homeSettings(),
    m = c.meas.find(x => x.id === el.dataset.id),
    x = parseFloat($("#n4mv").value.replace(",", "."));
  if (!m) return;
  if (!(x > 0)) return toast("Type a number");
  m.v = Math.round(x * 10) / 10;
  saveHomeSettings({ meas: c.meas });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4mrm = el => {
  const c = homeSettings(),
    id = el.dataset.id;
  saveHomeSettings({ meas: c.meas.filter(x => x.id !== id), dash: c.dash.filter(x => x !== "b-" + id) });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4madd = () => {
  openPickSheet(
    "Add a measurement",
    "",
    '<div class="n4-ed"><label>Name<input id="n4mn" placeholder="For example Hips, Forearm, Neck"></label><p class="n4-edh">Body part for its picture</p><div class="n4-parts">' +
      Object.keys(BODY_PARTS)
        .map(
          (p, i) =>
            '<button class="n4-part' +
            (i ? "" : " n4-on") +
            '" data-a="n4mpart" data-p="' +
            p +
            '"><img src="' +
            cardPicture(p) +
            '" alt=""><span>' +
            BODY_PARTS[p] +
            "</span></button>"
        )
        .join("") +
      '</div><button class="n4-edsave" data-a="n4maddsave">Add</button></div>'
  );
};
ACT.n4mpart = el => {
  $$("#sheet .n4-part").forEach(b => b.classList.toggle("n4-on", b === el));
  const n = $("#n4mn");
  if (n && !n.value) n.placeholder = BODY_PARTS[el.dataset.p];
};
ACT.n4maddsave = () => {
  const on = $("#sheet .n4-part.n4-on"),
    p = on ? on.dataset.p : "waist",
    n = $("#n4mn").value.trim() || BODY_PARTS[p],
    c = homeSettings();
  c.meas.push({ id: "x" + Date.now().toString(36), n, p, v: 0 });
  saveHomeSettings({ meas: c.meas });
  haptic();
  closeSheet();
  renderPage(true);
  toast(n + " added");
};
const ddmmyyyy = d => d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4);
function entrySheet(d, kind) {
  kind = kind || "scale";
  entryDay = d;
  entryKind = kind;
  const w = S.weights[d],
    wa = S.waists[d],
    fut = d > today();
  padValues.eW = w ? String(weightUnit === "lb" ? Math.round(w.kg * 2.2046226 * 10) / 10 : w.kg) : "";
  padValues.eBf = w && w.bf != null ? String(w.bf) : "";
  padValues.eWa = wa ? String(wa.inch) : "";
  const title =
    '<label class="dpick">' + ddmmyyyy(d) + " " + ICON.chevSmallDown + '<input type="date" id="entryDate" value="' + d + '"></label>';
  const has = kind === "waist" ? wa : w;
  const right = has ? '<button class="ib plain" data-a="entryDel" aria-label="Delete">' + ICON.trash + "</button>" : "";
  const body = fut
    ? '<p class="hint" style="margin-top:6px">This day has not happened yet. Pick today or an earlier day.</p>'
    : kind === "waist"
      ? '<div class="ef one"><div><label>Waist</label>' +
        numberField("eWa", padValues.eWa, "in", "Waist", "0.25") +
        '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>'
      : "" +
        '<div class="ef one"><div><label>Weight</label>' +
        numberField("eW", padValues.eW, weightUnit, "Weight", "0.1") +
        '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>';
  openSheet("", kind === "waist" ? "Waist" : "Scale Weight", body, { titleHtml: title, right, name: "entry" });
  if (!fut && !has)
    setTimeout(() => {
      const f = $('[data-k="' + (kind === "waist" ? "eWa" : "eW") + '"]');
      if (f) ACT.gpOpen(f);
    }, 380);
}
let entryKind = "scale";
let weightUnit = (() => {
  try {
    return localStorage.getItem("nitfit:wunit") || "kg";
  } catch (_) {
    return "kg";
  }
})();
ACT.weightSheet = el => entrySheet((el && el.dataset && el.dataset.d) || today(), "scale");
ACT.entrySave = () => {
  closeNumberPad();
  const d = entryDay,
    raw = numIn(padValues.eW),
    kg = raw == null ? null : weightUnit === "lb" ? raw / 2.2046226 : raw,
    bf = null,
    inch = numIn(padValues.eWa);
  if (entryKind === "waist") {
    if (inch == null) return toast("Type your waist");
    if (inch < 20 || inch > 50) return toast("Waist should be in inches");
    addEvent("waist.logged", { inch: Math.round(inch * 4) / 4 }, d);
  } else {
    if (kg == null) return toast("Type your weight");
    if (kg < 35 || kg > 150) return toast("Weight should be in kg");
    if (bf != null && (bf < 3 || bf > 40)) return toast("Body fat should be a %");
    addEvent(
      "weight.logged",
      bf == null ? { kg: Math.round(kg * 10) / 10 } : { kg: Math.round(kg * 10) / 10, bf: Math.round(bf * 10) / 10 },
      d
    );
  }
  haptic();
  closeSheet();
  toast("Saved");
  render();
  if (PAGE) renderPage(true);
};
ACT.entryDel = el => {
  if (el.dataset.sure !== "1") {
    el.dataset.sure = "1";
    el.classList.add("warn");
    toast("Tap the bin again to delete");
    return;
  }
  const d = entryDay,
    x = entryKind === "waist" ? S.waists[d] : S.weights[d];
  if (x) addEvent("entity.deleted", { ref: x.id });
  if (x && entryKind !== "waist")
    EV.filter(e => e.type === "weight.logged" && e.d === d && e.id !== x.id).forEach(e => addEvent("entity.deleted", { ref: e.id })); // a weight that was edited is really gone, the older number no longer comes back
  rebuild();
  closeSheet();
  toast("Deleted");
  render();
  if (PAGE) renderPage(true);
};
const MEASURES = [
  ["armR", "Arm, relaxed"],
  ["armF", "Arm, flexed"],
  ["calf", "Calf"],
  ["neck", "Neck"],
  ["thigh", "Thigh"],
  ["chest", "Chest"],
];
ACT.saveMeas = () => {
  closeNumberPad();
  const p = {};
  MEASURES.forEach(([k]) => {
    const v = numIn(padValues["m:" + k]);
    if (v != null) p[k] = v;
  });
  if (!Object.keys(p).length) return toast("Type at least one");
  addEvent("measure.logged", p);
  closeSheet();
  toast("Saved");
  render();
};
