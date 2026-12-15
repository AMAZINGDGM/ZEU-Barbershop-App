const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function paymentIconSvg(id) {
  if (id === "qris") {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" stroke="#C9A45C" stroke-width="1.6"/>
      <rect x="5" y="5" width="3" height="3" fill="#C9A45C"/>
      <rect x="14" y="3" width="7" height="7" rx="1" stroke="#C9A45C" stroke-width="1.6"/>
      <rect x="16" y="5" width="3" height="3" fill="#C9A45C"/>
      <rect x="3" y="14" width="7" height="7" rx="1" stroke="#C9A45C" stroke-width="1.6"/>
      <rect x="5" y="16" width="3" height="3" fill="#C9A45C"/>
      <path d="M14 14h3v3h-3zM18 14h3v2h-3zM14 18h2v3h-2zM18 18h3v3h-3z" fill="#F5F0E6"/>
    </svg>`;
  }
  if (id === "transfer") {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 9.5L12 4l9 5.5H3z" stroke="#C9A45C" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" stroke="#F5F0E6" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M3 19.5h18" stroke="#C9A45C" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2.5" stroke="#C9A45C" stroke-width="1.6"/>
    <path d="M15 11.5h6v3h-6a1.5 1.5 0 010-3z" fill="#C9A45C"/>
    <circle cx="16.5" cy="13" r="0.8" fill="#17140F"/>
  </svg>`;
}

function qrisCodeSvg() {
  return `<svg width="144" height="144" viewBox="0 0 29 29" shape-rendering="crispEdges" aria-label="QRIS Payment Code">
    <rect width="29" height="29" fill="#F5F0E6"/>
    <path d="M2 2h7v7H2zM3 3v5h5V3zM4 4h3v3H4zM20 2h7v7h-7zM21 3v5h5V3zM22 4h3v3h-3zM2 20h7v7H2zM3 21v5h5v-5zM4 22h3v3H4z" fill="#141311"/>
    <path d="M11 2h2v2h-2zM14 3h2v3h-2zM17 2h1v4h-1zM11 6h2v2h-2zM15 7h3v2h-3zM2 11h3v2H2zM6 11h2v3H6zM10 10h3v2h-3zM14 11h4v2h-4zM20 11h3v2h-3zM24 10h3v3h-3zM3 15h4v2H3zM9 14h2v3H9zM13 15h3v3h-3zM18 14h2v2h-2zM22 15h5v2h-5zM11 19h3v2h-3zM16 18h3v3h-3zM21 19h2v4h-2zM25 19h2v2h-2zM11 23h2v4h-2zM15 22h2v2h-2zM18 24h3v3h-3zM23 24h4v3h-4zM14 25h2v2h-2z" fill="#141311"/>
  </svg>`;
}

function getSelectedPaymentLabel() {
  const method = PAYMENTS.find(p => p.id === state.payment) || PAYMENTS[0];
  if (method.id === "qris") return "QRIS";
  return `${method.label} · ${state.paymentChannel || method.channels[0].id}`;
}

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
      <div class="sticky-summary"><span>${service.name}<small>${service.min} min | ${rp(service.price)}</small></span><button class="btn-gold" onclick="state.step='datetime';render();scrollToTop()">Continue to date & time</button></div>`;
  } else if (state.step === "datetime") {
    const activeIso = state.isoDate || "2026-12-11";
    const dateObj = new Date(`${activeIso}T12:00:00`);
    const dateLabel = formatDisplayDate(activeIso);
    const calYear = Math.min(2030, Math.max(2020, Number(state.calYear ?? dateObj.getFullYear())));
    const calMonth = Math.min(11, Math.max(0, Number(state.calMonth ?? dateObj.getMonth())));
    const monthStart = new Date(calYear, calMonth, 1).getDay();
    const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
    const days = Array.from({ length: totalDays }, (_, i) => i + 1);
    const dates = Array.from({ length: 7 }, (_, i) => new Date(dateObj.getTime() + 86400000 * (i - 2)));
    const years = Array.from({ length: 11 }, (_, i) => 2020 + i);
    const atMinMonth = calYear === 2020 && calMonth === 0;
    const atMaxMonth = calYear === 2030 && calMonth === 11;

    v.innerHTML = `${top}<h1 class="editorial-title">Find your<br><em>moment.</em></h1>
      <div class="selected-summary"><span><strong>${service.name}</strong><small>${state.chapster} | ${service.min} MIN · ${rp(service.price)}</small></span><button class="text-link" onclick="state.step='service';render()">Change</button></div>
      <div class="row section-head"><h2>${MONTH_NAMES[calMonth]} ${calYear}</h2><button class="text-link" onclick="state.calendarOpen=!state.calendarOpen;render()">${state.calendarOpen ? "Close calendar" : "Full calendar (2020–2030)"}</button></div>
      <div class="date-strip">${dates.map(d => {
        const dIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        return `<button class="date-chip ${dIso === activeIso ? "on" : ""}" onclick="selectBookingDate('${dIso}')"><small>${d.toLocaleDateString("en-US", { weekday: "short" })}</small><b>${d.getDate()}</b></button>`;
      }).join("")}</div>
      ${state.calendarOpen ? `<div class="card cal-card">
        <div class="cal-header">
          <button class="cal-nav-btn" aria-label="Previous month" ${atMinMonth ? "disabled" : ""} onclick="shiftCalendarMonth(-1)">‹</button>
          <div class="cal-selects">
            <select class="cal-select" aria-label="Select month" onchange="setCalendarMonth(this.value)">
              ${MONTH_NAMES.map((m, i) => `<option value="${i}" ${i === calMonth ? "selected" : ""}>${m}</option>`).join("")}
            </select>
            <select class="cal-select" aria-label="Select year" onchange="setCalendarYear(this.value)">
              ${years.map(y => `<option value="${y}" ${y === calYear ? "selected" : ""}>${y}</option>`).join("")}
            </select>
          </div>
          <button class="cal-nav-btn" aria-label="Next month" ${atMaxMonth ? "disabled" : ""} onclick="shiftCalendarMonth(1)">›</button>
        </div>
        <div class="cal-grid">
          ${["S", "M", "T", "W", "T", "F", "S"].map(x => `<span class="cal-dow">${x}</span>`).join("")}
          ${Array(monthStart).fill("<span></span>").join("")}
          ${days.map(d => {
            const cellIso = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            return `<button class="cal-day ${cellIso === activeIso ? "on" : ""}" onclick="selectBookingDate('${cellIso}')">${d}</button>`;
          }).join("")}
        </div>
      </div>` : ""}
      <h2 class="section-label">Available times · ${dateLabel}</h2>
      <div class="slot-grid">${SLOTS.map(t => {
        const unavailable = isSlotBusy(state.chapster, dateLabel, t);
        return `<button class="slot ${unavailable ? "busy" : ""} ${state.time === t && !unavailable ? "on" : ""}" ${unavailable ? "disabled" : ""} aria-label="${t}${unavailable ? ", unavailable" : ""}" onclick="state.time='${t}';render()">${t}</button>`;
      }).join("")}</div>
      <div class="sticky-summary"><span>${service.name}<small>${state.time ? `${dateLabel} · ${state.time}` : "Select a time slot"} | ${rp(service.price)}</small></span><button class="btn-gold" onclick="bookingContinue()">Continue to your details</button></div>`;
  } else if (state.step === "details") {
    const selectedMethod = PAYMENTS.find(p => p.id === state.payment) || PAYMENTS[0];
    const payModal = state.paymentModalOpen ? renderPaymentModal(service, selectedMethod) : "";
    v.innerHTML = `${top}<h1 class="editorial-title">Make it<br><em>yours.</em></h1><p class="lede">Your details, then complete payment to reserve your chair.</p>
      <div class="selected-summary"><span><strong>${service.name}</strong><small>${state.date} | ${state.time} | ${state.chapster}</small></span><button class="text-link" onclick="state.step='datetime';render()">Change</button></div>
      <form id="details-form" novalidate onsubmit="event.preventDefault();openPaymentVerification()">
        <label>Full name<input name="customer" required value="${state.customer || "Daveed Manuputty"}"></label>
        <label>Email address<input name="email" type="email" required value="${state.email || "daveed@zeu.app"}"></label>
        <label>Phone number<input name="phone" type="tel" required value="${state.phone || "+62 812 3456 7890"}"></label>
        <div class="eyebrow section-label">PAYMENT METHOD</div>
        <div class="pay-group">
          ${PAYMENTS.map(p => {
            const isSel = state.payment === p.id;
            return `<div class="pay-card ${isSel ? "selected" : ""}" onclick="selectPaymentMethod('${p.id}')">
              <div class="pay-head">
                <span class="radio ${isSel ? "checked" : ""}"></span>
                <div class="pay-icon">${paymentIconSvg(p.id)}</div>
                <div class="pay-meta">
                  <strong>${p.label}${p.badge ? ` <span class="badge">${p.badge}</span>` : ""}</strong>
                  <small>${p.sub}</small>
                </div>
              </div>
              <div class="pay-logos">
                ${p.channels.map(ch => {
                  const activeCh = isSel && (state.paymentChannel === ch.id || p.channels.length === 1);
                  return `<button type="button" class="pay-badge selectable ${activeCh ? "active" : ""}" onclick="event.stopPropagation();selectPaymentMethod('${p.id}','${ch.id}')"><span class="pay-dot" style="background:${ch.color}"></span>${ch.id}</button>`;
                }).join("")}
              </div>
            </div>`;
          }).join("")}
        </div>
        <label>Anything we should know? <span class="muted">(optional)</span><textarea name="note" placeholder="Tell us about your preferred style...">${state.note || ""}</textarea></label>
        <p id="form-error" class="form-error" hidden>Please complete your name, valid email, and phone number.</p>
        <div class="sticky-summary"><span>${getSelectedPaymentLabel()}<small>${service.name} | ${rp(service.price)}</small></span><button class="btn-gold" type="submit">Proceed to payment</button></div>
      </form>${payModal}`;
  } else {
    const b = state.bookings.find(x => x.id === state.lastId) || {};
    v.innerHTML = `<div class="confirmation"><div class="check-badge"></div><div class="eyebrow">04 / CONFIRMATION</div><div class="paid-banner">✓ PAYMENT SUCCESSFUL · PAID</div><h1 class="editorial-title">Your chair<br><em>is reserved.</em></h1><p class="lede">A fresh cut. A clear mind. We look forward to welcoming you.</p></div>
      <div class="card appointment-details"><div class="eyebrow">YOUR APPOINTMENT</div>
        <div class="kv"><span>Confirmation ID</span><strong class="gold">${b.id || state.lastId}</strong></div>
        <div class="kv"><span>Payment Status</span><span class="paid-pill">✓ PAID · PAYMENT VERIFIED</span></div>
        <div class="kv"><span>Payment Method</span><strong>${b.paymentLabel || getSelectedPaymentLabel()}</strong></div>
        <div class="kv"><span>Payment Reference</span><strong>${b.paymentRef || state.pendingPaymentRef}</strong></div>
        <div class="kv"><span>Service</span><strong>${b.service}</strong></div>
        <div class="kv"><span>Duration & Amount Paid</span><strong>${b.min} min | ${rp(b.price)}</strong></div>
        <div class="kv"><span>Date</span><strong>${b.date}</strong></div>
        <div class="kv"><span>Time</span><strong>${b.time}</strong></div>
        <div class="kv"><span>Chapster</span><strong>${b.chapster}</strong></div>
        <p class="muted confirmation-email">Receipt & confirmation sent to ${b.email || state.email}</p>
      </div>
      <button class="btn-outline" onclick="downloadCalendar()">Add to calendar</button>
      <button class="btn-ghost" style="margin-top:10px" onclick="goCust('home')">Back to home</button>
      <button class="text-link centered" onclick="goCust('bookings')">View my bookings</button>`;
  }
}

function renderPaymentModal(service, method) {
  const channel = state.paymentChannel || method.channels[0].id;
  let body = "";
  if (method.id === "qris") {
    body = `<div class="qr-box">${qrisCodeSvg()}<span>ZEU BARBERSHOP · NMID ID10260088192</span></div>`;
  } else if (method.id === "transfer") {
    const prefixes = { BCA: "8801", Mandiri: "8902", BNI: "8810", BRI: "8822" };
    const va = `${prefixes[channel] || "8801"} 0812 3456 7890`;
    body = `<div class="va-box"><div class="row"><span class="eyebrow" style="margin:0">${channel} VIRTUAL ACCOUNT</span><span class="badge">AUTO-VERIFIED</span></div><div class="va-number">${va}</div><p class="muted" style="margin:4px 0 0">ZEU Barbershop Indonesia · Instant verification</p></div>`;
  } else {
    body = `<div class="va-box"><div class="row"><span class="eyebrow" style="margin:0">${channel} E-WALLET</span><span class="badge">INSTANT APPROVAL</span></div><p style="margin:10px 0 4px;font-size:13px">Linked account: <strong>${state.phone || "+62 812 3456 7890"}</strong></p><p class="muted" style="margin:0">Approve the payment request in your ${channel} app.</p></div>`;
  }

  return `<div class="pay-modal-backdrop" onclick="if(event.target===this){state.paymentModalOpen=false;render();}">
    <div class="pay-modal" role="dialog" aria-modal="true" aria-label="Payment verification">
      <div class="row"><span class="eyebrow" style="margin:0">PAYMENT CHECKOUT</span><button class="menu-close" style="font-size:22px" onclick="state.paymentModalOpen=false;render()" aria-label="Close payment modal">×</button></div>
      <h2>${getSelectedPaymentLabel()}</h2>
      <p class="muted" style="margin:0 0 10px">Ref: ${state.pendingPaymentRef}</p>
      <div class="kv"><span>Total Due</span><strong class="gold" style="font-size:15px">${rp(service.price)}</strong></div>
      ${body}
      <button class="btn-gold" onclick="finalizePaidOrder()">Complete Payment & Reserve Chair →</button>
      <button class="btn-ghost" style="margin-top:8px" onclick="state.paymentModalOpen=false;render()">Change payment method</button>
    </div>
  </div>`;
}

function selectPaymentMethod(id, channel) {
  state.payment = id;
  const method = PAYMENTS.find(p => p.id === id) || PAYMENTS[0];
  state.paymentChannel = channel || method.channels[0].id;
  render();
}

function bookingBack(idx) {
  state.paymentModalOpen = false;
  state.step = idx === 1 ? "service" : idx === 2 ? "datetime" : "details";
  render();
  scrollToTop();
}

function bookingContinue() {
  if (!state.time || isSlotBusy(state.chapster, state.date, state.time)) {
    toast("Choose an available time first");
    return;
  }
  state.step = "details";
  render();
  scrollToTop();
}

function selectBookingDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  const y = Math.min(2030, Math.max(2020, d.getFullYear()));
  const clampedIso = `${y}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  state.isoDate = clampedIso;
  state.calYear = y;
  state.calMonth = d.getMonth();
  state.date = formatDisplayDate(clampedIso);
  state.time = "";
  render();
}

function setCalendarYear(y) {
  state.calYear = Math.min(2030, Math.max(2020, Number(y)));
  render();
}

function setCalendarMonth(m) {
  state.calMonth = Math.min(11, Math.max(0, Number(m)));
  render();
}

function shiftCalendarMonth(delta) {
  let y = state.calYear;
  let m = state.calMonth + delta;
  if (m < 0) {
    if (y > 2020) { y -= 1; m = 11; }
    else { m = 0; }
  } else if (m > 11) {
    if (y < 2030) { y += 1; m = 0; }
    else { m = 11; }
  }
  state.calYear = y;
  state.calMonth = m;
  render();
}

function openPaymentVerification() {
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
  state.pendingPaymentRef = "PAY-ZEU-" + Math.floor(100000 + Math.random() * 900000);
  state.paymentModalOpen = true;
  render();
}

function finalizePaidOrder() {
  const code = "ZEU-" + Math.floor(1000 + Math.random() * 9000);
  const date = formatDisplayDate(state.isoDate || "2026-12-11");

  state.date = date;
  state.lastId = code;
  state.paymentModalOpen = false;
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
    payment: state.payment,
    paymentLabel: getSelectedPaymentLabel(),
    paymentStatus: "Paid",
    paymentRef: state.pendingPaymentRef
  });
  state.step = "confirmed";
  render();
  scrollToTop();
  toast("Payment verified · Appointment confirmed");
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
    `DESCRIPTION:Chapster ${b.chapster} - ${b.id} (${b.paymentStatus || "Paid"})`,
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
