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
      <div class="chap-detail-head">
        <div class="eyebrow">APPOINTMENT DETAIL · ${a.id}</div>
        <div class="row">
          <h1 class="editorial-title">${a.customer}</h1>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            ${a.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}
            <span class="tag ${tagClass(a.status)}">${a.status.toUpperCase()}</span>
          </div>
        </div>
        <p class="muted">${a.phone || "Phone unavailable"}${a.email ? ` · ${a.email}` : ""}</p>
      </div>
      <div class="card chap-detail-card">
        <div class="eyebrow">SESSION OVERVIEW</div>
        <div class="kv"><span>Service</span><strong>${a.service}</strong></div>
        <div class="kv"><span>Chapster</span><strong>${a.chapster}</strong></div>
        <div class="kv"><span>Date & time</span><strong>${a.date} · ${a.time}</strong></div>
        <div class="kv"><span>Duration</span><strong>${a.min} min</strong></div>
        <div class="kv"><span>Amount</span><strong class="gold">${rp(a.price)}</strong></div>
        <div class="kv"><span>Payment</span><strong>${a.paymentLabel || "QRIS"} · <span class="paid-pill">✓ ${(a.paymentStatus || "Paid").toUpperCase()}</span></strong></div>
      </div>
      <div class="card chap-detail-card">
        <div class="eyebrow">CUSTOMER NOTES & PREFERENCES</div>
        <div class="notes-box">${a.note || "No special notes provided. Confirm length and finish during consultation."}</div>
      </div>
      <div class="chap-detail-actions">
        ${a.status === "Upcoming" ? `<button class="btn-gold" onclick="setApptStatus('${a.id}','In Progress')">Start Appointment →</button>` : ""}
        ${a.status === "In Progress" ? `<button class="btn-gold" onclick="setApptStatus('${a.id}','Completed')">Mark as Completed ✓</button>` : ""}
        ${a.status === "Completed" ? `<div class="card-gold" style="text-align:center"><strong class="gold">✓ Service completed & logged</strong></div>` : ""}
      </div>`;
    return;
  }

  const list = state.bookings.filter(b => b.status !== "Cancelled");
  const done = list.filter(b => b.status === "Completed").length;
  const inProg = list.filter(b => b.status === "In Progress").length;
  const remaining = list.length - done;
  const next = list.find(b => b.status === "In Progress") || list.find(b => b.status === "Upcoming");
  const sorted = [...list].sort((a, b) => a.time.localeCompare(b.time));

  v.innerHTML = `<div class="chap-header">
      <div>
        <div class="eyebrow">CHAPSTER · MASTER CONSOLE</div>
        <h1 class="editorial-title">Today's<br><em>schedule.</em></h1>
      </div>
      <span class="badge">11 DEC 2026</span>
    </div>

    <div class="stats chap-stats">
      <div class="stat"><b>${list.length}</b><span class="muted">Total Queue</span></div>
      <div class="stat"><b>${done}</b><span class="muted">Completed</span></div>
      <div class="stat"><b>${remaining}</b><span class="muted">${inProg ? `${inProg} Active` : "Remaining"}</span></div>
    </div>

    ${next ? `<div class="eyebrow" style="margin-top:26px">${next.status === "In Progress" ? "NOW IN CHAIR" : "NEXT APPOINTMENT"}</div>
      <section class="card-gold chap-spotlight">
        <div class="chap-spot-top">
          <div class="chap-spot-time">${next.time}</div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            ${next.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}
            <span class="tag ${tagClass(next.status)}">${next.status.toUpperCase()}</span>
          </div>
        </div>
        <h2 class="chap-spot-client">${next.customer}</h2>
        <p class="chap-spot-meta">${next.service} · ${next.min} MIN · Chapster ${next.chapster} · ${next.date}</p>
        ${next.note ? `<div class="notes-box" style="margin:12px 0 16px">${next.note}</div>` : ""}
        <div class="chap-spot-actions">
          ${next.status === "Upcoming" ? `<button class="btn-gold" onclick="setApptStatus('${next.id}','In Progress')">Start Appointment →</button>` : ""}
          ${next.status === "In Progress" ? `<button class="btn-gold" onclick="setApptStatus('${next.id}','Completed')">Mark as Completed ✓</button>` : ""}
          <button class="btn-outline" onclick="state.chapDetailId='${next.id}';render();scrollToTop()">Open details →</button>
        </div>
      </section>` : ""}

    <div class="section-head"><h2 class="title-lg">Today's Schedule</h2><span class="badge">${list.length} APPOINTMENTS</span></div>
    <div class="chap-schedule-list">
      ${sorted.map(b => `<button class="chap-row ${b.status === "In Progress" ? "active" : ""}" onclick="state.chapDetailId='${b.id}';render();scrollToTop()">
        <div class="chap-row-time"><b>${b.time}</b><small>${b.min}M</small></div>
        <div class="chap-row-body">
          <strong>${b.customer}</strong>
          <small>${b.service} · ${b.chapster} · ${b.date}</small>
          ${b.note ? `<span class="chap-row-note">${b.note}</span>` : ""}
        </div>
        <div class="chap-row-end">
          ${b.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}
          <span class="tag ${tagClass(b.status)}">${b.status.toUpperCase()}</span>
        </div>
      </button>`).join("") || `<div class="card empty">No appointments scheduled.</div>`}
    </div>`;
}

function setApptStatus(id, st) {
  const target = state.bookings.find(x => x.id === id);
  if (target) {
    target.status = st;
    render();
    toast("Status updated: " + st);
  }
}
