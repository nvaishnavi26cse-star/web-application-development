/* Attendance Margin Calculator & Student Dashboard — Pure JS */
(function () {
  "use strict";

  // Exact same dataset as ../attendance_dashboard.c
  const SUBJECTS = [
    { code: "DSA",  name: "Data Structures & Alg", held: 48 },
    { code: "OS",   name: "Operating Systems",     held: 44 },
    { code: "DBMS", name: "Database Management",   held: 46 },
    { code: "CN",   name: "Computer Networks",     held: 42 },
    { code: "DM",   name: "Discrete Mathematics",  held: 45 },
    { code: "SE",   name: "Software Engineering",  held: 40 },
    { code: "DLD",  name: "Digital Logic Design",  held: 42 }
  ];

  const STUDENTS = [
    { roll: "CS26-01", name: "Aarav Sharma",  marks: [91, 88, 93, 86, 90, 89, 87], attended: [45, 41, 44, 39, 42, 37, 39] },
    { roll: "CS26-02", name: "Diya Patel",    marks: [84, 82, 88, 79, 85, 86, 80], attended: [42, 39, 41, 37, 40, 35, 37] },
    { roll: "CS26-03", name: "Rohan Verma",   marks: [72, 68, 74, 65, 70, 76, 69], attended: [39, 36, 37, 34, 36, 33, 34] },
    { roll: "CS26-04", name: "Ananya Nair",   marks: [95, 92, 96, 91, 94, 93, 95], attended: [46, 42, 44, 40, 43, 38, 40] },
    { roll: "CS26-05", name: "Kabir Mehta",   marks: [58, 54, 61, 52, 56, 63, 55], attended: [33, 29, 32, 28, 31, 28, 28] },
    { roll: "CS26-06", name: "Sneha Reddy",   marks: [81, 79, 85, 77, 82, 84, 80], attended: [41, 38, 40, 36, 39, 35, 36] },
    { roll: "CS26-07", name: "Vikram Singh",  marks: [64, 61, 66, 59, 62, 68, 60], attended: [35, 32, 34, 30, 32, 29, 30] },
    { roll: "CS26-08", name: "Priya Iyer",    marks: [89, 86, 90, 84, 88, 87, 85], attended: [44, 40, 42, 38, 41, 36, 38] },
    { roll: "CS26-09", name: "Arjun Gupta",   marks: [71, 67, 73, 68, 69, 74, 66], attended: [38, 34, 36, 33, 35, 31, 33] },
    { roll: "CS26-10", name: "Meera Joshi",   marks: [83, 80, 86, 78, 84, 85, 82], attended: [42, 38, 41, 37, 39, 35, 37] },
    { roll: "CS26-11", name: "Karthik Rao",   marks: [52, 49, 55, 48, 51, 57, 50], attended: [31, 28, 29, 26, 28, 25, 27] },
    { roll: "CS26-12", name: "Neha Kulkarni", marks: [76, 74, 79, 72, 75, 80, 73], attended: [40, 36, 38, 34, 37, 33, 35] },
    { roll: "CS26-13", name: "Siddharth Das", marks: [69, 66, 71, 64, 67, 72, 68], attended: [37, 33, 35, 32, 34, 31, 32] },
    { roll: "CS26-14", name: "Pooja Menon",   marks: [88, 85, 92, 83, 89, 90, 86], attended: [44, 40, 43, 39, 41, 37, 39] },
    { roll: "CS26-15", name: "Aditya Bansal", marks: [66, 63, 68, 62, 65, 70, 64], attended: [36, 32, 34, 31, 33, 30, 31] },
    { roll: "CS26-16", name: "Kavya Pillai",  marks: [79, 77, 82, 75, 78, 81, 76], attended: [40, 37, 39, 35, 38, 34, 36] },
    { roll: "CS26-17", name: "Rahul Desai",   marks: [47, 45, 50, 44, 48, 52, 46], attended: [28, 25, 27, 24, 26, 24, 25] },
    { roll: "CS26-18", name: "Ishita Sen",    marks: [86, 84, 89, 82, 87, 88, 83], attended: [43, 40, 42, 38, 40, 36, 38] },
    { roll: "CS26-19", name: "Nikhil Kumar",  marks: [68, 65, 70, 63, 67, 71, 66], attended: [36, 33, 35, 32, 34, 30, 31] },
    { roll: "CS26-20", name: "Tanvi Bhat",    marks: [82, 78, 84, 76, 81, 83, 79], attended: [41, 37, 39, 36, 38, 34, 36] }
  ];

  const TOTAL_HELD = SUBJECTS.reduce((sum, s) => sum + s.held, 0);

  // Core exact-integer margin calculation (BigInt avoids precision issues)
  function calcMargin(held, attended, targetPct) {
    if (held <= 0 || attended < 0 || attended > held || targetPct <= 0 || targetPct >= 100) {
      return { meets: false, canMiss: 0, needAttend: 0 };
    }
    const lhs = BigInt(attended) * 100n;
    const rhs = BigInt(targetPct) * BigInt(held);
    if (lhs >= rhs) {
      return {
        meets: true,
        canMiss: Number((lhs - rhs) / BigInt(targetPct)),
        needAttend: 0
      };
    }
    const num = rhs - lhs;
    const den = 100n - BigInt(targetPct);
    return {
      meets: false,
      canMiss: 0,
      needAttend: Number((num + den - 1n) / den)
    };
  }

  function calcPct(attended, held) {
    return held > 0 ? (attended * 100) / held : 0;
  }

  function getStatus(pct) {
    if (pct + 1e-9 >= 85) return "SAFE";
    if (pct + 1e-9 >= 75) return "WARN";
    return "RISK";
  }

  function statusClass(status) {
    return status.toLowerCase();
  }

  function getGrade(avg) {
    if (avg >= 90) return "A+";
    if (avg >= 80) return "A";
    if (avg >= 70) return "B+";
    if (avg >= 60) return "B";
    if (avg >= 50) return "C";
    if (avg >= 40) return "D";
    return "F";
  }

  function colLetter(index) {
    let s = "";
    let n = index;
    while (n >= 0) {
      s = String.fromCharCode((n % 26) + 65) + s;
      n = Math.floor(n / 26) - 1;
    }
    return s;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeSummary(student, idx) {
    const totalMarks = student.marks.reduce((a, b) => a + b, 0);
    const totalAtt = student.attended.reduce((a, b) => a + b, 0);
    const avgMarks = totalMarks / SUBJECTS.length;
    const pct = calcPct(totalAtt, TOTAL_HELD);
    const m75 = calcMargin(TOTAL_HELD, totalAtt, 75);
    const m85 = calcMargin(TOTAL_HELD, totalAtt, 85);
    return {
      idx,
      roll: student.roll,
      name: student.name,
      marks: student.marks,
      attended: student.attended,
      totalMarks,
      avgMarks,
      grade: getGrade(avgMarks),
      totalHeld: TOTAL_HELD,
      totalAtt,
      pct,
      status: getStatus(pct),
      m75,
      m85
    };
  }

  const SUMMARIES = STUDENTS.map(computeSummary);

  // State
  let dashFilter = "ALL";
  let dashSort = "roll";
  let currentSheet = "marks";
  let excelSearch = "";
  let excelFilter = "ALL";
  let selectedReportIdx = 0;

  // Helpers
  function $(id) {
    return document.getElementById(id);
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  function openStudentReport(idx) {
    selectedReportIdx = idx;
    $("reportStudentSelect").value = String(idx);
    renderReportCard();
    switchTab("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem("am-theme");
    const theme = saved === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    $("themeIcon").textContent = theme === "dark" ? "\u2600" : "\u263E";

    $("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("am-theme", next);
      $("themeIcon").textContent = next === "dark" ? "\u2600" : "\u263E";
    });
  }

  // 1. Margin Calculator
  function renderVerdict(cardId, badgeId, mainId, detailId, held, att, targetPct) {
    const m = calcMargin(held, att, targetPct);
    const card = $(cardId);
    const badge = $(badgeId);
    const main = $(mainId);
    const detail = $(detailId);

    card.classList.remove("is-safe", "is-short");
    badge.className = "badge";

    if (m.meets) {
      card.classList.add("is-safe");
      badge.classList.add("badge-safe");
      badge.textContent = "SAFE";
      main.textContent = `Can safely miss ${m.canMiss} ${m.canMiss === 1 ? "class" : "classes"}`;
      const okPct = calcPct(att, held + m.canMiss);
      const dropPct = calcPct(att, held + m.canMiss + 1);
      detail.textContent = `Miss ${m.canMiss}: ${att}/${held + m.canMiss} = ${okPct.toFixed(2)}% | Miss ${m.canMiss + 1}: ${dropPct.toFixed(2)}%`;
    } else {
      card.classList.add("is-short");
      badge.classList.add("badge-risk");
      badge.textContent = "SHORT";
      main.textContent = `Must attend ${m.needAttend} ${m.needAttend === 1 ? "class" : "classes"}`;
      const hitPct = calcPct(att + m.needAttend, held + m.needAttend);
      detail.textContent = `Attend ${m.needAttend} straight: ${att + m.needAttend}/${held + m.needAttend} = ${hitPct.toFixed(2)}%`;
    }
  }

  function updateCalculator() {
    const held = parseInt($("heldInput").value, 10);
    const att = parseInt($("attendedInput").value, 10);
    const plannedRaw = parseInt($("plannedInput").value, 10);
    const planned = Number.isNaN(plannedRaw) ? 0 : plannedRaw;
    const customTarget = parseInt($("customTargetInput").value, 10);
    const errEl = $("calcError");
    const bannerEl = $("predictionBanner");

    $("customTargetLabel").textContent = `${customTarget}%`;
    $("titleCustom").textContent = `${customTarget}% Custom`;

    if (Number.isNaN(held) || held <= 0) {
      errEl.hidden = false;
      errEl.textContent = "Total classes held must be greater than 0.";
      return;
    }
    if (Number.isNaN(att) || att < 0 || att > held) {
      errEl.hidden = false;
      errEl.textContent = `Classes attended must be between 0 and ${held}.`;
      return;
    }
    if (planned < 0) {
      errEl.hidden = false;
      errEl.textContent = "Planned future absences cannot be negative.";
      return;
    }

    errEl.hidden = true;
    const effHeld = held + planned;
    const curPct = calcPct(att, held);
    const pct = calcPct(att, effHeld);
    const status = getStatus(pct);
    const cls = statusClass(status);

    $("calcCurrentPct").textContent = `${pct.toFixed(2)}%`;
    $("calcSummaryMeta").textContent = planned > 0
      ? `Predicted after ${planned} planned leave${planned === 1 ? "" : "s"} (${att}/${effHeld} held)`
      : `${att} attended \u00B7 ${held - att} missed \u00B7 ${held} held`;
    $("calcStatusBadge").className = `badge badge-${cls}`;
    $("calcStatusBadge").textContent = status;

    if (planned > 0) {
      bannerEl.hidden = false;
      bannerEl.textContent = `Current attendance: ${curPct.toFixed(2)}% (${att}/${held}) \u2192 Drops to ${pct.toFixed(2)}% (${att}/${effHeld}) after ${planned} planned absence${planned === 1 ? "" : "s"}. Margins below are calculated from this predicted state.`;
    } else {
      bannerEl.hidden = true;
    }

    const fill = $("calcGaugeFill");
    fill.className = `gauge-fill ${cls}`;
    fill.style.width = `${Math.min(100, Math.max(0, pct))}%`;

    renderVerdict("verdict75", "badge75", "main75", "detail75", effHeld, att, 75);
    renderVerdict("verdict85", "badge85", "main85", "detail85", effHeld, att, 85);
    renderVerdict("verdictCustom", "badgeCustom", "mainCustom", "detailCustom", effHeld, att, customTarget);

    // What-if rows (starting from predicted state after any planned absences)
    const deltas = [1, 2, 3, 5, 10];
    $("whatIfBody").innerHTML = deltas.map((d) => {
      const pAtt = calcPct(att + d, effHeld + d);
      const sAtt = getStatus(pAtt);
      const pMiss = calcPct(att, effHeld + d);
      const sMiss = getStatus(pMiss);
      return `
        <tr>
          <td><strong>+${d} ${d === 1 ? "class" : "classes"}</strong></td>
          <td>${att + d} / ${effHeld + d}</td>
          <td><strong>${pAtt.toFixed(2)}%</strong> <span class="badge badge-${statusClass(sAtt)}">${sAtt}</span></td>
          <td>${att} / ${effHeld + d}</td>
          <td><strong>${pMiss.toFixed(2)}%</strong> <span class="badge badge-${statusClass(sMiss)}">${sMiss}</span></td>
        </tr>
      `;
    }).join("");
  }

  function initCalculator() {
    const stuSel = $("calcStudentSelect");
    const subSel = $("calcSubjectSelect");

    stuSel.innerHTML = `<option value="">-- Pick student --</option>` +
      STUDENTS.map((s, i) => `<option value="${i}">${s.roll} - ${escapeHtml(s.name)}</option>`).join("");
    subSel.innerHTML = `<option value="ALL">All 7 Subjects (${TOTAL_HELD})</option>` +
      SUBJECTS.map((s, j) => `<option value="${j}">${s.code} (${s.held} held)</option>`).join("");

    const applyDatasetSelection = () => {
      if (stuSel.value === "") return;
      const st = STUDENTS[Number(stuSel.value)];
      if (subSel.value === "ALL") {
        $("heldInput").value = String(TOTAL_HELD);
        $("attendedInput").value = String(st.attended.reduce((a, b) => a + b, 0));
      } else {
        const j = Number(subSel.value);
        $("heldInput").value = String(SUBJECTS[j].held);
        $("attendedInput").value = String(st.attended[j]);
      }
      updateCalculator();
    };

    stuSel.addEventListener("change", applyDatasetSelection);
    subSel.addEventListener("change", applyDatasetSelection);
    $("heldInput").addEventListener("input", updateCalculator);
    $("attendedInput").addEventListener("input", updateCalculator);
    $("plannedInput").addEventListener("input", updateCalculator);
    $("customTargetInput").addEventListener("input", updateCalculator);

    document.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        $("heldInput").value = chip.dataset.held;
        $("attendedInput").value = chip.dataset.att;
        $("plannedInput").value = chip.dataset.plan || "0";
        stuSel.value = "";
        updateCalculator();
      });
    });

    updateCalculator();
  }

  // 2. Dashboard Bar Charts
  function renderKpis() {
    const avgAtt = SUMMARIES.reduce((s, r) => s + r.pct, 0) / SUMMARIES.length;
    const avgMark = SUMMARIES.reduce((s, r) => s + r.avgMarks, 0) / SUMMARIES.length;
    const safe = SUMMARIES.filter((r) => r.status === "SAFE").length;
    const warn = SUMMARIES.filter((r) => r.status === "WARN").length;
    const risk = SUMMARIES.filter((r) => r.status === "RISK").length;
    const best = [...SUMMARIES].sort((a, b) => b.pct - a.pct)[0];
    const worst = [...SUMMARIES].sort((a, b) => a.pct - b.pct)[0];

    $("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Class Avg Attendance</div>
        <div class="kpi-value">${avgAtt.toFixed(1)}%</div>
        <div class="kpi-sub">${TOTAL_HELD} classes held</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Class Avg Marks</div>
        <div class="kpi-value">${avgMark.toFixed(1)}</div>
        <div class="kpi-sub">out of 100 per subject</div>
      </div>
      <div class="kpi-card safe">
        <div class="kpi-label">Safe (&ge; 85%)</div>
        <div class="kpi-value">${safe} / 20</div>
        <div class="kpi-sub">${((safe / 20) * 100).toFixed(0)}% of class</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-label">Warning (75–84%)</div>
        <div class="kpi-value">${warn} / 20</div>
        <div class="kpi-sub">${((warn / 20) * 100).toFixed(0)}% of class</div>
      </div>
      <div class="kpi-card risk">
        <div class="kpi-label">At Risk (&lt; 75%)</div>
        <div class="kpi-value">${risk} / 20</div>
        <div class="kpi-sub">${((risk / 20) * 100).toFixed(0)}% of class</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Highest / Lowest</div>
        <div class="kpi-value" style="font-size:1.12rem">${best.pct.toFixed(1)}% / ${worst.pct.toFixed(1)}%</div>
        <div class="kpi-sub">${escapeHtml(best.name)} / ${escapeHtml(worst.name)}</div>
      </div>
    `;
  }

  function renderStudentBarChart() {
    let list = SUMMARIES.filter((s) => dashFilter === "ALL" || s.status === dashFilter);

    if (dashSort === "att-desc") list.sort((a, b) => b.pct - a.pct);
    else if (dashSort === "att-asc") list.sort((a, b) => a.pct - b.pct);
    else if (dashSort === "marks-desc") list.sort((a, b) => b.avgMarks - a.avgMarks);
    else list.sort((a, b) => a.idx - b.idx);

    const axis = `
      <div class="bar-axis-row">
        <div class="muted-small" style="font-weight:700">Student</div>
        <div class="bar-axis">
          <span style="left:0%">0%</span>
          <span style="left:25%">25%</span>
          <span style="left:50%">50%</span>
          <span style="left:75%;font-weight:700">75%</span>
          <span style="left:85%;font-weight:700">85%</span>
          <span style="left:100%">100%</span>
        </div>
        <div class="muted-small" style="text-align:right;font-weight:700">Pct / Status</div>
      </div>
    `;

    const rows = list.map((s) => {
      const cls = statusClass(s.status);
      return `
        <div class="bar-row clickable" data-idx="${s.idx}" title="Click to open ${escapeHtml(s.name)}'s report card">
          <div class="bar-label"><span class="roll-tag">${s.roll.slice(-2)}</span>${escapeHtml(s.name)}</div>
          <div class="bar-track">
            <div class="bar-fill ${cls}" style="width:${s.pct.toFixed(2)}%"></div>
            <div class="bar-gate" style="left:75%"></div>
            <div class="bar-gate gate-85" style="left:85%"></div>
          </div>
          <div class="bar-val">
            <span>${s.pct.toFixed(1)}%</span>
            <span class="badge badge-${cls}">${s.status}</span>
          </div>
        </div>
      `;
    }).join("");

    const container = $("studentBarChart");
    container.innerHTML = axis + (rows || `<p class="muted-small">No students match this filter.</p>`);

    container.querySelectorAll(".bar-row.clickable").forEach((row) => {
      row.addEventListener("click", () => openStudentReport(Number(row.dataset.idx)));
    });
  }

  function renderSubjectChart() {
    const html = SUBJECTS.map((sub, j) => {
      const totAtt = STUDENTS.reduce((acc, st) => acc + st.attended[j], 0);
      const totMk = STUDENTS.reduce((acc, st) => acc + st.marks[j], 0);
      const avgAtt = calcPct(totAtt, sub.held * STUDENTS.length);
      const avgMk = totMk / STUDENTS.length;
      return `
        <div class="subj-row">
          <div class="subj-name">
            <strong>${sub.code}</strong>
            <span>${escapeHtml(sub.name)} (${sub.held}h)</span>
          </div>
          <div class="subj-bars">
            <div class="mini-track" title="Avg Attendance: ${avgAtt.toFixed(1)}%">
              <div class="mini-fill att" style="width:${avgAtt.toFixed(1)}%"></div>
            </div>
            <div class="mini-track" title="Avg Marks: ${avgMk.toFixed(1)} / 100">
              <div class="mini-fill mk" style="width:${avgMk.toFixed(1)}%"></div>
            </div>
          </div>
          <div class="subj-nums">
            ${avgAtt.toFixed(1)}%
            <span>${avgMk.toFixed(1)} mk</span>
          </div>
        </div>
      `;
    }).join("");
    $("subjectBarChart").innerHTML = html;
  }

  function renderHistogram() {
    const buckets = [
      { label: "< 65%",   count: 0, cls: "risk" },
      { label: "65–74%",  count: 0, cls: "risk" },
      { label: "75–84%",  count: 0, cls: "warn" },
      { label: "85–100%", count: 0, cls: "safe" }
    ];
    SUMMARIES.forEach((s) => {
      if (s.pct + 1e-9 >= 85) buckets[3].count++;
      else if (s.pct + 1e-9 >= 75) buckets[2].count++;
      else if (s.pct + 1e-9 >= 65) buckets[1].count++;
      else buckets[0].count++;
    });
    const maxCount = Math.max(1, ...buckets.map((b) => b.count));

    $("histogramChart").innerHTML = buckets.map((b) => {
      const h = Math.round((b.count / maxCount) * 118);
      return `
        <div class="hist-col">
          <div class="hist-count">${b.count}</div>
          <div class="hist-bar ${b.cls}" style="height:${h}px" title="${b.label}: ${b.count} students (${((b.count / 20) * 100).toFixed(1)}%)"></div>
          <div class="hist-label">${b.label}</div>
        </div>
      `;
    }).join("");
  }

  function initDashboard() {
    renderKpis();
    renderStudentBarChart();
    renderSubjectChart();
    renderHistogram();

    document.querySelectorAll("#dashFilterPills .pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        dashFilter = pill.dataset.filter;
        document.querySelectorAll("#dashFilterPills .pill").forEach((p) => p.classList.toggle("active", p === pill));
        renderStudentBarChart();
      });
    });

    $("dashSortSelect").addEventListener("change", (e) => {
      dashSort = e.target.value;
      renderStudentBarChart();
    });
  }

  // 3. Excel-Like Spreadsheet Views
  function bindExcelCellClick(table) {
    table.querySelectorAll("tbody td:not(.row-num), tfoot td:not(.row-num)").forEach((td) => {
      td.addEventListener("click", () => {
        table.querySelectorAll(".selected-cell").forEach((el) => el.classList.remove("selected-cell"));
        td.classList.add("selected-cell");
        $("formulaCellRef").textContent = td.dataset.ref || "A1";
        $("formulaBarText").textContent = td.dataset.formula || td.textContent.trim();
      });
    });
  }

  function makeExcelHeader(headers) {
    const letters = `<tr class="col-letters"><th class="row-num"></th>${headers.map((_, i) => `<th>${colLetter(i)}</th>`).join("")}</tr>`;
    const names = `<tr class="col-names"><th class="row-num">#</th>${headers.map((h) => `<th class="${h.cls || ""}">${escapeHtml(h.label)}</th>`).join("")}</tr>`;
    return `<thead>${letters}${names}</thead>`;
  }

  function renderExcelSheet() {
    const table = $("excelTable");
    const q = excelSearch.trim().toLowerCase();

    const filteredStudents = SUMMARIES.filter((s) => {
      if (excelFilter !== "ALL" && s.status !== excelFilter) return false;
      if (!q) return true;
      return s.roll.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
    });

    if (currentSheet === "marks") {
      const headers = [
        { label: "Roll", cls: "left" },
        { label: "Student Name", cls: "left" },
        ...SUBJECTS.map((s) => ({ label: s.code })),
        { label: "Total" },
        { label: "Avg" },
        { label: "Grade", cls: "center" }
      ];

      const body = filteredStudents.map((s, rIdx) => {
        const rowNum = rIdx + 1;
        const cells = [
          `<td class="left" data-ref="A${rowNum}" data-formula="${s.roll}">${s.roll}</td>`,
          `<td class="left" data-ref="B${rowNum}" data-formula="${escapeHtml(s.name)}">${escapeHtml(s.name)}</td>`,
          ...s.marks.map((m, j) => `<td data-ref="${colLetter(2 + j)}${rowNum}" data-formula="${m} (${SUBJECTS[j].code} marks / 100)">${m}</td>`),
          `<td data-ref="J${rowNum}" data-formula="=SUM(C${rowNum}:I${rowNum}) -> ${s.totalMarks}"><strong>${s.totalMarks}</strong></td>`,
          `<td data-ref="K${rowNum}" data-formula="=AVERAGE(C${rowNum}:I${rowNum}) -> ${s.avgMarks.toFixed(2)}">${s.avgMarks.toFixed(1)}</td>`,
          `<td class="center" data-ref="L${rowNum}" data-formula="Grade from average ${s.avgMarks.toFixed(1)}">${s.grade}</td>`
        ];
        return `<tr><td class="row-num">${s.idx + 1}</td>${cells.join("")}</tr>`;
      }).join("");

      const colAvgs = SUBJECTS.map((_, j) => (SUMMARIES.reduce((a, s) => a + s.marks[j], 0) / SUMMARIES.length).toFixed(1));
      const colMins = SUBJECTS.map((_, j) => Math.min(...SUMMARIES.map((s) => s.marks[j])));
      const colMaxs = SUBJECTS.map((_, j) => Math.max(...SUMMARIES.map((s) => s.marks[j])));
      const grandAvg = SUMMARIES.reduce((a, s) => a + s.totalMarks, 0) / SUMMARIES.length;
      const grandMin = Math.min(...SUMMARIES.map((s) => s.totalMarks));
      const grandMax = Math.max(...SUMMARIES.map((s) => s.totalMarks));

      const foot = `
        <tfoot>
          <tr>
            <td class="row-num">AVG</td>
            <td class="left">SUMMARY</td><td class="left">AVERAGE (All 20)</td>
            ${colAvgs.map((v, j) => `<td data-ref="${colLetter(2 + j)}21" data-formula="=AVERAGE(${colLetter(2 + j)}1:${colLetter(2 + j)}20)">${v}</td>`).join("")}
            <td>${grandAvg.toFixed(1)}</td><td>${(grandAvg / 7).toFixed(1)}</td><td class="center">${getGrade(grandAvg / 7)}</td>
          </tr>
          <tr>
            <td class="row-num">MIN</td>
            <td class="left">SUMMARY</td><td class="left">MINIMUM (All 20)</td>
            ${colMins.map((v, j) => `<td data-ref="${colLetter(2 + j)}22" data-formula="=MIN(${colLetter(2 + j)}1:${colLetter(2 + j)}20)">${v}</td>`).join("")}
            <td>${grandMin}</td><td>${(grandMin / 7).toFixed(1)}</td><td class="center">${getGrade(grandMin / 7)}</td>
          </tr>
          <tr>
            <td class="row-num">MAX</td>
            <td class="left">SUMMARY</td><td class="left">MAXIMUM (All 20)</td>
            ${colMaxs.map((v, j) => `<td data-ref="${colLetter(2 + j)}23" data-formula="=MAX(${colLetter(2 + j)}1:${colLetter(2 + j)}20)">${v}</td>`).join("")}
            <td>${grandMax}</td><td>${(grandMax / 7).toFixed(1)}</td><td class="center">${getGrade(grandMax / 7)}</td>
          </tr>
        </tfoot>
      `;
      table.innerHTML = makeExcelHeader(headers) + `<tbody>${body}</tbody>` + foot;
    } else if (currentSheet === "attendance") {
      const headers = [
        { label: "Roll", cls: "left" },
        { label: "Student Name", cls: "left" },
        ...SUBJECTS.map((s) => ({ label: `${s.code}%` })),
        { label: "Att / Held", cls: "center" },
        { label: "Overall%" },
        { label: "Status", cls: "center" }
      ];

      const body = filteredStudents.map((s, rIdx) => {
        const rowNum = rIdx + 1;
        const cells = [
          `<td class="left" data-ref="A${rowNum}" data-formula="${s.roll}">${s.roll}</td>`,
          `<td class="left" data-ref="B${rowNum}" data-formula="${escapeHtml(s.name)}">${escapeHtml(s.name)}</td>`,
          ...s.attended.map((a, j) => {
            const p = calcPct(a, SUBJECTS[j].held);
            const cls = statusClass(getStatus(p));
            return `<td class="cell-${cls}" data-ref="${colLetter(2 + j)}${rowNum}" data-formula="=${a}/${SUBJECTS[j].held}*100 -> ${p.toFixed(2)}% (${SUBJECTS[j].code})">${p.toFixed(1)}%</td>`;
          }),
          `<td class="center" data-ref="J${rowNum}" data-formula="${s.totalAtt} attended out of ${s.totalHeld} held">${s.totalAtt}/${s.totalHeld}</td>`,
          `<td class="cell-${statusClass(s.status)}" data-ref="K${rowNum}" data-formula="=${s.totalAtt}/${s.totalHeld}*100 -> ${s.pct.toFixed(2)}%"><strong>${s.pct.toFixed(1)}%</strong></td>`,
          `<td class="center cell-${statusClass(s.status)}" data-ref="L${rowNum}" data-formula="Status threshold: >=85% SAFE, >=75% WARN, <75% RISK">${s.status}</td>`
        ];
        return `<tr><td class="row-num">${s.idx + 1}</td>${cells.join("")}</tr>`;
      }).join("");

      const colAttAvg = SUBJECTS.map((sub, j) => {
        const tot = SUMMARIES.reduce((a, s) => a + s.attended[j], 0);
        return calcPct(tot, sub.held * SUMMARIES.length);
      });
      const grandAtt = SUMMARIES.reduce((a, s) => a + s.totalAtt, 0);
      const ovr = calcPct(grandAtt, TOTAL_HELD * SUMMARIES.length);

      const foot = `
        <tfoot>
          <tr>
            <td class="row-num">HLD</td>
            <td class="left">SUMMARY</td><td class="left">CLASSES HELD</td>
            ${SUBJECTS.map((sub) => `<td>${sub.held}</td>`).join("")}
            <td class="center">${TOTAL_HELD}</td><td>--</td><td class="center">--</td>
          </tr>
          <tr>
            <td class="row-num">AVG</td>
            <td class="left">SUMMARY</td><td class="left">AVERAGE ATT %</td>
            ${colAttAvg.map((v) => `<td>${v.toFixed(1)}%</td>`).join("")}
            <td class="center">${(grandAtt / SUMMARIES.length).toFixed(0)}/${TOTAL_HELD}</td>
            <td>${ovr.toFixed(1)}%</td><td class="center">${getStatus(ovr)}</td>
          </tr>
        </tfoot>
      `;
      table.innerHTML = makeExcelHeader(headers) + `<tbody>${body}</tbody>` + foot;
    } else if (currentSheet === "margins") {
      const headers = [
        { label: "Roll", cls: "left" },
        { label: "Student Name", cls: "left" },
        { label: "Held" },
        { label: "Attended" },
        { label: "Overall%" },
        { label: "75% Action", cls: "left" },
        { label: "85% Action", cls: "left" },
        { label: "Avg Mark" },
        { label: "Status", cls: "center" }
      ];

      const body = filteredStudents.map((s, rIdx) => {
        const rowNum = rIdx + 1;
        const a75 = s.m75.meets ? `Can miss ${s.m75.canMiss}` : `Must attend ${s.m75.needAttend}`;
        const a85 = s.m85.meets ? `Can miss ${s.m85.canMiss}` : `Must attend ${s.m85.needAttend}`;
        const c75 = s.m75.meets ? "cell-safe" : "cell-risk";
        const c85 = s.m85.meets ? "cell-safe" : "cell-risk";
        return `
          <tr>
            <td class="row-num">${s.idx + 1}</td>
            <td class="left" data-ref="A${rowNum}" data-formula="${s.roll}">${s.roll}</td>
            <td class="left" data-ref="B${rowNum}" data-formula="${escapeHtml(s.name)}">${escapeHtml(s.name)}</td>
            <td data-ref="C${rowNum}" data-formula="${s.totalHeld}">${s.totalHeld}</td>
            <td data-ref="D${rowNum}" data-formula="${s.totalAtt}">${s.totalAtt}</td>
            <td class="cell-${statusClass(s.status)}" data-ref="E${rowNum}" data-formula="=${s.totalAtt}/${s.totalHeld}*100 -> ${s.pct.toFixed(2)}%"><strong>${s.pct.toFixed(1)}%</strong></td>
            <td class="left ${c75}" data-ref="F${rowNum}" data-formula="75% Target margin for ${escapeHtml(s.name)}: ${a75}">${a75}</td>
            <td class="left ${c85}" data-ref="G${rowNum}" data-formula="85% Target margin for ${escapeHtml(s.name)}: ${a85}">${a85}</td>
            <td data-ref="H${rowNum}" data-formula="Average of 7 subjects: ${s.avgMarks.toFixed(2)}">${s.avgMarks.toFixed(1)}</td>
            <td class="center cell-${statusClass(s.status)}" data-ref="I${rowNum}" data-formula="${s.status}">${s.status}</td>
          </tr>
        `;
      }).join("");
      table.innerHTML = makeExcelHeader(headers) + `<tbody>${body}</tbody>`;
    } else {
      // Sheet 4: All 140 rows (20 students x 7 subjects)
      const headers = [
        { label: "Roll", cls: "left" },
        { label: "Student Name", cls: "left" },
        { label: "Code", cls: "left" },
        { label: "Subject Name", cls: "left" },
        { label: "Marks" },
        { label: "Held" },
        { label: "Att" },
        { label: "Att%" },
        { label: "75% Action", cls: "left" },
        { label: "85% Action", cls: "left" },
        { label: "Status", cls: "center" }
      ];

      let rowNum = 0;
      const rows = [];
      STUDENTS.forEach((st) => {
        SUBJECTS.forEach((sub, j) => {
          const att = st.attended[j];
          const p = calcPct(att, sub.held);
          const status = getStatus(p);
          if (excelFilter !== "ALL" && status !== excelFilter) return;
          if (q) {
            const hay = `${st.roll} ${st.name} ${sub.code} ${sub.name}`.toLowerCase();
            if (!hay.includes(q)) return;
          }
          rowNum++;
          const m75 = calcMargin(sub.held, att, 75);
          const m85 = calcMargin(sub.held, att, 85);
          const a75 = m75.meets ? `Miss ${m75.canMiss}` : `Need ${m75.needAttend}`;
          const a85 = m85.meets ? `Miss ${m85.canMiss}` : `Need ${m85.needAttend}`;
          rows.push(`
            <tr>
              <td class="row-num">${rowNum}</td>
              <td class="left" data-ref="A${rowNum}">${st.roll}</td>
              <td class="left" data-ref="B${rowNum}">${escapeHtml(st.name)}</td>
              <td class="left" data-ref="C${rowNum}"><strong>${sub.code}</strong></td>
              <td class="left" data-ref="D${rowNum}">${escapeHtml(sub.name)}</td>
              <td data-ref="E${rowNum}">${st.marks[j]}</td>
              <td data-ref="F${rowNum}">${sub.held}</td>
              <td data-ref="G${rowNum}">${att}</td>
              <td class="cell-${statusClass(status)}" data-ref="H${rowNum}" data-formula="=${att}/${sub.held}*100 -> ${p.toFixed(2)}%">${p.toFixed(1)}%</td>
              <td class="left ${m75.meets ? "cell-safe" : "cell-risk"}" data-ref="I${rowNum}">${a75}</td>
              <td class="left ${m85.meets ? "cell-safe" : "cell-risk"}" data-ref="J${rowNum}">${a85}</td>
              <td class="center cell-${statusClass(status)}" data-ref="K${rowNum}">${status}</td>
            </tr>
          `);
        });
      });

      table.innerHTML = makeExcelHeader(headers) + `<tbody>${rows.join("")}</tbody>`;
    }

    bindExcelCellClick(table);
  }

  function initExcel() {
    document.querySelectorAll(".sheet-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSheet = btn.dataset.sheet;
        document.querySelectorAll(".sheet-tab").forEach((b) => b.classList.toggle("active", b === btn));
        renderExcelSheet();
      });
    });

    $("excelSearch").addEventListener("input", (e) => {
      excelSearch = e.target.value;
      renderExcelSheet();
    });

    $("excelFilter").addEventListener("change", (e) => {
      excelFilter = e.target.value;
      renderExcelSheet();
    });

    renderExcelSheet();
  }

  // 4. Student Report Card
  function renderReportCard() {
    const s = SUMMARIES[selectedReportIdx];
    const cls = statusClass(s.status);
    const a75 = s.m75.meets ? `Can miss ${s.m75.canMiss}` : `Must attend ${s.m75.needAttend}`;
    const a85 = s.m85.meets ? `Can miss ${s.m85.canMiss}` : `Must attend ${s.m85.needAttend}`;

    $("reportCardHeader").innerHTML = `
      <div class="report-stat"><div class="label">Student</div><div class="value">${escapeHtml(s.name)}</div><div class="muted-small">${s.roll}</div></div>
      <div class="report-stat"><div class="label">Overall Attendance</div><div class="value">${s.pct.toFixed(2)}%</div><div class="muted-small">${s.totalAtt} / ${s.totalHeld} classes</div></div>
      <div class="report-stat"><div class="label">Marks &amp; Grade</div><div class="value">${s.avgMarks.toFixed(1)} (${s.grade})</div><div class="muted-small">${s.totalMarks} / 700 total</div></div>
      <div class="report-stat"><div class="label">75% Target</div><div class="value" style="font-size:1.02rem">${a75}</div><div class="muted-small">Status: <span class="badge badge-${cls}">${s.status}</span></div></div>
      <div class="report-stat"><div class="label">85% Target</div><div class="value" style="font-size:1.02rem">${a85}</div><div class="muted-small">${s.m85.meets ? "Above gate" : "Below gate"}</div></div>
    `;

    const headers = [
      { label: "Code", cls: "left" },
      { label: "Subject Name", cls: "left" },
      { label: "Marks" },
      { label: "Held" },
      { label: "Attended" },
      { label: "Att%" },
      { label: "75% Action", cls: "left" },
      { label: "85% Action", cls: "left" },
      { label: "Status", cls: "center" }
    ];

    const body = SUBJECTS.map((sub, j) => {
      const att = s.attended[j];
      const p = calcPct(att, sub.held);
      const st = getStatus(p);
      const m75 = calcMargin(sub.held, att, 75);
      const m85 = calcMargin(sub.held, att, 85);
      return `
        <tr>
          <td class="row-num">${j + 1}</td>
          <td class="left"><strong>${sub.code}</strong></td>
          <td class="left">${escapeHtml(sub.name)}</td>
          <td>${s.marks[j]}</td>
          <td>${sub.held}</td>
          <td>${att}</td>
          <td class="cell-${statusClass(st)}">${p.toFixed(1)}%</td>
          <td class="left ${m75.meets ? "cell-safe" : "cell-risk"}">${m75.meets ? `Miss ${m75.canMiss}` : `Need ${m75.needAttend}`}</td>
          <td class="left ${m85.meets ? "cell-safe" : "cell-risk"}">${m85.meets ? `Miss ${m85.canMiss}` : `Need ${m85.needAttend}`}</td>
          <td class="center cell-${statusClass(st)}">${st}</td>
        </tr>
      `;
    }).join("");

    const foot = `
      <tfoot>
        <tr>
          <td class="row-num">OVR</td>
          <td class="left">ALL</td>
          <td class="left">TOTAL / OVERALL</td>
          <td>${s.totalMarks}</td>
          <td>${s.totalHeld}</td>
          <td>${s.totalAtt}</td>
          <td>${s.pct.toFixed(1)}%</td>
          <td class="left">${s.m75.meets ? `Miss ${s.m75.canMiss}` : `Need ${s.m75.needAttend}`}</td>
          <td class="left">${s.m85.meets ? `Miss ${s.m85.canMiss}` : `Need ${s.m85.needAttend}`}</td>
          <td class="center">${s.status}</td>
        </tr>
      </tfoot>
    `;

    $("reportTable").innerHTML = makeExcelHeader(headers) + `<tbody>${body}</tbody>` + foot;

    const axis = `
      <div class="bar-axis-row">
        <div class="muted-small" style="font-weight:700">Subject</div>
        <div class="bar-axis">
          <span style="left:0%">0%</span>
          <span style="left:25%">25%</span>
          <span style="left:50%">50%</span>
          <span style="left:75%;font-weight:700">75%</span>
          <span style="left:85%;font-weight:700">85%</span>
          <span style="left:100%">100%</span>
        </div>
        <div class="muted-small" style="text-align:right;font-weight:700">Pct / Marks</div>
      </div>
    `;

    $("reportBars").innerHTML = axis + SUBJECTS.map((sub, j) => {
      const att = s.attended[j];
      const p = calcPct(att, sub.held);
      const st = getStatus(p);
      return `
        <div class="bar-row">
          <div class="bar-label"><strong>${sub.code}</strong> <span class="roll-tag">${att}/${sub.held}</span></div>
          <div class="bar-track">
            <div class="bar-fill ${statusClass(st)}" style="width:${p.toFixed(2)}%"></div>
            <div class="bar-gate" style="left:75%"></div>
            <div class="bar-gate gate-85" style="left:85%"></div>
          </div>
          <div class="bar-val">
            <span>${p.toFixed(1)}%</span>
            <span class="badge badge-neutral">${s.marks[j]} mk</span>
          </div>
        </div>
      `;
    }).join("");
  }

  function initReportCard() {
    const sel = $("reportStudentSelect");
    sel.innerHTML = STUDENTS.map((s, i) => `<option value="${i}">${s.roll} - ${escapeHtml(s.name)}</option>`).join("");
    sel.addEventListener("change", () => {
      selectedReportIdx = Number(sel.value);
      renderReportCard();
    });
    $("printReportBtn").addEventListener("click", () => window.print());
    renderReportCard();
  }

  // CSV Exports (matching ../attendance_dashboard.c exactly)
  function downloadCsv(filename, content) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportSummaryCsv() {
    const header = ["Roll", "Student Name"];
    SUBJECTS.forEach((s) => header.push(`${s.code}_Marks`, `${s.code}_Held`, `${s.code}_Attended`, `${s.code}_Att%`));
    header.push("Total_Marks", "Avg_Marks", "Grade", "Total_Held", "Total_Attended", "Overall_Att%",
      "Status", "75%_Action", "75%_Classes", "85%_Action", "85%_Classes");

    const lines = [header.join(",")];
    SUMMARIES.forEach((s) => {
      const row = [s.roll, s.name];
      SUBJECTS.forEach((sub, j) => {
        row.push(s.marks[j], sub.held, s.attended[j], calcPct(s.attended[j], sub.held).toFixed(2));
      });
      row.push(
        s.totalMarks, s.avgMarks.toFixed(2), s.grade,
        s.totalHeld, s.totalAtt, s.pct.toFixed(2), s.status,
        s.m75.meets ? "Can Miss" : "Must Attend", s.m75.meets ? s.m75.canMiss : s.m75.needAttend,
        s.m85.meets ? "Can Miss" : "Must Attend", s.m85.meets ? s.m85.canMiss : s.m85.needAttend
      );
      lines.push(row.join(","));
    });
    downloadCsv("attendance_summary.csv", lines.join("\r\n") + "\r\n");
  }

  function exportDetailedCsv() {
    const lines = ["Roll,Student Name,Subject Code,Subject Name,Marks,Held,Attended,Attendance %,Status,75%_Action,75%_Classes,85%_Action,85%_Classes"];
    STUDENTS.forEach((st) => {
      SUBJECTS.forEach((sub, j) => {
        const att = st.attended[j];
        const p = calcPct(att, sub.held);
        const m75 = calcMargin(sub.held, att, 75);
        const m85 = calcMargin(sub.held, att, 85);
        lines.push([
          st.roll, st.name, sub.code, sub.name,
          st.marks[j], sub.held, att, p.toFixed(2), getStatus(p),
          m75.meets ? "Can Miss" : "Must Attend", m75.meets ? m75.canMiss : m75.needAttend,
          m85.meets ? "Can Miss" : "Must Attend", m85.meets ? m85.canMiss : m85.needAttend
        ].join(","));
      });
    });
    downloadCsv("attendance_detailed.csv", lines.join("\r\n") + "\r\n");
  }

  // Boot
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  $("exportSummaryBtn").addEventListener("click", exportSummaryCsv);
  $("exportDetailedBtn").addEventListener("click", exportDetailedCsv);

  initTheme();
  initCalculator();
  initDashboard();
  initExcel();
  initReportCard();
})();
