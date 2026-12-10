function renderBookingFlow() {
  const v = document.getElementById("view");
  const steps = ["service", "datetime", "details", "confirmed"];
  const idx = steps.indexOf(state.step);
  const stepNo = idx + 1;
  const service = state.service;
  const top = `<div class="flow-progress">${steps.map((_, i) => `<i class="${i < stepNo ? "filled" : ""}"></i>`).join("")}</div>
    <div class="row flow-top"><button class="text-link" onclick="${idx === 0 ? "goCust('home')" : `bookingBack(${idx})`}">Back</button><span class="eyebrow">0${stepNo} / ${["SERVICE", "DATE & TIME", "YOUR DETAILS", "CONFIRMATION"][idx]}</span></div>`;

  if (state.step === "service") {
    v.innerHTML = `${top}<h1 class="editorial-title">Make time<br><em>for yourself.</em></h1><p class="lede">Choose your grooming experience.</p>
      <div class="eyebrow section-label">YOUR SERVICE</div>
      ${SERVICES.map((s, i) => `<button class="select-card ${service.id === s.id ? "selected" : ""}" onclick="state.service=SERVICES[${i}];render()"><span class="radio ${service.id === s.id ? "checked" : ""}"></span><span class="flow-service"><strong>${s.name}</strong><small>${s.min} MIN | ${s.cat.toUpperCase()}</small></span><b class="gold">${rp(s.price)}</b></button>`).join("")}
      <div class="eyebrow section-label">YOUR CHAPSTER</div>
      ${CHAPSTERS.map(c => `<button class="select-card ${state.chapster === c.name ? "selected" : ""}" onclick="state.chapster='${c.name}';state.time='';render()"><span class="avatar">${c.name[0]}</span><span class="flow-service"><strong>${c.name}</strong><small>${c.specialty} | Rating ${c.rating}</small></span><span class="radio ${state.chapster === c.name ? "checked" : ""}"></span></button>`).join("")}
      <div class="sticky-summary"><span>${service.name}<small>${service.min} min | ${rp(service.price)}</small></span><button class="btn-gold" onclick="state.step='datetime';render()">Continue to date & time</button></div>`;
  } else if (state.step === "datetime") {
    const dateObj = new Date(`${state.isoDate || "2026-12-11"}T12:00:00`);
    const dateLabel = dateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/^0/, "");
    const monthStart = new Date(2026, 11, 1).getDay();
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const picked = dateObj.getDate();
    const dates = Array.from({ length: 7 }, (_, i) => new Date(dateObj.getTime() + 86400000 * (i - 2)));

    v.innerHTML = `${top}<h1 class="editorial-title">Find your<br><em>moment.</em></h1>
      <div class="selected-summary"><span><strong>${service.name}</strong><small>${state.chapster} | ${service.min} MIN · ${rp(service.price)}</small></span><button class="text-link" onclick="state.step='service';render()">Change</button></div>
      <div class="row section-head"><h2>December 2026</h2><button class="text-link" onclick="state.calendarOpen=!state.calendarOpen;render()">${state.calendarOpen ? "Close" : "Full calendar"}</button></div>
      <div class="date-strip">${dates.map(d => `<button class="date-chip ${d.getDate() === picked ? "on" : ""}" onclick="selectBookingDate('${d.toISOString().slice(0, 10)}')"><small>${d.toLocaleDateString("en-US", { weekday: "short" })}</small><b>${d.getDate()}</b></button>`).join("")}</div>
      ${state.calendarOpen ? `<div class="card"><div class="cal-grid">${["S", "M", "T", "W", "T", "F", "S"].map(x => `<span class="cal-dow">${x}</span>`).join("")}${Array(monthStart).fill("<span></span>").join("")}${days.map(d => `<button class="cal-day ${picked === d ? "on" : ""}" onclick="selectBookingDate('2026-12-${String(d).padStart(2, "0")}')">${d}</button>`).join("")}</div></div>` : ""}
      <h2 class="section-label">Available times</h2>
      <div class="slot-grid">${SLOTS.map(t => {
        const unavailable = isSlotBusy(state.chapster, dateLabel, t);
        return `<button class="slot ${unavailable ? "busy" : ""} ${state.time === t && !unavailable ? "on" : ""}" ${unavailable ? "disabled" : ""} aria-label="${t}${unavailable ? ", unavailable" : ""}" onclick="state.time='${t}';render()">${t}</button>`;
      }).join("")}</div>
      <div class="sticky-summary"><span>${service.name}<small>${service.min} min | ${rp(service.price)}</small></span><button class="btn-gold" onclick="bookingContinue()">Continue to your details</button></div>`;
  } else if (state.step === "details") {
    v.innerHTML = `${top}<h1 class="editorial-title">Make it<br><em>yours.</em></h1><p class="lede">Your details, then you're all set.</p>
      <div class="selected-summary"><span><strong>${service.name}</strong><small>${state.date} | ${state.time} | ${state.chapster}</small></span><button class="text-link" onclick="state.step='datetime';render()">Change</button></div>
      <form id="details-form" novalidate onsubmit="event.preventDefault();confirmOrder()">
        <label>Full name<input name="customer" required value="${state.customer || "Daveed Manuputty"}"></label>
        <label>Email address<input name="email" type="email" required value="${state.email || "daveed@zeu.app"}"></label>
        <label>Phone number<input name="phone" type="tel" required value="${state.phone || "+62 812 3456 7890"}"></label>
        <label>Payment method<select name="payment">${PAYMENTS.map(p => `<option value="${p.id}" ${state.payment === p.id ? "selected" : ""}>${p.label}</option>`).join("")}</select></label>
        <label>Anything we should know? <span class="muted">(optional)</span><textarea name="note" placeholder="Tell us about your preferred style...">${state.note || ""}</textarea></label>
        <p id="form-error" class="form-error" hidden>Please complete your name, valid email, and phone number.</p>
        <div class="sticky-summary"><span>${service.name}<small>${service.min} min | ${rp(service.price)}</small></span><button class="btn-gold" type="submit">Confirm appointment</button></div>
      </form>`;
  } else {
    const b = state.bookings.find(x => x.id === state.lastId) || {};
    v.innerHTML = `<div class="confirmation"><div class="check-badge"></div><div class="eyebrow">04 / CONFIRMATION</div><h1 class="editorial-title">Your chair<br><em>is reserved.</em></h1><p class="lede">A fresh cut. A clear mind. We look forward to welcoming you.</p></div>
      <div class="card appointment-details"><div class="eyebrow">YOUR APPOINTMENT</div>
        <div class="kv"><span>Confirmation ID</span><strong class="gold">${b.id || state.lastId}</strong></div>
        <div class="kv"><span>Service</span><strong>${b.service}</strong></div>
        <div class="kv"><span>Duration & Price</span><strong>${b.min} min | ${rp(b.price)}</strong></div>
        <div class="kv"><span>Date</span><strong>${b.date}</strong></div>
        <div class="kv"><span>Time</span><strong>${b.time}</strong></div>
        <div class="kv"><span>Chapster</span><strong>${b.chapster}</strong></div>
        <p class="muted confirmation-email">Confirmation sent to ${b.email || state.email}</p>
      </div>
      <button class="btn-outline" onclick="downloadCalendar()">Add to calendar</button>
      <button class="btn-ghost" onclick="goCust('home')">Back to home</button>
      <button class="text-link centered" onclick="goCust('bookings')">View my bookings</button>`;
  }
}

function bookingBack(idx) {
  state.step = idx === 1 ? "service" : idx === 2 ? "datetime" : "details";
  render();
}

function bookingContinue() {
  if (!state.time || isSlotBusy(state.chapster, state.date, state.time)) {
    toast("Choose an available time first");
    return;
  }
  state.step = "details";
  render();
}

function selectBookingDate(iso) {
  state.isoDate = iso;
  state.date = new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/^0/, "");
  state.time = "";
  render();
}

function confirmOrder() {
  const f = document.getElementById("details-form");
  const data = new FormData(f);
  const error = document.getElementById("form-error");
  const missing = ["customer", "email", "phone"].some(k => !String(data.get(k) || "").trim());
  const emailVal = String(data.get("email") || "").trim();
  const invalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

  error.hidden = !(missing || invalidEmail);
  if (missing || invalidEmail) {
    error.scrollIntoView({ block: "nearest" });
    return;
  }

  state.customer = data.get("customer").trim();
  state.email = emailVal;
  state.phone = data.get("phone").trim();
  state.note = data.get("note").trim();
  state.payment = data.get("payment");

  const code = "ZEU-" + Math.floor(1000 + Math.random() * 9000);
  const date = new Date(`${state.isoDate || "2026-12-11"}T12:00:00`)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/^0/, "");

  state.date = date;
  state.lastId = code;
  state.bookings.unshift({
    id: code,
    customer: state.customer,
    email: state.email,
    phone: state.phone,
    service: state.service.name,
    chapster: state.chapster,
    date,
    time: state.time,
    min: state.service.min,
    price: state.service.price,
    status: "Upcoming",
    note: state.note,
    payment: state.payment
  });
  state.step = "confirmed";
  render();
  toast("Appointment confirmed");
}

function downloadCalendar() {
  const b = state.bookings.find(x => x.id === state.lastId);
  if (!b) return;
  const months = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
  const m = b.date.match(/^(\d{1,2}) (\w{3}) (\d{4})$/);
  const [hh, mm] = b.time.split(":").map(Number);
  const pad = n => String(n).padStart(2, "0");
  const startDt = m ? `${m[3]}${months[m[2]]}${pad(m[1])}T${pad(hh)}${pad(mm)}00` : "20261211T140000";
  const endDate = m ? new Date(+m[3], Number(months[m[2]]) - 1, +m[1], hh, mm + b.min) : new Date(2026, 11, 11, hh, mm + b.min);
  const endDt = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `UID:${b.id}@zeu.barber`,
    `DTSTART:${startDt}`,
    `DTEND:${endDt}`,
    `SUMMARY:${b.service} at ZEU Barbershop`,
    `DESCRIPTION:Chapster ${b.chapster} - ${b.id}`,
    "LOCATION:Jl. Senopati No. 88, South Jakarta",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `${b.id}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Calendar file downloaded");
}
