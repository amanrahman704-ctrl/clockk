const $ = (sel) => document.querySelector(sel);

const els = {
  date: $("#date"),
  time: $("#time"),
  ampm: $("#ampm"),
  tz: $("#tz"),
  toggle: $("#toggle-format"),
};

const STORAGE_KEY = "clock:use24h";

function getInitialUse24h() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "true") return true;
  if (saved === "false") return false;
  return false;
}

let use24h = getInitialUse24h();

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatDate(d) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

function formatTz(d) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local time";
  const offsetMin = -d.getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMin);
  const hh = pad2(Math.floor(abs / 60));
  const mm = pad2(abs % 60);
  return `${zone} (UTC${sign}${hh}:${mm})`;
}

function render(d = new Date()) {
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const seconds = d.getSeconds();

  els.date.textContent = formatDate(d);
  els.tz.textContent = formatTz(d);

  if (use24h) {
    els.time.textContent = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    els.ampm.textContent = "";
  } else {
    const h12 = ((hours + 11) % 12) + 1;
    els.time.textContent = `${pad2(h12)}:${pad2(minutes)}:${pad2(seconds)}`;
    els.ampm.textContent = hours >= 12 ? "PM" : "AM";
  }

  els.toggle.textContent = use24h ? "12h" : "24h";
  els.toggle.setAttribute("aria-pressed", String(use24h));
}

function scheduleTick() {
  const now = new Date();
  render(now);

  const delay = 1000 - now.getMilliseconds();
  window.setTimeout(() => {
    scheduleTick();
  }, delay);
}

els.toggle.addEventListener("click", () => {
  use24h = !use24h;
  localStorage.setItem(STORAGE_KEY, String(use24h));
  render(new Date());
});

scheduleTick();

