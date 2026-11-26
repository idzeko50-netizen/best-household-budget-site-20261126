// charts.js — every chart on the site, drawn with the vendored Chart.js.
//
// Chart.js is loaded lazily with a dynamic import, so the first load of the
// site is only the site's own files; the chart library arrives afterwards
// from app/vendor/chart.min.js and never touches the network. If the library
// cannot load, the chart area says so instead of failing silently.

let chartLib = null;
let chartFailed = false;

const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function loadChart() {
  if (chartLib) return chartLib;
  if (chartFailed) return null;
  try {
    await import('./vendor/chart.min.js');
    chartLib = window.Chart;
    if (!chartLib) throw new Error('Chart did not attach to window');
    chartLib.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    chartLib.defaults.font.size = 12;
    chartLib.defaults.color = '#57615a';
    chartLib.defaults.animation.duration = REDUCED_MOTION ? 0 : 600;
    chartLib.defaults.animation.easing = 'easeOutQuart';
    return chartLib;
  } catch (err) {
    chartFailed = true;
    return null;
  }
}

function moneyTick(value) {
  return '$' + Number(value).toLocaleString('en-US');
}

// A doughnut of spending by category. `items` is [{ label, value, color }].
export async function drawDoughnut(canvas, items) {
  const Chart = await loadChart();
  if (!Chart) return markFailed(canvas);
  if (canvas._chart) canvas._chart.destroy();
  canvas._chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: items.map((item) => item.label),
      datasets: [{
        data: items.map((item) => item.value),
        backgroundColor: items.map((item) => item.color),
        borderColor: '#fdfdf8',
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '58%',
      plugins: {
        legend: {
          position: window.innerWidth < 700 ? 'bottom' : 'right',
          labels: { boxWidth: 12, padding: 10 },
        },
        tooltip: {
          callbacks: {
            label(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const share = ((context.parsed / total) * 100).toFixed(1);
              return ' ' + context.label + ': ' + moneyTick(context.parsed) + ' (' + share + '%)';
            },
          },
        },
      },
    },
  });
}

// Horizontal bars: planned vs actual per category.
export async function drawPlanBars(canvas, labels, planned, actual) {
  const Chart = await loadChart();
  if (!Chart) return markFailed(canvas);
  if (canvas._chart) canvas._chart.destroy();
  canvas._chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Planned', data: planned, backgroundColor: '#9aa591', borderRadius: 3 },
        { label: 'Actual', data: actual, backgroundColor: '#1d4d38', borderRadius: 3 },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { callback: moneyTick }, grid: { color: '#e3e6de' } },
        y: { grid: { display: false } },
      },
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: (c) => ' ' + c.dataset.label + ': ' + moneyTick(c.parsed.x) } },
      },
    },
  });
}

// Lines over the year: income, spending, savings per month.
export async function drawTrend(canvas, labels, income, spending, saved) {
  const Chart = await loadChart();
  if (!Chart) return markFailed(canvas);
  if (canvas._chart) canvas._chart.destroy();
  canvas._chart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Take-home pay', data: income, borderColor: '#1d4d38', backgroundColor: '#1d4d38', tension: 0.25, pointRadius: 3 },
        { label: 'Spent', data: spending, borderColor: '#b4552d', backgroundColor: '#b4552d', tension: 0.25, pointRadius: 3 },
        { label: 'Saved', data: saved, borderColor: '#2f7a4e', backgroundColor: '#2f7a4e', tension: 0.25, pointRadius: 3 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { ticks: { callback: moneyTick }, grid: { color: '#e3e6de' } },
        x: { grid: { display: false } },
      },
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: (c) => ' ' + c.dataset.label + ': ' + moneyTick(c.parsed.y) } },
      },
    },
  });
}

function markFailed(canvas) {
  const holder = canvas.parentElement;
  if (holder && !holder.querySelector('.chart-fallback')) {
    const note = document.createElement('p');
    note.className = 'chart-fallback small';
    note.textContent = 'The chart could not be drawn — the figures in the table below are the same data.';
    holder.appendChild(note);
  }
  return null;
}
