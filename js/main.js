const state = {
  role: "customer",
  custScreen: "home",
  cat: "All",
  tab: "Upcoming",
  step: "service",
  service: SERVICES[0],
  chapster: "Alex",
  date: "11 Dec 2026",
  isoDate: "2026-12-11",
  time: "",
  payment: "qris",
  lastId: "",
  chapDetailId: null,
  ownerScreen: "dashboard",
  ownerFilter: "All",
  bookings: [...INITIAL_BOOKINGS],
  calendarOpen: false,
  menuOpen: false
};

const rp = n => "Rp" + Number(n || 0).toLocaleString("id-ID");
const tagClass = s => ({ Completed: "done", "In Progress": "prog", Cancelled: "cancel" }[s] || "");

function isSlotBusy(chapster, dateStr, time) {
  const staticBusy = (BUSY[`${chapster}|${dateStr}`] || []).includes(time);
  const booked = state.bookings.some(
    b => b.status !== "Cancelled" && b.chapster === chapster && b.date === dateStr && b.time === time
  );
  return staticBusy || booked;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function closeDrawer() {
  state.menuOpen = false;
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer-backdrop").classList.remove("open");
  document.getElementById("menu-trigger").setAttribute("aria-expanded", "false");
}

function setRole(r) {
  if (!["customer", "chapster", "owner"].includes(r)) return;
  state.role = r;
  state.chapDetailId = null;
  closeDrawer();
  render();
  document.getElementById("view").scrollTop = 0;
  toast(`Switched to ${r[0].toUpperCase() + r.slice(1)} mode`);
}

function goCust(screen) {
  state.role = "customer";
  state.custScreen = screen;
  closeDrawer();
  render();
  document.getElementById("view").scrollTop = 0;
}

function openBookingFlow(serviceName, date, time) {
  if (serviceName) {
    const found = SERVICES.find(s => s.name === serviceName);
    if (found) state.service = found;
  }
  if (date) {
    state.isoDate = date;
    const d = new Date(`${date}T12:00:00`);
    state.date = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/^0/, "");
  }
  if (time) {
    state.time = isSlotBusy(state.chapster, state.date, time) ? "" : time;
  } else if (state.time && isSlotBusy(state.chapster, state.date, state.time)) {
    state.time = "";
  }
  state.role = "customer";
  state.custScreen = "booking";
  state.step = "service";
  closeDrawer();
  render();
  document.getElementById("view").scrollTop = 0;
}

function toggleMenu() {
  state.menuOpen = !state.menuOpen;
  document.getElementById("drawer").classList.toggle("open", state.menuOpen);
  document.getElementById("drawer-backdrop").classList.toggle("open", state.menuOpen);
  document.getElementById("menu-trigger").setAttribute("aria-expanded", String(state.menuOpen));
}

function render() {
  const nav = document.getElementById("cust-nav");
  const phone = document.querySelector(".phone");
  const book = state.role === "customer" && state.custScreen === "booking";

  nav.style.display = state.role === "customer" && !book ? "grid" : "none";
  phone.classList.toggle("booking-mode", book);
  phone.dataset.role = state.role;

  document.querySelectorAll(".role-pill").forEach(b => b.classList.toggle("active", b.dataset.r === state.role));
  document.querySelectorAll("#cust-nav button").forEach(b => b.classList.toggle("on", state.role === "customer" && b.dataset.t === state.custScreen));
  document.querySelectorAll(".desktop-nav [data-page]").forEach(b => b.classList.toggle("active", state.role === "customer" && b.dataset.page === state.custScreen));

  if (state.role === "customer") {
    if (book) renderBookingFlow();
    else renderCustomer();
  } else if (state.role === "chapster") {
    renderChapster();
  } else {
    renderOwner();
  }
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && state.menuOpen) {
    toggleMenu();
    return;
  }
  if (e.altKey && ["1", "2", "3"].includes(e.key)) {
    e.preventDefault();
    setRole({ 1: "customer", 2: "chapster", 3: "owner" }[e.key]);
  }
});

render();
