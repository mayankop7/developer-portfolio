const LINES = ["hii there", "mayank", "enjoying ai", "building ai"];
const line = document.getElementById("line");
let index = 0;
setInterval(() => {
  index = (index + 1) % LINES.length;
  line.textContent = LINES[index];
}, 2200);

function tick() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  document.getElementById("date").textContent = now.toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
tick();
setInterval(tick, 1000);

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
const dots = [];
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function seed() {
  dots.length = 0;
  const count = Math.max(28, Math.min(90, Math.round(canvas.clientWidth / 14)));
  for (let i = 0; i < count; i++) {
    dots.push({
      x: Math.random() * canvas.clientWidth,
      y: Math.random() * canvas.clientHeight,
      r: Math.random() * 2.1 + 0.5,
      speed: Math.random() * 0.38 + 0.08,
      alpha: Math.random() * 0.5 + 0.18,
      phase: Math.random() * Math.PI * 2,
      diamond: Math.random() > 0.84,
    });
  }
}
function draw(time) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  for (const d of dots) {
    d.y -= d.speed;
    d.x += Math.sin(time / 800 + d.phase) * 0.18;
    if (d.y < -10) {
      d.y = h + 8;
      d.x = Math.random() * w;
    }
    ctx.fillStyle = `rgba(233, 213, 255, ${d.alpha})`;
    ctx.shadowColor = "rgba(192, 70, 255, 0.9)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    if (d.diamond) {
      ctx.moveTo(d.x, d.y - d.r * 2.4);
      ctx.lineTo(d.x + d.r * 1.35, d.y);
      ctx.lineTo(d.x, d.y + d.r * 2.4);
      ctx.lineTo(d.x - d.r * 1.35, d.y);
      ctx.closePath();
    } else {
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  requestAnimationFrame(draw);
}
new ResizeObserver(() => {
  resize();
  seed();
}).observe(canvas);
resize();
seed();
requestAnimationFrame(draw);

function weeksOf(days) {
  const first = new Date(days[0].date + "T00:00:00");
  const cells = Array.from({ length: first.getDay() }, () => null).concat(days);
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function monthLabel(week, prev) {
  const day = week.find((d) => d && new Date(d.date + "T00:00:00").getDate() <= 7);
  if (!day) return "";
  const month = new Date(day.date + "T00:00:00").getMonth();
  const prevDay = prev && prev.find(Boolean);
  if (prevDay && new Date(prevDay.date + "T00:00:00").getMonth() === month) return "";
  return new Date(day.date + "T00:00:00").toLocaleString("en", { month: "short" });
}

function paint(days, total) {
  const weeks = weeksOf(days);
  const months = document.createElement("div");
  months.className = "months";
  const heat = document.createElement("div");
  heat.className = "heat";
  weeks.forEach((week, i) => {
    const label = document.createElement("span");
    label.textContent = monthLabel(week, i ? weeks[i - 1] : null);
    months.appendChild(label);
    const col = document.createElement("div");
    col.className = "week";
    week.forEach((day, di) => {
      const cell = document.createElement("span");
      const level = day ? Math.max(0, Math.min(4, day.level)) : -1;
      cell.className = level >= 0 ? "cell lv" + level : "cell";
      if (day) cell.title = day.date + ": " + day.count + " commits";
      else cell.dataset.pad = String(di);
      col.appendChild(cell);
    });
    heat.appendChild(col);
  });
  const root = document.getElementById("heat");
  root.replaceChildren(months, heat);
  root.setAttribute("aria-label", total + " commits in the last year");
  document.getElementById("heat-count").textContent = total + " commits in the last year";
}

fetch("https://github-contributions-api.jogruber.de/v4/mayankop7?y=last")
  .then((res) => res.json())
  .then((data) => {
    const days = Array.isArray(data.contributions) ? data.contributions : [];
    const total = data.total && typeof data.total.lastYear === "number"
      ? data.total.lastYear
      : days.reduce((sum, day) => sum + (day.count || 0), 0);
    if (!days.length) throw new Error("empty");
    paint(days, total);
  })
  .catch(() => {
    document.getElementById("heat-count").textContent = "commits could not load";
  });
