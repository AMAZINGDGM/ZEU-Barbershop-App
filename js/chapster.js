function renderChapster() {
  const v = document.getElementById("view");
  if (state.chapDetailId) {
    const a = state.bookings.find(x => x.id === state.chapDetailId);
    if (!a) {
      state.chapDetailId = null;
      renderChapster();
      return;
    }
    v.innerHTML = `<button class="text-link" onclick="state.chapDetailId=null;render()">← Back to schedule</button>
      <div class="eyebrow" style="margin-top:18px">APPOINTMENT DETAIL · ${a.id}</div>
      <div class="row"><h1 class="editorial-title">${a.customer}</h1><span class="tag ${tagClass(a.status)}">${a.status.toUpperCase()}</span></div>
      <p class="muted">${a.phone || "Phone unavailable"}${a.email ? ` · ${a.email}` : ""}</p>
      <div class="card">
        <div class="kv"><span>Service</span><strong>${a.service}</strong></div>
        <div class="kv"><span>Chapster</span><strong>${a.chapster}</strong></div>
        <div class="kv"><span>Date & time</span><strong>${a.date} · ${a.time}</strong></div>
        <div class="kv"><span>Duration</span><strong>${a.min} min</strong></div>
        <div class="kv"><span>Price</span><strong class="gold">${rp(a.price)}</strong></div>
        <div class="kv"><span>Payment</span><strong>${a.paymentLabel || "QRIS"} · <span class="paid-pill">✓ ${(a.paymentStatus || "Paid").toUpperCase()}</span></strong></div>
      </div>
      <div class="card"><div class="eyebrow">CUSTOMER NOTES</div><div class="notes-box">${a.note || "No special notes."}</div></div>
      ${a.status === "Upcoming" ? `<button class="btn-gold" onclick="setApptStatus('${a.id}','In Progress')">Start Appointment</button>` : ""}
      ${a.status === "In Progress" ? `<button class="btn-gold" onclick="setApptStatus('${a.id}','Completed')">Mark as Completed</button>` : ""}
      ${a.status === "Completed" ? `<div class="card"><strong class="gold">✓ Service completed</strong></div>` : ""}`;
    return;
  }

  const list = state.bookings.filter(b => b.status !== "Cancelled");
  const done = list.filter(b => b.status === "Completed").length;
  const next = list.find(b => b.status === "In Progress") || list.find(b => b.status === "Upcoming");

  v.innerHTML = `<div class="eyebrow">CHAPSTER · TEAM</div>
    <h1 class="editorial-title">Today's<br><em>schedule.</em></h1>
    <div class="stats">
      <div class="stat"><b>${list.length}</b><span class="muted">Total</span></div>
      <div class="stat"><b>${done}</b><span class="muted">Completed</span></div>
      <div class="stat"><b>${list.length - done}</b><span class="muted">Remaining</span></div>
    </div>
    ${next ? `<div class="eyebrow">NEXT APPOINTMENT</div><button class="card-gold next-card" onclick="state.chapDetailId='${next.id}';render()"><span class="badge">${next.time} · ${next.status.toUpperCase()}</span><h2>${next.customer}</h2><p>${next.service} · ${next.chapster} · ${next.date}</p><span class="text-link">Open details →</span></button>` : ""}
    <div class="section-head"><h2 class="title-lg">Today's Schedule</h2><span class="badge">${list.length} APPOINTMENTS</span></div>
    ${list.sort((a, b) => a.time.localeCompare(b.time)).map(b => `<button class="select-card" onclick="state.chapDetailId='${b.id}';render()"><span class="flow-service"><strong>${b.time} · ${b.customer}</strong><small>${b.service} · ${b.chapster} · ${b.date}</small></span><span class="tag ${tagClass(b.status)}">${b.status.toUpperCase()}</span></button>`).join("") || `<div class="card empty">No appointments scheduled.</div>`}`;
}

function setApptStatus(id, st) {
  const target = state.bookings.find(x => x.id === id);
  if (target) {
    target.status = st;
    render();
    toast("Status updated: " + st);
  }
}
