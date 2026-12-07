/**
 * Seeds categories, demo medicines, a demo user and an admin.
 * Safe to run repeatedly: everything is upserted by a natural key.
 *
 * Run: npm run seed
 *
 * Medicine copy is deliberately generic and factual (what it is used for, its form,
 * and a reminder to follow the label or a doctor's advice). Brands are fictional.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, type DosageForm } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const categories = [
  { name: "Pain Relief", slug: "pain-relief" },
  { name: "Cold & Flu", slug: "cold-and-flu" },
  { name: "Digestive Care", slug: "digestive-care" },
  { name: "Vitamins & Supplements", slug: "vitamins-and-supplements" },
  { name: "Skin Care", slug: "skin-care" },
  { name: "Diabetes Care", slug: "diabetes-care" },
] as const;

type CategorySlug = (typeof categories)[number]["slug"];

interface SeedMedicine {
  name: string;
  slug: string;
  brand: string;
  category: CategorySlug;
  description: string;
  composition: string;
  dosageForm: DosageForm;
  strength: string;
  price: number;
  mrp: number;
  stock: number;
  requiresPrescription?: boolean;
  isFeatured?: boolean;
  tags: string[];
}

const ADVICE = "Follow the directions on the pack or as advised by your doctor.";
const RX_ADVICE =
  "Prescription medicine: use only under the supervision of a registered medical practitioner.";

const medicines: SeedMedicine[] = [
  // ── Pain Relief ───────────────────────────────────────
  {
    name: "Paracetamol 500 mg Tablets",
    slug: "paracetamol-500-tablets",
    brand: "Sahyadri Pharma",
    category: "pain-relief",
    description: `Paracetamol is used to relieve fever and mild to moderate pain such as headache and body ache. ${ADVICE} Do not take more than the maximum daily amount stated on the label.`,
    composition: "Paracetamol IP 500 mg",
    dosageForm: "TABLET",
    strength: "500 mg",
    price: 18,
    mrp: 20,
    stock: 240,
    isFeatured: true,
    tags: ["fever", "headache", "body ache"],
  },
  {
    name: "Paracetamol 650 mg Tablets",
    slug: "paracetamol-650-tablets",
    brand: "Indus Labs",
    category: "pain-relief",
    description: `A higher-strength paracetamol tablet used for fever and pain relief in adults. ${ADVICE} Avoid taking with other paracetamol-containing products.`,
    composition: "Paracetamol IP 650 mg",
    dosageForm: "TABLET",
    strength: "650 mg",
    price: 30,
    mrp: 34,
    stock: 180,
    tags: ["fever", "pain"],
  },
  {
    name: "Ibuprofen 400 mg Tablets",
    slug: "ibuprofen-400-tablets",
    brand: "Konkan Remedies",
    category: "pain-relief",
    description: `Ibuprofen is an anti-inflammatory pain reliever used for pain, swelling and fever. Usually taken after food. ${ADVICE} Consult a doctor if you have stomach ulcers, kidney problems or are pregnant.`,
    composition: "Ibuprofen IP 400 mg",
    dosageForm: "TABLET",
    strength: "400 mg",
    price: 22,
    mrp: 25,
    stock: 150,
    tags: ["pain", "inflammation", "fever"],
  },
  {
    name: "Diclofenac Gel 1%",
    slug: "diclofenac-gel-1",
    brand: "Sahyadri Pharma",
    category: "pain-relief",
    description: `A topical gel applied to the skin over painful muscles and joints, such as sprains and back strain. For external use only. Do not apply on broken skin. ${ADVICE}`,
    composition: "Diclofenac diethylamine 1.16% w/w (eq. to diclofenac sodium 1% w/w)",
    dosageForm: "OINTMENT",
    strength: "1% w/w, 30 g",
    price: 95,
    mrp: 110,
    stock: 90,
    isFeatured: true,
    tags: ["sprain", "joint pain", "topical"],
  },
  {
    name: "Aceclofenac + Paracetamol Tablets",
    slug: "aceclofenac-paracetamol-tablets",
    brand: "Indus Labs",
    category: "pain-relief",
    description: `A combination pain reliever prescribed for conditions such as joint and dental pain. ${RX_ADVICE}`,
    composition: "Aceclofenac IP 100 mg + Paracetamol IP 325 mg",
    dosageForm: "TABLET",
    strength: "100 mg / 325 mg",
    price: 64,
    mrp: 72,
    stock: 80,
    requiresPrescription: true,
    tags: ["pain", "prescription"],
  },

  // ── Cold & Flu ────────────────────────────────────────
  {
    name: "Cetirizine 10 mg Tablets",
    slug: "cetirizine-10-tablets",
    brand: "Konkan Remedies",
    category: "cold-and-flu",
    description: `Cetirizine is an antihistamine used to relieve allergy symptoms such as sneezing, runny nose and itchy, watery eyes. It may cause drowsiness in some people; avoid driving if affected. ${ADVICE}`,
    composition: "Cetirizine hydrochloride IP 10 mg",
    dosageForm: "TABLET",
    strength: "10 mg",
    price: 19,
    mrp: 22,
    stock: 300,
    isFeatured: true,
    tags: ["allergy", "sneezing", "runny nose"],
  },
  {
    name: "Levocetirizine 5 mg Tablets",
    slug: "levocetirizine-5-tablets",
    brand: "Deccan Health",
    category: "cold-and-flu",
    description: `An antihistamine used for allergic rhinitis and skin allergies such as hives. ${ADVICE} Consult a doctor before use if you have kidney problems.`,
    composition: "Levocetirizine dihydrochloride IP 5 mg",
    dosageForm: "TABLET",
    strength: "5 mg",
    price: 42,
    mrp: 48,
    stock: 160,
    tags: ["allergy", "hives"],
  },
  {
    name: "Saline Nasal Drops 0.65%",
    slug: "saline-nasal-drops",
    brand: "Deccan Health",
    category: "cold-and-flu",
    description: `A sterile saltwater solution that moistens the nose and helps loosen mucus in a blocked nose. Suitable for most ages. ${ADVICE}`,
    composition: "Sodium chloride 0.65% w/v",
    dosageForm: "DROPS",
    strength: "0.65% w/v, 10 ml",
    price: 45,
    mrp: 50,
    stock: 120,
    isFeatured: true,
    tags: ["blocked nose", "cold"],
  },
  {
    name: "Dextromethorphan Cough Syrup",
    slug: "dextromethorphan-cough-syrup",
    brand: "Sahyadri Pharma",
    category: "cold-and-flu",
    description: `A cough suppressant syrup used for short-term relief of dry, tickly cough. Not for productive (chesty) cough. ${ADVICE} See a doctor if the cough lasts more than a week.`,
    composition: "Dextromethorphan hydrobromide IP 10 mg per 5 ml",
    dosageForm: "SYRUP",
    strength: "10 mg / 5 ml, 100 ml",
    price: 98,
    mrp: 112,
    stock: 75,
    tags: ["dry cough"],
  },

  // ── Digestive Care ────────────────────────────────────
  {
    name: "ORS Ready-to-Drink, Orange",
    slug: "ors-ready-to-drink-orange",
    brand: "Konkan Remedies",
    category: "digestive-care",
    description: `Oral rehydration solution with the WHO-recommended balance of salts and glucose, used to replace fluids lost through diarrhoea or vomiting. Seek medical help if there is blood in the stool, high fever or signs of severe dehydration.`,
    composition: "Sodium chloride, potassium chloride, sodium citrate, dextrose (WHO formula)",
    dosageForm: "SYRUP",
    strength: "200 ml",
    price: 35,
    mrp: 38,
    stock: 260,
    isFeatured: true,
    tags: ["dehydration", "diarrhoea", "electrolytes"],
  },
  {
    name: "Antacid Suspension, Mint",
    slug: "antacid-suspension-mint",
    brand: "Deccan Health",
    category: "digestive-care",
    description: `An antacid liquid used for quick relief of acidity, heartburn and gas. Shake well before use. ${ADVICE} See a doctor if symptoms are frequent.`,
    composition: "Aluminium hydroxide + Magnesium hydroxide + Simethicone",
    dosageForm: "SYRUP",
    strength: "170 ml",
    price: 118,
    mrp: 130,
    stock: 110,
    tags: ["acidity", "heartburn", "gas"],
  },
  {
    name: "Pantoprazole 40 mg Tablets",
    slug: "pantoprazole-40-tablets",
    brand: "Indus Labs",
    category: "digestive-care",
    description: `A proton pump inhibitor that reduces stomach acid, prescribed for acid reflux and ulcers. ${RX_ADVICE}`,
    composition: "Pantoprazole sodium IP eq. to Pantoprazole 40 mg (gastro-resistant)",
    dosageForm: "TABLET",
    strength: "40 mg",
    price: 112,
    mrp: 125,
    stock: 95,
    requiresPrescription: true,
    tags: ["acid reflux", "prescription"],
  },
  {
    name: "Simethicone Drops",
    slug: "simethicone-drops",
    brand: "Sahyadri Pharma",
    category: "digestive-care",
    description: `Oral drops that help break up gas bubbles, commonly used for gas and bloating. ${ADVICE} For infants, use only as advised by a paediatrician.`,
    composition: "Simethicone 40 mg per ml",
    dosageForm: "DROPS",
    strength: "40 mg / ml, 15 ml",
    price: 78,
    mrp: 88,
    stock: 70,
    tags: ["gas", "bloating"],
  },
  {
    name: "Probiotic Capsules",
    slug: "probiotic-capsules",
    brand: "Deccan Health",
    category: "digestive-care",
    description: `Capsules containing lactic acid bacillus spores, used to support gut flora, for example during or after a course of antibiotics. ${ADVICE}`,
    composition: "Lactic acid bacillus 60 million spores",
    dosageForm: "CAPSULE",
    strength: "60 million spores",
    price: 96,
    mrp: 105,
    stock: 85,
    isFeatured: true,
    tags: ["gut health", "probiotic"],
  },

  // ── Vitamins & Supplements ────────────────────────────
  {
    name: "Vitamin C 500 mg Chewable Tablets",
    slug: "vitamin-c-500-chewable",
    brand: "Konkan Remedies",
    category: "vitamins-and-supplements",
    description: `A chewable vitamin C supplement used to help meet daily vitamin C needs. Supplements do not replace a balanced diet. ${ADVICE}`,
    composition: "Ascorbic acid + Sodium ascorbate eq. to Vitamin C 500 mg",
    dosageForm: "TABLET",
    strength: "500 mg",
    price: 28,
    mrp: 32,
    stock: 220,
    isFeatured: true,
    tags: ["immunity", "vitamin c"],
  },
  {
    name: "Multivitamin & Minerals Capsules",
    slug: "multivitamin-minerals-capsules",
    brand: "Indus Labs",
    category: "vitamins-and-supplements",
    description: `A daily multivitamin with essential minerals to help fill nutritional gaps. Supplements do not replace a balanced diet. ${ADVICE}`,
    composition: "Vitamins A, B-complex, C, D3, E with zinc, selenium and other minerals",
    dosageForm: "CAPSULE",
    strength: "1 capsule daily pack of 15",
    price: 120,
    mrp: 135,
    stock: 140,
    isFeatured: true,
    tags: ["daily wellness", "multivitamin"],
  },
  {
    name: "Vitamin D3 60,000 IU Capsules",
    slug: "vitamin-d3-60k-capsules",
    brand: "Deccan Health",
    category: "vitamins-and-supplements",
    description: `A high-strength vitamin D3 supplement, usually taken weekly or monthly. Because the dose is high, check with a doctor, ideally after a blood test, before starting.`,
    composition: "Cholecalciferol IP 60,000 IU",
    dosageForm: "CAPSULE",
    strength: "60,000 IU",
    price: 125,
    mrp: 140,
    stock: 100,
    tags: ["vitamin d", "bone health"],
  },
  {
    name: "Calcium + Vitamin D3 Tablets",
    slug: "calcium-vitamin-d3-tablets",
    brand: "Sahyadri Pharma",
    category: "vitamins-and-supplements",
    description: `A calcium supplement with vitamin D3, used to support bone health. ${ADVICE} Consult a doctor if you have kidney stones.`,
    composition: "Calcium carbonate eq. to elemental calcium 500 mg + Vitamin D3 250 IU",
    dosageForm: "TABLET",
    strength: "500 mg / 250 IU",
    price: 105,
    mrp: 118,
    stock: 130,
    tags: ["calcium", "bone health"],
  },
  {
    name: "Zinc 50 mg Tablets",
    slug: "zinc-50-tablets",
    brand: "Konkan Remedies",
    category: "vitamins-and-supplements",
    description: `A zinc supplement used to help meet zinc requirements. ${ADVICE} Do not exceed the stated amount.`,
    composition: "Zinc sulphate monohydrate eq. to elemental zinc 50 mg",
    dosageForm: "TABLET",
    strength: "50 mg",
    price: 48,
    mrp: 55,
    stock: 120,
    tags: ["zinc", "immunity"],
  },

  // ── Skin Care ─────────────────────────────────────────
  {
    name: "Calamine Lotion",
    slug: "calamine-lotion",
    brand: "Deccan Health",
    category: "skin-care",
    description: `A soothing lotion applied to the skin to relieve itching and irritation from insect bites, heat rash and mild sunburn. Shake well. For external use only.`,
    composition: "Calamine 15% w/v + Zinc oxide 5% w/v",
    dosageForm: "OINTMENT",
    strength: "100 ml",
    price: 92,
    mrp: 102,
    stock: 110,
    isFeatured: true,
    tags: ["itching", "rash", "sunburn"],
  },
  {
    name: "Clotrimazole Cream 1%",
    slug: "clotrimazole-cream-1",
    brand: "Indus Labs",
    category: "skin-care",
    description: `An antifungal cream used for fungal skin infections such as ringworm and athlete's foot. For external use only. ${ADVICE} See a doctor if there is no improvement in two weeks.`,
    composition: "Clotrimazole IP 1% w/w",
    dosageForm: "OINTMENT",
    strength: "1% w/w, 20 g",
    price: 70,
    mrp: 78,
    stock: 95,
    tags: ["fungal infection", "ringworm"],
  },
  {
    name: "Povidone-Iodine Ointment 5%",
    slug: "povidone-iodine-ointment-5",
    brand: "Sahyadri Pharma",
    category: "skin-care",
    description: `An antiseptic ointment applied to minor cuts, scrapes and burns to help prevent infection. For external use only. See a doctor for deep or large wounds.`,
    composition: "Povidone-iodine IP 5% w/w",
    dosageForm: "OINTMENT",
    strength: "5% w/w, 15 g",
    price: 58,
    mrp: 64,
    stock: 140,
    tags: ["antiseptic", "first aid", "cuts"],
  },

  // ── Diabetes Care ─────────────────────────────────────
  {
    name: "Metformin 500 mg Tablets",
    slug: "metformin-500-tablets",
    brand: "Indus Labs",
    category: "diabetes-care",
    description: `A medicine prescribed to help control blood sugar in type 2 diabetes, alongside diet and exercise. ${RX_ADVICE}`,
    composition: "Metformin hydrochloride IP 500 mg",
    dosageForm: "TABLET",
    strength: "500 mg",
    price: 34,
    mrp: 38,
    stock: 200,
    requiresPrescription: true,
    tags: ["type 2 diabetes", "prescription"],
  },
  {
    name: "Glimepiride 1 mg Tablets",
    slug: "glimepiride-1-tablets",
    brand: "Deccan Health",
    category: "diabetes-care",
    description: `A medicine prescribed to lower blood sugar in type 2 diabetes. It can cause low blood sugar, so it must be taken exactly as prescribed. ${RX_ADVICE}`,
    composition: "Glimepiride IP 1 mg",
    dosageForm: "TABLET",
    strength: "1 mg",
    price: 52,
    mrp: 58,
    stock: 150,
    requiresPrescription: true,
    tags: ["type 2 diabetes", "prescription"],
  },
  {
    name: "Urea 10% Foot Cream",
    slug: "urea-10-foot-cream",
    brand: "Konkan Remedies",
    category: "diabetes-care",
    description: `A moisturising cream for dry, rough skin on the feet, often used as part of daily foot care for people with diabetes. Do not apply on open wounds; see a doctor for any foot sore that is not healing.`,
    composition: "Urea 10% w/w",
    dosageForm: "OINTMENT",
    strength: "10% w/w, 50 g",
    price: 165,
    mrp: 185,
    stock: 60,
    tags: ["foot care", "dry skin"],
  },
];

/** Placeholder art per dosage form, served by the Next.js app from /public/medicines. */
const imageFor = (form: DosageForm) => `/medicines/${form.toLowerCase()}.svg`;

async function seedCategories() {
  const ids = new Map<CategorySlug, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
      select: { id: true },
    });
    ids.set(c.slug, row.id);
  }
  return ids;
}

async function seedMedicines(categoryIds: Map<CategorySlug, string>) {
  for (const m of medicines) {
    const categoryId = categoryIds.get(m.category);
    if (!categoryId) throw new Error(`Unknown category ${m.category}`);
    const { category: _category, ...fields } = m;
    const data = {
      ...fields,
      categoryId,
      imageUrl: imageFor(m.dosageForm),
      requiresPrescription: m.requiresPrescription ?? false,
      isFeatured: m.isFeatured ?? false,
    };
    await prisma.medicine.upsert({ where: { slug: m.slug }, update: data, create: data });
  }
}

async function seedUsers() {
  const admin = {
    email: process.env.SEED_ADMIN_EMAIL ?? "admin@dawa.dev",
    password: process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345",
  };
  const demo = {
    email: process.env.SEED_USER_EMAIL ?? "demo@dawa.dev",
    password: process.env.SEED_USER_PASSWORD ?? "Demo@12345",
  };

  await prisma.user.upsert({
    where: { email: admin.email },
    update: { role: "ADMIN" },
    create: {
      name: "Dawa Admin",
      email: admin.email,
      passwordHash: await bcrypt.hash(admin.password, 12),
      role: "ADMIN",
    },
  });

  return prisma.user.upsert({
    where: { email: demo.email },
    update: {},
    create: {
      name: "Aarav Demo",
      email: demo.email,
      phone: "9876543210",
      passwordHash: await bcrypt.hash(demo.password, 12),
      role: "USER",
    },
    select: { id: true },
  });
}

/** Two past orders for the demo user so the Medicine History page has something to show. */
async function seedDemoOrders(userId: string) {
  const existing = await prisma.order.count({ where: { userId } });
  if (existing > 0) return;

  const address = await prisma.address.create({
    data: {
      userId,
      fullName: "Aarav Demo",
      phone: "9876543210",
      line1: "Flat 12, Shanti Kunj, Akurdi",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411035",
      isDefault: true,
    },
  });

  const pick = (slug: string) => {
    const m = medicines.find((x) => x.slug === slug);
    if (!m) throw new Error(`Seed medicine ${slug} missing`);
    return m;
  };

  const orders = [
    { daysAgo: 40, items: [["paracetamol-500-tablets", 2], ["cetirizine-10-tablets", 1], ["vitamin-c-500-chewable", 1]] },
    { daysAgo: 12, items: [["paracetamol-500-tablets", 1], ["ors-ready-to-drink-orange", 4]] },
  ] as const;

  const { userId: _u, id: _id, createdAt: _c, ...snapshot } = address;

  for (const o of orders) {
    const rows = await Promise.all(
      o.items.map(async ([slug, quantity]) => {
        const med = await prisma.medicine.findUniqueOrThrow({ where: { slug }, select: { id: true } });
        return { medicineId: med.id, quantity, priceAtPurchase: pick(slug).price };
      }),
    );
    const total = rows.reduce((sum, r) => sum + r.priceAtPurchase * r.quantity, 0);
    await prisma.order.create({
      data: {
        userId,
        addressId: address.id,
        shippingAddress: snapshot,
        status: "DELIVERED",
        totalAmount: total,
        createdAt: new Date(Date.now() - o.daysAgo * 24 * 60 * 60 * 1000),
        items: { create: rows },
      },
    });
  }
}

async function main() {
  const categoryIds = await seedCategories();
  await seedMedicines(categoryIds);
  const demoUser = await seedUsers();
  await seedDemoOrders(demoUser.id);

  const [c, m, rx, u, o] = await Promise.all([
    prisma.category.count(),
    prisma.medicine.count(),
    prisma.medicine.count({ where: { requiresPrescription: true } }),
    prisma.user.count(),
    prisma.order.count(),
  ]);
  console.log(`Seeded ${c} categories, ${m} medicines (${rx} prescription-only), ${u} users, ${o} orders.`);
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect());
