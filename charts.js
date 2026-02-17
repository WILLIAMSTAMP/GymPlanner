// Chart.js integration for progress visuals

let currentChart = null;

function destroyChart() {
  if (currentChart) {
    currentChart.destroy();
    currentChart = null;
  }
}

function renderProgressChart(canvas, exerciseName, buddyName) {
  destroyChart();
  const history = getExerciseHistory(exerciseName);

  const datasets = [{
    label: loadData().user.name || "You",
    data: history.map(h => ({ x: h.date, y: h.maxWeight })),
    borderColor: "#4f46e5",
    backgroundColor: "rgba(79,70,229,0.1)",
    tension: 0.3,
    fill: true
  }];

  if (buddyName) {
    const buddyHistory = getBuddyExerciseHistory(buddyName, exerciseName);
    datasets.push({
      label: buddyName,
      data: buddyHistory.map(h => ({ x: h.date, y: h.maxWeight })),
      borderColor: "#f59e0b",
      backgroundColor: "rgba(245,158,11,0.1)",
      tension: 0.3,
      fill: true
    });
  }

  const hasData = datasets.some(ds => ds.data.length > 0);
  if (!hasData) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "14px system-ui";
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText("No data yet for this exercise", canvas.width / 2, canvas.height / 2);
    return;
  }

  currentChart = new Chart(canvas, {
    type: "line",
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "category",
          title: { display: true, text: "Date" }
        },
        y: {
          beginAtZero: false,
          title: { display: true, text: "Weight (lbs)" }
        }
      },
      plugins: {
        legend: { display: datasets.length > 1 },
        tooltip: { mode: "index", intersect: false }
      }
    }
  });
}

function renderVolumeChart(canvas, exerciseName) {
  destroyChart();
  const history = getExerciseHistory(exerciseName);

  if (history.length === 0) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "14px system-ui";
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText("No data yet for this exercise", canvas.width / 2, canvas.height / 2);
    return;
  }

  currentChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: history.map(h => h.date),
      datasets: [{
        label: "Total Volume (reps x weight)",
        data: history.map(h => h.totalVolume),
        backgroundColor: "rgba(79,70,229,0.6)",
        borderColor: "#4f46e5",
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Volume" } }
      },
      plugins: { legend: { display: false } }
    }
  });
}
