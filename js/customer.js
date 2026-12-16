const serviceBullets = [
  ["Personal style consultation", "Precision cut & hair wash", "Hot towel & signature styling"],
  ["Beard sculpting & line-up", "Traditional hot towel shave", "Nourishing oil & finishing balm"],
  ["Signature cut & beard ritual", "Relaxing scalp massage", "Premium wash & finish"],
  ["Skin-level taper & fade", "Razor-sharp hairline detailing", "Cooling tonic & styling"],
  ["Eucalyptus steam towel prep", "Straight-razor close shave", "Soothing post-shave balm"],
  ["Deep-cleansing detox scrub", "15-minute acupressure massage", "Revitalizing hair tonic"]
];

const image = (url, alt, cls = "photo") =>
  `<div class="${cls}"><img src="${url}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.remove()"></div>`;

function renderLookbookPreview() {
  const looks = [
    ["The modern classic", "photo-1599351431202-1e0f0137899a"],
    ["A finer edge", "photo-1621605815971-fbc98d665033"],
    ["Effortlessly individual", "photo-1503951914875-452162b0f3f1"]
  ];
  return `<section class="home-lookbook">
    <div class="section-head">
      <div><div class="eyebrow">A STUDY IN STYLE</div><h2 class="editorial-title">The Lookbook</h2></div>
      <button class="text-link" onclick="goCust('gallery')">View all →</button>
    </div>
    <div class="home-look-grid">${looks.map(([name, url]) =>
      `<article class="home-look">${image(`https://images.unsplash.com/${url}?auto=format&fit=crop&w=600&q=80`, name, "photo look-thumb")}<span>${name}</span></article>`
    ).join("")}</div>
  </section>`;
}

function renderCustomer() {
  const v = document.getElementById("view");
  const upcoming = state.bookings
    .filter(b => b.status === "Upcoming" || b.status === "In Progress")
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

  if (state.custScreen === "home") {
    v.innerHTML = `<section class="hero">
        <img class="hero-image" src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85" alt="Warmly lit ZEU barbershop interior" onerror="this.onerror=null;this.remove()">
        <div class="eyebrow">THE ART OF LOOKING YOUR BEST</div>
        <h1 class="hero-title">A sharper look.<br><em>A higher standard.</em></h1>
        <p>Precision cuts. Considered details. A moment that's yours. Discover grooming, elevated to an art form.</p>
        <button class="btn-gold" onclick="openBookingFlow('The signature cut')">Book an appointment <span>→</span></button>
        <button class="text-link" onclick="goCust('services')">Explore our services →</button>
      </section>
      <div class="value-strip"><span>✦ PRECISION IN EVERY CUT</span><span>✦ CONFIDENCE IN EVERY DETAIL</span><span>✦ THE ZEU STANDARD</span></div>
      <div class="section-head"><div><div class="eyebrow">YOUR NEXT MOMENT</div><h2 class="title-lg">Next appointment</h2></div><button class="text-link" onclick="goCust('bookings')">All bookings →</button></div>
      ${upcoming
        ? `<div class="card-gold appointment"><div class="row"><span class="badge">YOUR CHAIR IS RESERVED</span><div style="display:flex;gap:6px;align-items:center">${upcoming.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}<span class="tag ${tagClass(upcoming.status)}">${upcoming.status.toUpperCase()}</span></div></div><h3>${upcoming.service}</h3><p>${upcoming.date} · ${upcoming.time} · ${upcoming.chapster}</p><div class="row"><span class="muted">${upcoming.id}${upcoming.paymentLabel ? ` · ${upcoming.paymentLabel}` : ""}</span><strong class="gold">${rp(upcoming.price)}</strong></div></div>`
        : `<div class="card"><p class="muted">A good moment for yourself is waiting.</p><button class="text-link" onclick="openBookingFlow()">Reserve your chair →</button></div>`}
      <div class="section-head"><div><div class="eyebrow">CONSIDERED SERVICES</div><h2 class="title-lg">The signature menu</h2></div><button class="text-link" onclick="goCust('services')">View all →</button></div>
      ${SERVICES.slice(0, 3).map((s, i) => `<article class="service-preview"><div class="service-index">0${i + 1}</div><div class="service-copy"><h3>${s.name}</h3><p>${s.min} MIN · ${s.cat.toUpperCase()}</p><span>${serviceBullets[i].slice(0, 2).join(" · ")}</span></div><div class="service-end"><strong>${rp(s.price)}</strong><button class="round-arrow" aria-label="Book ${s.name}" onclick="openBookingFlow('${s.name}')">→</button></div></article>`).join("")}
      <section class="ritual"><div class="eyebrow">THE ZEU RITUAL</div><h2 class="editorial-title">Good grooming.<br><em>Great presence.</em></h2>${["We listen first.", "We perfect the craft.", "You leave elevated."].map((x, i) => `<div class="ritual-row"><span>0${i + 1}</span><strong>${x}</strong><span>✦</span></div>`).join("")}<button class="text-link" onclick="goCust('story')">Discover our story →</button></section>
      ${renderLookbookPreview()}
      <div class="home-split">
        ${image("https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85", "Warmly lit ZEU barbershop interior", "photo feature-photo photo-labelled")}
        <section class="quick-book"><div class="eyebrow">YOUR TIME, YOUR WAY</div><h2 class="editorial-title">Make time<br><em>for yourself.</em></h2><label>Service<select id="quick-service">${SERVICES.map(s => `<option value="${s.name}">${s.name}</option>`).join("")}</select></label><label>Preferred day<input id="quick-date" type="date" min="2020-01-01" max="2030-12-31" value="2026-12-11"></label><label>Time<select id="quick-time">${SLOTS.map(t => `<option>${t}</option>`).join("")}</select></label><button class="btn-gold" onclick="openBookingFlow(document.getElementById('quick-service').value,document.getElementById('quick-date').value,document.getElementById('quick-time').value)">Find your moment →</button></section>
      </div>
      <div class="section-head"><div><div class="eyebrow">MEET YOUR CRAFTSMEN</div><h2 class="title-lg">Our chapsters</h2></div></div>
      <div class="chap-grid">${CHAPSTERS.map(c => `<div class="card chap-card"><div class="avatar">${c.name[0]}</div><strong>${c.name}</strong><small>${c.specialty}</small><span class="gold">★ ${c.rating}</span></div>`).join("")}</div>
      <div class="home-footer-links"><button class="text-link" onclick="goCust('gallery')">Explore the lookbook →</button><button class="text-link" onclick="goCust('visit')">Visit the ZEU space →</button></div>`;
  } else if (state.custScreen === "story") {
    v.innerHTML = `<div class="eyebrow">01 / OUR PHILOSOPHY</div><h1 class="editorial-title">More than a haircut.<br><em>A signature.</em></h1><p class="lede">Your style is personal. Your grooming should be, too. At ZEU, every detail is considered and every visit is yours.</p>
      <div class="story-grid">
        ${image("https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1000&q=85", "Barber carefully shaping a haircut", "photo feature-photo")}
        <div><div class="card-gold"><span class="badge">YOUR CHAIR. YOUR TIME.</span><p class="story-copy">A quieter pace. A sharper eye. Our chapsters bring old-world attention to modern craft, creating a space where you can reset and leave feeling unmistakably yourself.</p><h3 class="gold">CRAFT, NEVER COMPROMISE.</h3><p class="muted">Unhurried service. Individual attention. Always ZEU.</p></div><button class="btn-gold" onclick="openBookingFlow()">Find your moment →</button></div>
      </div>`;
  } else if (state.custScreen === "services") {
    const cats = ["All", "Hair", "Beard", "Combo"];
    const list = state.cat === "All" ? SERVICES : SERVICES.filter(s => s.cat === state.cat);
    v.innerHTML = `<div class="eyebrow">02 / THE SERVICE MENU</div><h1 class="editorial-title">Good grooming.<br><em>Great presence.</em></h1><p class="lede">Considered services. No shortcuts.</p>
      <div class="chips">${cats.map(c => `<button class="chip ${state.cat === c ? "on" : ""}" onclick="state.cat='${c}';render()">${c}</button>`).join("")}</div>
      <div class="services-grid">${list.map(s => {
        const i = SERVICES.indexOf(s);
        return `<article class="catalog-card"><div class="row"><span class="service-index">0${i + 1}</span><span class="badge">${s.cat.toUpperCase()}</span></div><h2>${s.name}</h2><div class="row"><span class="muted">${s.min} MIN</span><strong class="gold">${rp(s.price)}</strong></div><ul>${serviceBullets[i].map(x => `<li>${x}</li>`).join("")}</ul><button class="btn-outline" onclick="openBookingFlow('${s.name}')">Book an appointment →</button></article>`;
      }).join("")}</div>`;
  } else if (state.custScreen === "gallery") {
    const looks = [
      ["The modern classic", "TEXTURE / PRECISION", "photo-1599351431202-1e0f0137899a"],
      ["A finer edge", "SHAPE / DEFINITION", "photo-1621605815971-fbc98d665033"],
      ["Effortlessly individual", "STYLE / CHARACTER", "photo-1503951914875-452162b0f3f1"]
    ];
    v.innerHTML = `<div class="eyebrow">03 / THE LOOKBOOK</div><h1 class="editorial-title">The work<br><em>speaks.</em></h1><p class="lede">Crafted in the chair. Carried with confidence.</p>
      <div class="look-grid">${looks.map(([n, t, u]) => `<article class="look-card">${image(`https://images.unsplash.com/${u}?auto=format&fit=crop&w=1000&q=85`, n, "photo")}<div class="row"><div><h2>${n}</h2><span class="eyebrow">${t}</span></div><button class="round-arrow" aria-label="Book ${n}" onclick="openBookingFlow()">↗</button></div></article>`).join("")}</div>
      <button class="btn-gold" onclick="openBookingFlow()">Make it yours →</button>`;
  } else if (state.custScreen === "visit") {
    v.innerHTML = `<div class="eyebrow">VISIT US / THE ZEU SPACE</div><h1 class="editorial-title">Your chair.<br><em>Your time.</em></h1>
      <div class="visit-grid">
        ${image("https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85", "ZEU studio entrance and barber chairs", "photo feature-photo")}
        <div><div class="card"><h2>Find us in Senopati</h2><p class="story-copy">Jl. Senopati No. 88<br>South Jakarta, Indonesia</p><div class="kv"><span class="muted">Hours</span><strong>Daily, 09:00 – 21:00 WIB</strong></div><div class="kv"><span class="muted">Call</span><strong>+62 21 555 0188</strong></div><div class="kv"><span class="muted">Email</span><strong>hello@zeu.barber</strong></div></div><button class="btn-gold" onclick="openBookingFlow()">Book your visit →</button></div>
      </div>`;
  } else if (state.custScreen === "bookings") {
    const tabs = ["Upcoming", "Completed", "Cancelled"];
    const list = state.bookings.filter(b => b.status === state.tab);
    v.innerHTML = `<div class="eyebrow">YOUR ZEU JOURNEY</div><h1 class="editorial-title">My<br><em>bookings.</em></h1>
      <div class="tabs">${tabs.map(t => `<button class="${state.tab === t ? "on" : ""}" onclick="state.tab='${t}';render()">${t}</button>`).join("")}</div>
      ${list.length
        ? `<div class="bookings-grid">${list.map(b => `<div class="card"><div class="row"><div style="display:flex;gap:6px;align-items:center"><span class="tag ${tagClass(b.status)}">${b.status.toUpperCase()}</span>${b.paymentStatus === "Paid" ? `<span class="paid-pill">✓ PAID</span>` : ""}</div><span class="muted">${b.id}</span></div><h3>${b.service}</h3><p class="muted">${b.chapster} · ${b.date} · ${b.time}</p><div class="row"><span class="muted">${b.min} min${b.paymentLabel ? ` · ${b.paymentLabel}` : ""}</span><strong class="gold">${rp(b.price)}</strong></div>${b.status === "Upcoming" ? `<button class="btn-ghost cancel-btn" onclick="cancelBooking('${b.id}')">Cancel Booking</button>` : ""}</div>`).join("")}</div>`
        : `<div class="card empty"><p>No ${state.tab.toLowerCase()} appointments yet.</p><button class="text-link" onclick="openBookingFlow()">Reserve a chair →</button></div>`}`;
  } else {
    const completed = state.bookings.filter(b => b.status === "Completed").length;
    v.innerHTML = `<div class="eyebrow">A LITTLE ABOUT YOU</div>
      <div class="profile-head"><div class="avatar">D</div><div><h2>Daveed Manuputty</h2><p class="muted">daveed@zeu.app · +62 812 3456 7890</p></div></div>
      <div class="stats"><div class="stat"><b>${state.bookings.length}</b><span class="muted">Bookings</span></div><div class="stat"><b>${completed}</b><span class="muted">Completed</span></div><div class="stat"><b>ALEX</b><span class="muted">Favorite</span></div></div>
      <div class="card"><div class="eyebrow">MEMBERSHIP</div><h2 class="editorial-title">The ZEU<br><em>regular.</em></h2><p class="muted">Your style. Remembered.</p></div>
      <div class="home-footer-links" style="border-top:0;padding-top:0;margin-top:8px">
        <button class="btn-ghost" onclick="setRole('chapster')">Switch to Chapster Mode ↔</button>
        <button class="btn-ghost" onclick="setRole('owner')">Switch to Owner Mode ↔</button>
      </div>`;
  }
}

function cancelBooking(id) {
  const b = state.bookings.find(x => x.id === id);
  if (b && b.status === "Upcoming") {
    b.status = "Cancelled";
    if (b.paymentStatus === "Paid") b.paymentStatus = "Refunded";
    render();
    toast("Booking cancelled");
  }
}
