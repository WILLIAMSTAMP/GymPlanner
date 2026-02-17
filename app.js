// Main app logic — routing, UI rendering

document.addEventListener("DOMContentLoaded", () => {
  // Register service worker
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js");
  }

  // Navigation
  const pages = document.querySelectorAll(".page");
  const navBtns = document.querySelectorAll(".nav-btn");

  function navigate(pageId) {
    pages.forEach(p => p.classList.remove("active"));
    navBtns.forEach(b => b.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
    document.querySelector(`[data-page="${pageId}"]`).classList.add("active");
    // Render page content
    if (pageId === "page-workout") renderWorkout();
    else if (pageId === "page-history") renderHistory();
    else if (pageId === "page-charts") renderChartsPage();
    else if (pageId === "page-share") renderSharePage();
    else if (pageId === "page-settings") renderSettings();
  }

  navBtns.forEach(btn => {
    btn.addEventListener("click", () => navigate(btn.dataset.page));
  });

  // Toast helper
  window.showToast = function(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2000);
  };

  // ======== WORKOUT PAGE ========
  function renderWorkout() {
    const container = document.getElementById("workout-content");
    const data = loadData();
    const dayIndex = data.cycleDay;
    const program = PPL_PROGRAM[dayIndex];

    container.innerHTML = `
      <div class="page-header">Today's Workout</div>
      <div class="page-sub">${program.session} — ${program.muscles}</div>
      <div id="exercise-list"></div>
      <button class="btn btn-success" id="btn-complete">Complete Workout</button>
      <span class="skip-link" id="btn-skip">Skip to next day</span>
    `;

    const list = document.getElementById("exercise-list");
    program.exercises.forEach((ex, exIdx) => {
      const lastWeight = getLastWeight(ex.name);
      const card = document.createElement("div");
      card.className = "exercise-card";
      let setsHTML = "";
      for (let s = 0; s < ex.sets; s++) {
        setsHTML += `
          <div class="set-row">
            <span class="set-label">S${s + 1}</span>
            <input type="number" class="set-input" data-ex="${exIdx}" data-set="${s}" data-field="weight"
              placeholder="lbs" inputmode="decimal" value="${lastWeight || ""}">
            <span class="set-unit">lbs</span>
            <input type="number" class="set-input" data-ex="${exIdx}" data-set="${s}" data-field="reps"
              placeholder="reps" inputmode="numeric">
            <span class="set-unit">reps</span>
          </div>`;
      }
      card.innerHTML = `
        <div class="exercise-name">${ex.name}</div>
        <div class="exercise-meta">${ex.sets} x ${ex.reps} — ${ex.notes}</div>
        <div class="sets-grid">${setsHTML}</div>
      `;
      list.appendChild(card);
    });

    document.getElementById("btn-complete").addEventListener("click", () => {
      const exercises = program.exercises.map((ex, exIdx) => {
        const sets = [];
        for (let s = 0; s < ex.sets; s++) {
          const w = document.querySelector(`[data-ex="${exIdx}"][data-set="${s}"][data-field="weight"]`);
          const r = document.querySelector(`[data-ex="${exIdx}"][data-set="${s}"][data-field="reps"]`);
          sets.push({
            weight: parseFloat(w.value) || 0,
            reps: parseInt(r.value) || 0
          });
        }
        return { name: ex.name, sets };
      });

      // Check if at least one set has data
      const hasData = exercises.some(ex => ex.sets.some(s => s.weight > 0 || s.reps > 0));
      if (!hasData) {
        showToast("Log at least one set!");
        return;
      }

      saveWorkout(program.session, exercises);
      showToast("Workout saved!");
      renderWorkout();
    });

    document.getElementById("btn-skip").addEventListener("click", () => {
      const data = loadData();
      data.cycleDay = (data.cycleDay + 1) % 6;
      saveData(data);
      renderWorkout();
    });
  }

  // ======== HISTORY PAGE ========
  function renderHistory() {
    const container = document.getElementById("history-content");
    const workouts = getWorkouts().slice().reverse();

    if (workouts.length === 0) {
      container.innerHTML = `
        <div class="page-header">History</div>
        <div class="empty-state">No workouts logged yet.<br>Complete your first workout to see it here.</div>`;
      return;
    }

    let html = `<div class="page-header">History</div>`;
    workouts.forEach(w => {
      const details = w.exercises.map(ex => {
        const setsStr = ex.sets.map(s => `${s.weight}lbs x ${s.reps}`).join(", ");
        return `<div class="history-exercise">
          <div class="history-ex-name">${ex.name}</div>
          <div class="history-sets">${setsStr}</div>
        </div>`;
      }).join("");

      html += `
        <div class="history-item" data-id="${w.id}">
          <div class="history-header">
            <div>
              <div class="history-date">${w.date}</div>
              <div class="history-session">${w.session}</div>
            </div>
            <button class="history-delete" data-delete="${w.id}">Delete</button>
          </div>
          <div class="history-details">${details}</div>
        </div>`;
    });
    container.innerHTML = html;

    // Toggle details
    container.querySelectorAll(".history-header").forEach(header => {
      header.addEventListener("click", (e) => {
        if (e.target.classList.contains("history-delete")) return;
        const details = header.nextElementSibling;
        details.classList.toggle("open");
      });
    });

    // Delete
    container.querySelectorAll("[data-delete]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm("Delete this workout?")) {
          deleteWorkout(btn.dataset.delete);
          renderHistory();
        }
      });
    });
  }

  // ======== CHARTS PAGE ========
  function renderChartsPage() {
    const container = document.getElementById("charts-content");
    const exercises = getAllExerciseNames();
    const buddies = getBuddyNames();

    let buddyOptions = `<option value="">Just me</option>`;
    buddies.forEach(b => { buddyOptions += `<option value="${b}">${b}</option>`; });

    container.innerHTML = `
      <div class="page-header">Progress</div>
      <div class="chart-controls">
        <select id="chart-exercise">
          ${exercises.map(e => `<option value="${e}">${e}</option>`).join("")}
        </select>
        <select id="chart-buddy">${buddyOptions}</select>
      </div>
      <div class="chart-toggle">
        <button class="active" data-chart="weight">Max Weight</button>
        <button data-chart="volume">Volume</button>
      </div>
      <div class="chart-container">
        <canvas id="progress-canvas"></canvas>
      </div>
    `;

    const canvas = document.getElementById("progress-canvas");
    const exSelect = document.getElementById("chart-exercise");
    const buddySelect = document.getElementById("chart-buddy");
    const toggleBtns = container.querySelectorAll(".chart-toggle button");
    let chartType = "weight";

    function updateChart() {
      const exName = exSelect.value;
      const buddy = buddySelect.value || null;
      if (chartType === "weight") {
        renderProgressChart(canvas, exName, buddy);
      } else {
        renderVolumeChart(canvas, exName);
      }
    }

    exSelect.addEventListener("change", updateChart);
    buddySelect.addEventListener("change", updateChart);
    toggleBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        toggleBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        chartType = btn.dataset.chart;
        updateChart();
      });
    });

    updateChart();
  }

  // ======== SHARE PAGE ========
  function renderSharePage() {
    const container = document.getElementById("share-content");
    const buddies = getBuddyNames();
    const buddyChips = buddies.map(b =>
      `<span class="buddy-chip">${b}<button class="buddy-remove" data-buddy="${b}">&times;</button></span>`
    ).join("") || '<span style="color:var(--text-muted);font-size:0.85rem;">No buddies imported yet</span>';

    container.innerHTML = `
      <div class="page-header">Share</div>

      <div class="card">
        <div class="card-title">Export Your Data</div>
        <div class="card-sub">Copy and send to a buddy</div>
        <div class="btn-row">
          <button class="btn btn-sm" id="btn-export">Copy to Clipboard</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Import Buddy Data</div>
        <div class="card-sub">Paste a buddy's exported JSON below</div>
        <textarea id="import-text" placeholder='Paste JSON here...'></textarea>
        <div class="btn-row">
          <button class="btn btn-sm btn-outline" id="btn-import">Import</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Buddies</div>
        <div id="buddy-list">${buddyChips}</div>
      </div>
    `;

    document.getElementById("btn-export").addEventListener("click", async () => {
      const json = exportData();
      const ok = await copyToClipboard(json);
      showToast(ok ? "Copied to clipboard!" : "Copy failed — try manually");
    });

    document.getElementById("btn-import").addEventListener("click", () => {
      const text = document.getElementById("import-text").value.trim();
      if (!text) { showToast("Paste some data first"); return; }
      try {
        const name = importBuddyData(text);
        showToast(`Imported ${name}'s data!`);
        renderSharePage();
      } catch (e) {
        showToast(e.message);
      }
    });

    container.querySelectorAll(".buddy-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        removeBuddy(btn.dataset.buddy);
        showToast("Buddy removed");
        renderSharePage();
      });
    });
  }

  // ======== SETTINGS PAGE ========
  function renderSettings() {
    const container = document.getElementById("settings-content");
    const data = loadData();

    container.innerHTML = `
      <div class="page-header">Settings</div>
      <div class="card">
        <div class="setting-row">
          <span class="setting-label">Your Name</span>
          <input type="text" id="setting-name" value="${data.user.name}" placeholder="Enter name">
        </div>
        <div class="setting-row">
          <span class="setting-label">Cycle Day</span>
          <select id="setting-cycle">
            ${SESSION_NAMES.map((s, i) => `<option value="${i}" ${i === data.cycleDay ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>
        <div class="setting-row">
          <span class="setting-label">Workouts Logged</span>
          <span class="setting-value">${data.workouts.length}</span>
        </div>
      </div>
      <button class="btn btn-danger" id="btn-clear" style="margin-top:var(--gap)">Clear All Data</button>
    `;

    document.getElementById("setting-name").addEventListener("change", (e) => {
      const d = loadData();
      d.user.name = e.target.value.trim();
      saveData(d);
      showToast("Name saved");
    });

    document.getElementById("setting-cycle").addEventListener("change", (e) => {
      const d = loadData();
      d.cycleDay = parseInt(e.target.value);
      saveData(d);
      showToast("Cycle day updated");
    });

    document.getElementById("btn-clear").addEventListener("click", () => {
      if (confirm("Delete ALL workout data? This cannot be undone.")) {
        localStorage.removeItem(STORAGE_KEY);
        showToast("All data cleared");
        renderSettings();
      }
    });
  }

  // Start on workout page
  navigate("page-workout");
});
