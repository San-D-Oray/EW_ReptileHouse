import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const reptiles = [
  {
    code: "REP-GEC-01", slug: "tangerine-leopard-gecko", name: "Tangerine Leopard Gecko",
    species: "Leopard Gecko", morph: "Tangerine", sex: "Female", dob: new Date("2025-05-12"),
    weightGrams: 48, feedingStatus: "Makan rutin, jangkrik dan dubia",
    careLevel: "Beginner", price: 850000, imageUrl: "https://images.unsplash.com/photo-1585095595205-e68428a9e205?auto=format&fit=crop&w=1000&q=85",
    description: "Leopard gecko captive-bred dengan warna jingga cerah dan nafsu makan stabil.",
    tempRange: "Hot spot 30–32°C; sisi sejuk 24–26°C", humidity: "30–40%",
    enclosureSize: "Minimal 60 × 40 × 35 cm", captiveBred: true, featured: true
  },
  {
    code: "REP-BP-02", slug: "pastel-ball-python", name: "Pastel Ball Python",
    species: "Ball Python", morph: "Pastel", sex: "Male", dob: new Date("2025-02-20"),
    weightGrams: 320, feedingStatus: "Makan frozen-thawed sesuai jadwal mingguan",
    careLevel: "Intermediate", price: 4200000, imageUrl: "https://images.unsplash.com/photo-1531386151447-fd76ad50012f?auto=format&fit=crop&w=1000&q=85",
    description: "Ball python captive-bred dengan pola pastel kontras dan catatan pakan teratur.",
    tempRange: "Warm side 31–33°C; cool side 25–27°C", humidity: "55–65%",
    enclosureSize: "Minimal 90 × 45 × 45 cm", captiveBred: true, featured: true
  },
  {
    code: "REP-BD-03", slug: "red-bearded-dragon", name: "Red Bearded Dragon",
    species: "Bearded Dragon", morph: "Red Hypo", sex: "Unsexed", dob: new Date("2025-07-04"),
    weightGrams: 95, feedingStatus: "Pakan bervariasi: serangga dan sayuran",
    careLevel: "Intermediate", price: 1650000, imageUrl: "https://images.unsplash.com/photo-1504450874802-0ba2bcd9b5ae?auto=format&fit=crop&w=1000&q=85",
    description: "Bearded dragon muda hasil penangkaran, aktif dan terbiasa dengan variasi pakan.",
    tempRange: "Basking 38–42°C; sisi sejuk 25–29°C", humidity: "30–40%",
    enclosureSize: "Minimal 120 × 60 × 60 cm", captiveBred: true, featured: true
  }
];

const guides = [
  {
    slug: "menyiapkan-kandang-pertama",
    title: "Menyiapkan Kandang Pertama",
    category: "Habitat",
    excerpt: "Checklist habitat, gradien suhu, dan tempat bersembunyi sebelum reptil tiba.",
    content: "Siapkan kandang sebelum membawa pulang reptil. Pastikan ukuran kandang sesuai spesies, sediakan area hangat dan sejuk, tempat bersembunyi, air bersih, serta termometer dan higrometer. Uji suhu selama beberapa hari. Kebutuhan setiap spesies berbeda, jadi cocokkan dengan care sheet spesifik dan konsultasikan kepada dokter hewan eksotik.",
    readMinutes: 5
  },
  {
    slug: "jadwal-pakan-yang-aman",
    title: "Memahami Jadwal Pakan",
    category: "Nutrisi",
    excerpt: "Cara mencatat respons makan dan menjaga variasi nutrisi sesuai spesies.",
    content: "Jadwal pakan bergantung pada spesies, umur, kondisi tubuh, dan jenis pakan. Catat tanggal, jenis pakan, serta respons makan. Sediakan air bersih dan hindari memaksa makan tanpa arahan dokter hewan. Bila nafsu makan berubah atau berat badan turun, periksa parameter habitat dan minta bantuan tenaga medis yang memahami reptil.",
    readMinutes: 4
  },
  {
    slug: "mengenali-tanda-stres",
    title: "Mengenali Tanda Stres",
    category: "Kesehatan",
    excerpt: "Perubahan perilaku dan lingkungan yang perlu diperhatikan oleh keeper.",
    content: "Persembunyian berlebih, perubahan pola makan, atau perilaku tidak biasa dapat memiliki banyak penyebab. Periksa suhu, kelembapan, kebersihan, dan rutinitas penanganan. Gejala yang menetap, luka, atau kesulitan bernapas perlu diperiksa dokter hewan eksotik. Panduan ini tidak menggantikan pemeriksaan medis.",
    readMinutes: 4
  }
];

const equipment = [
  {
    slug: "digital-thermometer-hygrometer",
    name: "Thermo-hygrometer digital",
    category: "Habitat",
    description: "Pemantau suhu dan kelembapan untuk membantu keeper mengecek kondisi kandang.",
    price: 125000,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=85"
  },
  {
    slug: "hideout-natural-cork",
    name: "Natural cork hide",
    category: "Habitat",
    description: "Tempat bersembunyi untuk membantu reptil merasa lebih aman di habitatnya.",
    price: 89000,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=900&q=85"
  },
  {
    slug: "feeding-tongs-stainless",
    name: "Feeding tongs stainless",
    category: "Perawatan",
    description: "Pinset panjang untuk membantu pemberian pakan dengan jarak yang aman.",
    price: 65000,
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=85"
  }
];

try {
  for (const reptile of reptiles) {
    await prisma.reptile.upsert({
      where: { code: reptile.code },
      update: {},
      create: reptile
    });
  }

  for (const guide of guides) {
    await prisma.careGuide.upsert({
      where: { slug: guide.slug },
      update: {},
      create: guide
    });
  }

  for (const item of equipment) {
    await prisma.equipment.upsert({
      where: { slug: item.slug },
      update: {},
      create: item
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail || adminPassword) {
    if (
      !adminEmail ||
      !adminPassword ||
      adminPassword.length < 12 ||
      Buffer.byteLength(adminPassword, "utf8") > 72
    ) {
      throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD 12–72 byte bersama-sama.");
    }

    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (existingAdmin && existingAdmin.role !== "ADMIN") {
      throw new Error("Email admin sudah digunakan akun pelanggan; gunakan email lain.");
    }
    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          name: process.env.ADMIN_NAME?.trim() || "Store Admin",
          email: adminEmail,
          passwordHash: await bcrypt.hash(adminPassword, 12),
          role: "ADMIN"
        }
      });
    }
  }

  console.log("Data demo reptil, perlengkapan, dan care guide siap.");
} finally {
  await prisma.$disconnect();
}
