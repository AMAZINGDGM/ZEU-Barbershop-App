const OWNER_7D_BASE = [
  { date: "5 Dec 2026", label: "05 Dec", rev: 420000, count: 3 },
  { date: "6 Dec 2026", label: "06 Dec", rev: 535000, count: 4 },
  { date: "7 Dec 2026", label: "07 Dec", rev: 380000, count: 3 },
  { date: "8 Dec 2026", label: "08 Dec", rev: 610000, count: 4 },
  { date: "9 Dec 2026", label: "09 Dec", rev: 495000, count: 3 },
  { date: "10 Dec 2026", label: "10 Dec", rev: 720000, count: 5 },
  { date: "11 Dec 2026", label: "Today", rev: 0, count: 0, liveOnly: true }
];

const OWNER_MONTH_BASE = [
  { key: "Jan", rev: 6850000, count: 46 },
  { key: "Feb", rev: 7420000, count: 51 },
  { key: "Mar", rev: 8190000, count: 56 },
  { key: "Apr", rev: 7760000, count: 52 },
  { key: "May", rev: 8940000, count: 61 },
  { key: "Jun", rev: 9350000, count: 64 },
  { key: "Jul", rev: 8620000, count: 58 },
  { key: "Aug", rev: 9810000, count: 67 },
  { key: "Sep", rev: 9120000, count: 62 },
  { key: "Oct", rev: 10450000, count: 71 },
  { key: "Nov", rev: 9680000, count: 65 },
  { key: "Dec", rev: 4850000, count: 32 }
];

const rpCompact = n => {
  const v = Number(n || 0);
  if (v >= 1000000) return "Rp" + (v / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (v >= 1000) return "Rp" + Math.round(v / 1000) + "K";
  return rp(v);
};

function getOwnerAnalyticsData() {
  const active = state.bookings.filter(b => b.status !== "Cancelled");
  const days = OWNER_7D_BASE.map(d => {
    const matches = active.filter(b => b.date === d.date);
    const liveRev = matches.reduce((s, b) => s + b.price, 0);
    return {
      label: d.label,
      fullLabel: d.date,
      rev: d.liveOnly ? liveRev : d.rev + liveRev,
      count: d.liveOnly ? matches.length : d.count + matches.length,
      isToday: Boolean(d.liveOnly)
    };
  });

  const months = OWNER_MONTH_BASE.map(m => {
    const matches = active.filter(b => b.date.includes(` ${m.key} 2026`));
    const liveRev = matches.reduce((s, b) => s + b.price, 0);
    return {
      label: m.key,
      fullLabel: `${m.key} 2026`,
      rev: m.rev + liveRev,
      count: m.count + matches.length
    };
  });

  const services = SERVICES.map((s, idx) => {
    const matches = active.filter(b => b.service === s.name);
    const rev = matches.reduce((sum, b) => sum + b.price, 0);
    return {
      index: `0${idx + 1}`,
      name: s.name,
      cat: s.cat,
      rev,
      count: matches.length
    };
  });

  const channels = ["qris", "transfer", "ewallet"].map(id => {
    const meta = PAYMENTS.find(p => p.id === id) || { label: id };
    const matches = active.filter(b => (b.payment || "qris") === id);
    const rev = matches.reduce((s, b) => s + b.price, 0);
    return { id, label: meta.label, rev, count: matches.length };
  });

  const paidBookings = active.filter(b => (b.paymentStatus || "Paid") === "Paid");
  const paidRev = paidBookings.reduce((s, b) => s + b.price, 0);
  const cancelled = state.bookings.filter(b => b.status === "Cancelled");
  const cancelledRev = cancelled.reduce((s, b) => s + b.price, 0);

  return { days, months, services, channels, paidRev, paidCount: paidBookings.length, cancelledRev, cancelledCount: cancelled.length, active };
}

function setOwnerChartTab(tab) {
  state.ownerChartTab = tab;
  state.ownerChartIndex = null;
  render();
}

function selectOwnerBar(idx) {
  state.ownerChartIndex = idx;
  render();
}

function renderBarChartSvg(items, activeIdx) {
  const maxRev = Math.max(...items.map(i => i.rev), 1);
  const w = 640;
  const h = 210;
  const padL = 12;
  const padR = 12;
  const padT = 30;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const step = plotW / items.length;
  const barW = Math.min(36, step * 0.56);

  const gridLines = [0.25, 0.5, 0.75, 1].map(f => {
    const y = (padT + plotH * (1 - f)).toFixed(1);
    return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="rgba(245,240,230,0.06)" stroke-dasharray="3 4"/>`;
  }).join("");

  const bars = items.map((item, i) => {
    const bh = Math.max(4, (item.rev / maxRev) * plotH);
    const x = padL + i * step + (step - barW) / 2;
    const y = padT + plotH - bh;
    const isSel = i === activeIdx;
    const fill = isSel ? "#d8b772" : item.isToday ? "#c9a45c" : "rgba(201, 164, 92, 0.42)";
    const labelColor = isSel ? "#f5f0e6" : "#9a958c";
    return `<g class="chart-bar-g" onclick="selectOwnerBar(${i})" onmouseenter="if(state.ownerChartIndex!==${i}){state.ownerChartIndex=${i};updateOwnerReadout();}">
      <rect x="${(padL + i * step).toFixed(1)}" y="${padT}" width="${step.toFixed(1)}" height="${plotH}" fill="transparent"/>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}"/>
      <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(14, y - 7).toFixed(1)}" text-anchor="middle" fill="${isSel ? "#c9a45c" : "#cfc9be"}" font-size="9.5" font-weight="700" font-family="DM Sans, sans-serif">${rpCompact(item.rev)}</text>
      <text x="${(x + barW / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="${labelColor}" font-size="10" font-weight="${isSel ? "700" : "500"}" font-family="DM Sans, sans-serif">${item.label}</text>
    </g>`;
  }).join("");

  return `<svg class="rev-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Revenue trend chart">${gridLines}${bars}</svg>`;
}

function updateOwnerReadout() {
  const box = document.getElementById("owner-readout");
  if (!box) return;
  const tab = state.ownerChartTab || "7d";
  const data = getOwnerAnalyticsData();
  const items = tab === "monthly" ? data.months : data.days;
  const idx = state.ownerChartIndex !== null && state.ownerChartIndex !== undefined ? state.ownerChartIndex : items.length - 1;
  const item = items[Math.min(items.length - 1, Math.max(0, idx))];
  const avg = item.count ? Math.round(item.rev / item.count) : 0;
  box.innerHTML = `<span class="readout-period">${item.fullLabel}</span><strong class="gold">${rp(item.rev)}</strong><span class="muted">${item.count} bookings · Avg ${rp(avg)}</span>`;
  document.querySelectorAll(".rev-svg .chart-bar-g").forEach((g, i) => {
    const rects = g.querySelectorAll("rect");
    if (rects[1]) rects[1].setAttribute("fill", i === idx ? "#d8b772" : items[i].isToday ? "#c9a45c" : "rgba(201, 164, 92, 0.42)");
  });
}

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
    const tab = state.ownerChartTab || "7d";
    const data = getOwnerAnalyticsData();
    const chartItems = tab === "monthly" ? data.months : data.days;
    const peakIdx = chartItems.reduce((best, cur, i, arr) => (cur.rev > arr[best].rev ? i : best), 0);
    const activeIdx = state.ownerChartIndex !== null && state.ownerChartIndex !== undefined
      ? Math.min(chartItems.length - 1, Math.max(0, state.ownerChartIndex))
      : (tab === "monthly" ? peakIdx : chartItems.length - 1);
    const activeItem = chartItems[activeIdx] || { fullLabel: today, rev, count: todayList.length };
    const avgTicket = activeItem.count ? Math.round(activeItem.rev / activeItem.count) : 0;
    const maxServiceRev = Math.max(...data.services.map(s => s.rev), 1);
    const totalChannelRev = Math.max(data.channels.reduce((s, c) => s + c.rev, 0), 1);

    let chartBody = "";
    if (tab === "service") {
      chartBody = `<div class="service-bars">${data.services.map(s => {
        const pct = Math.max(s.rev > 0 ? 8 : 0, Math.round((s.rev / maxServiceRev) * 100));
        return `<div class="sbar-row">
          <div class="sbar-head"><span><b class="gold">${s.index}</b> ${s.name}</span><span><strong class="gold">${rp(s.rev)}</strong> <small class="muted">(${s.count})</small></span></div>
          <div class="sbar-track"><div class="sbar-fill" style="width:${pct}%"></div></div>
        </div>`;
      }).join("")}</div>`;
    } else {
      chartBody = `<div id="owner-readout" class="chart-readout"><span class="readout-period">${activeItem.fullLabel}</span><strong class="gold">${rp(activeItem.rev)}</strong><span class="muted">${activeItem.count} bookings · Avg ${rp(avgTicket)}</span></div>
        <div class="rev-chart-wrap">${renderBarChartSvg(chartItems, activeIdx)}</div>`;
    }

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

      <section class="card analytics-card" aria-label="Revenue Analytics">
        <div class="analytics-top">
          <div>
            <div class="eyebrow">FINANCIAL PERFORMANCE</div>
            <h2 class="title-lg">Revenue Analytics</h2>
          </div>
          <div class="chart-tabs" role="tablist">
            <button role="tab" aria-selected="${tab === "7d"}" class="${tab === "7d" ? "on" : ""}" onclick="setOwnerChartTab('7d')">7 Days</button>
            <button role="tab" aria-selected="${tab === "monthly"}" class="${tab === "monthly" ? "on" : ""}" onclick="setOwnerChartTab('monthly')">Monthly (2026)</button>
            <button role="tab" aria-selected="${tab === "service"}" class="${tab === "service" ? "on" : ""}" onclick="setOwnerChartTab('service')">By Service</button>
          </div>
        </div>
        ${chartBody}
        <div class="breakdown-strip">
          <div class="breakdown-col">
            <div class="eyebrow">REVENUE BY PAYMENT CHANNEL</div>
            <div class="channel-list">${data.channels.map(c => {
              const pct = Math.round((c.rev / totalChannelRev) * 100);
              return `<div class="channel-item">
                <div class="row"><span>${c.label} <small class="muted">(${c.count})</small></span><strong class="gold">${rp(c.rev)}</strong></div>
                <div class="sbar-track"><div class="sbar-fill" style="width:${c.rev ? Math.max(6, pct) : 0}%"></div></div>
              </div>`;
            }).join("")}</div>
          </div>
          <div class="breakdown-col">
            <div class="eyebrow">PAYMENT & BOOKING STATUS</div>
            <div class="status-pills-grid">
              <div class="status-metric"><span class="paid-pill">✓ PAID</span><strong>${rp(data.paidRev)}</strong><small class="muted">${data.paidCount} verified orders</small></div>
              <div class="status-metric"><span class="tag cancel">CANCELLED</span><strong>${rp(data.cancelledRev)}</strong><small class="muted">${data.cancelledCount} refunded</small></div>
            </div>
          </div>
        </div>
      </section>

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
