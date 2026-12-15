const SERVICES = [
  { id: 1, name: "The signature cut", cat: "Hair", min: 45, price: 150000, desc: "Precision cut, wash & signature styling." },
  { id: 2, name: "The beard ritual", cat: "Beard", min: 30, price: 100000, desc: "Beard sculpting & traditional hot towel shave." },
  { id: 3, name: "The complete ZEU", cat: "Combo", min: 75, price: 225000, desc: "Signature cut, beard ritual & scalp massage." },
  { id: 4, name: "The clean fade", cat: "Hair", min: 40, price: 120000, desc: "Sharp skin fade with a detailed line-up." },
  { id: 5, name: "The hot towel shave", cat: "Beard", min: 30, price: 85000, desc: "Straight-razor shave with warm towel finish." },
  { id: 6, name: "The scalp reset", cat: "Combo", min: 30, price: 110000, desc: "Deep-cleansing scalp massage & hair wash." }
];

const CHAPSTERS = [
  { name: "Alex", specialty: "Fade & Classic Specialist", rating: "4.9" },
  { name: "Miguel", specialty: "Beard & Scissor Expert", rating: "4.8" },
  { name: "Jordan", specialty: "Modern Crop & Styling", rating: "4.9" },
  { name: "Chris", specialty: "Senior Master Barber", rating: "5.0" }
];

const SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const BUSY = {
  "Alex|11 Dec 2026": ["10:00", "16:00"],
  "Miguel|11 Dec 2026": ["14:00"]
};

const PAYMENTS = [
  {
    id: "qris",
    label: "QRIS",
    sub: "Instant scan • All Indonesian banks & e-wallets",
    badge: "RECOMMENDED",
    channels: [{ id: "QRIS", color: "#C9A45C" }]
  },
  {
    id: "transfer",
    label: "Bank Transfer",
    sub: "Virtual Account • Auto-verified",
    channels: [
      { id: "BCA", color: "#0066AE" },
      { id: "Mandiri", color: "#003D79" },
      { id: "BNI", color: "#F15A22" },
      { id: "BRI", color: "#00529C" }
    ]
  },
  {
    id: "ewallet",
    label: "E-Wallet",
    sub: "Instant app approval",
    channels: [
      { id: "GoPay", color: "#00AED6" },
      { id: "OVO", color: "#7C4DFF" },
      { id: "DANA", color: "#118EEA" }
    ]
  }
];

const INITIAL_BOOKINGS = [
  { id: "ZEU-1042", customer: "Raka Pratama", phone: "+62 812-8890-1122", service: "The signature cut", chapster: "Alex", date: "11 Dec 2026", time: "14:00", min: 45, price: 150000, status: "Upcoming", note: "Low skin fade on sides, textured top.", payment: "qris", paymentLabel: "QRIS", paymentStatus: "Paid", paymentRef: "PAY-ZEU-481042" },
  { id: "ZEU-1043", customer: "Dimas Saputra", phone: "+62 857-4410-9921", service: "The complete ZEU", chapster: "Miguel", date: "11 Dec 2026", time: "15:00", min: 75, price: 225000, status: "Upcoming", note: "Full grooming & scalp massage.", payment: "transfer", paymentLabel: "Bank Transfer · BCA", paymentStatus: "Paid", paymentRef: "PAY-ZEU-481043" },
  { id: "ZEU-0987", customer: "Samuel Tan", phone: "+62 811-2233-4455", service: "The beard ritual", chapster: "Jordan", date: "28 Nov 2026", time: "13:00", min: 30, price: 100000, status: "Completed", note: "Clean beard line-up.", payment: "ewallet", paymentLabel: "E-Wallet · GoPay", paymentStatus: "Paid", paymentRef: "PAY-ZEU-480987" },
  { id: "ZEU-0921", customer: "Bima Nugraha", phone: "+62 813-5566-7788", service: "The scalp reset", chapster: "Chris", date: "04 Nov 2026", time: "10:00", min: 30, price: 110000, status: "Cancelled", note: "", payment: "qris", paymentLabel: "QRIS", paymentStatus: "Refunded", paymentRef: "PAY-ZEU-480921" }
];
