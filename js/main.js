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
  calYear: 2026,
  calMonth: 11,
  time: "",
  payment: "qris",
  paymentChannel: "QRIS",
  paymentModalOpen: false,
  pendingPaymentRef: "",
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

function formatDisplayDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/^0/, "");
}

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

function scrollToTop() {
  window.scrollTo(0, 0);
  const v = document.getElementById("view");
  if (v) v.scrollTop = 0;
}

function setRole(r) {
  if (!["customer", "chapster", "owner"].includes(r)) return;
  state.role = r;
  state.chapDetailId = null;
  state.paymentModalOpen = false;
  closeDrawer();
  render();
  scrollToTop();
  toast(`Switched to ${r[0].toUpperCase() + r.slice(1)} mode`);
}

function goCust(screen) {
  state.role = "customer";
  state.custScreen = screen;
  state.paymentModalOpen = false;
  closeDrawer();
  render();
  scrollToTop();
}

function openBookingFlow(serviceName, date, time) {
  if (serviceName) {
    const found = SERVICES.find(s => s.name === serviceName);
    if (found) state.service = found;
  }
  if (date) {
    const parsed = new Date(`${date}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      const clampedYear = Math.min(2030, Math.max(2020, parsed.getFullYear()));
      const clampedIso = `${clampedYear}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
      state.isoDate = clampedIso;
      state.calYear = clampedYear;
      state.calMonth = parsed.getMonth();
      state.date = formatDisplayDate(clampedIso);
    }
  }
  if (time) {
    state.time = isSlotBusy(state.chapster, state.date, time) ? "" : time;
  } else if (state.time && isSlotBusy(state.chapster, state.date, state.time)) {
    state.time = "";
  }
  state.role = "customer";
  state.custScreen = "booking";
  state.step = "service";
  state.paymentModalOpen = false;
  closeDrawer();
  render();
  scrollToTop();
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
  if (e.key === "Escape") {
    if (state.paymentModalOpen) {
      state.paymentModalOpen = false;
      render();
      return;
    }
    if (state.menuOpen) {
      toggleMenu();
      return;
    }
  }
  if (e.altKey && ["1", "2", "3"].includes(e.key)) {
    e.preventDefault();
    setRole({ 1: "customer", 2: "chapster", 3: "owner" }[e.key]);
  }
});

render();
