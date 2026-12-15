function renderOwner() {
  const v = document.getElementById("view");
  const today = "11 Dec 2026";
  const todayList = state.bookings.filter(b => b.date === today && b.status !== "Cancelled");
  const rev = todayList.reduce((sum, b) => sum + b.price, 0);
  const totalConfirmedRev = state.bookings
    .filter(b => b.status !== "Cancelled")
    .reduce((sum, b) => sum + b.price, 0);
  const customers = new Set(todayList.map(b => b.customer)).size;

  if (state.ownerScreen === "dashboard") {
    v.innerHTML = `<div class="eyebrow">EXECUTIVE OVERVIEW</div>
      <h1 class="editorial-title">Owner<br><em>dashboard.</em></h1>
      <div class="card-gold revenue">
        <div class="eyebrow">TODAY'S REVENUE</div>
        <div class="metric">${rp(rev)}</div>
        <p class="muted">Confirmed appointment value · ${today} · Total active: ${rp(totalConfirmedRev)}</p>
      </div>
      <div class="stats">
        <div class="stat"><b>${todayList.length}</b><span class="muted">Bookings today</span></div>
        <div class="stat"><b>${customers}</b><span class="muted">Customers</span></div>
        <div class="stat"><b>${state.bookings.filter(b => b.status !== "Cancelled").length}</b><span class="muted">Active total</span></div>
      </div>
      <div class="section-head"><h2 class="title-lg">Today's schedule</h2><button class="text-link" onclick="state.ownerScreen='all';render()">All bookings →</button></div>
      <div class="bookings-grid">${todayList.sort((a, b) => a.time.localeCompare(b.time)).slice(0, 6).map(b => `<div class="card"><div class="row"><strong>${b.time} · ${b.chapster}</strong><div style="display:flex;gap:6px;align-items:center">${b.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}<span class="tag ${tagClass(b.status)}">${b.status.toUpperCase()}</span></div></div><div class="row"><span class="muted">${b.customer} · ${b.service}</span><strong class="gold">${rp(b.price)}</strong></div></div>`).join("") || `<div class="card empty">No appointments scheduled today.</div>`}</div>
      <button class="btn-outline" style="margin-top:10px" onclick="state.ownerScreen='all';render()">View all bookings →</button>`;
  } else {
    const filters = ["All", "Upcoming", "In Progress", "Completed", "Cancelled"];
    const list = state.ownerFilter === "All" ? state.bookings : state.bookings.filter(b => b.status === state.ownerFilter);
    v.innerHTML = `<button class="text-link" onclick="state.ownerScreen='dashboard';render()">← Dashboard</button>
      <div class="eyebrow" style="margin-top:16px">APPOINTMENT RECORDS</div>
      <div class="row"><h1 class="editorial-title">All<br><em>bookings.</em></h1><span class="badge">${list.length} RECORDS</span></div>
      <div class="chips">${filters.map(f => `<button class="chip ${state.ownerFilter === f ? "on" : ""}" onclick="state.ownerFilter='${f}';render()">${f}</button>`).join("")}</div>
      <div class="bookings-grid">${list.map(b => `<div class="card"><div class="row"><div style="display:flex;gap:6px;align-items:center"><span class="tag ${tagClass(b.status)}">${b.status.toUpperCase()}</span>${b.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}</div><span class="muted">${b.id}</span></div><h3>${b.service}</h3><p class="muted">${b.customer} · ${b.chapster} · ${b.date} · ${b.time}</p><div class="row"><span class="muted">${b.min} min${b.paymentLabel ? ` · ${b.paymentLabel}` : ""}</span><strong class="gold">${rp(b.price)}</strong></div></div>`).join("") || `<div class="card empty">No records in this filter.</div>`}</div>`;
  }
}
