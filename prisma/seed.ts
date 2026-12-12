import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { invitation as cfg } from "../config/invitation";

const db = new PrismaClient();

async function main() {
  await db.invitation.deleteMany();
  await db.order.deleteMany();
  await db.user.deleteMany();
  await db.package.deleteMany();
  await db.template.deleteMany();

  const pkg = await db.package.create({
    data: { name: "Premium", price: 250000, maxGuests: 300, maxPhotos: 12, hasMusic: true },
  });
  const tpl = await db.template.create({
    data: {
      name: "Teratai Giverny",
      slug: "teratai-giverny",
      thumbnailUrl: "/undangan1/generated.png",
      themeDefaults: JSON.stringify({ sage: "#5E6A41", gold: "#A89968", cream: "#F4EEE0" }),
    },
  });
  const user = await db.user.create({
    data: {
      name: "Admin",
      email: "admin@example.com",
      passwordHash: await bcrypt.hash("ganti-password-ini", 10),
      role: "admin",
    },
  });
  const order = await db.order.create({
    data: { userId: user.id, packageId: pkg.id, totalPrice: pkg.price, status: "paid", paidAt: new Date() },
  });

  const inv = await db.invitation.create({
    data: {
      userId: user.id,
      orderId: order.id,
      templateId: tpl.id,
      slug: cfg.slug,
      title: cfg.title,
      weddingDate: new Date(cfg.weddingDate),
      quoteText:
        "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
      quoteSource: "QS. Ar-Rum: 21",
      coverImageUrl: "/undangan1/generated.png",
      closingImageUrl: "/undangan1/generated-2.png",
      rsvpDeadline: new Date(cfg.rsvpDeadline),
      status: "published",
      people: {
        create: [
          { role: "groom", nickname: "Raka", fullName: "Raka Pradipta", fatherName: "Mr. Hendra Pradipta", motherName: "Mrs. Laras Wulandari", photoUrl: "/undangan1/generated-15.png", frameUrl: "/undangan1/generated-13.png", instagram: "rakapradipta", sortOrder: 0 },
          { role: "bride", nickname: "Nadia", fullName: "Nadia Kirana", fatherName: "Mr. Arif Kirana", motherName: "Mrs. Sekar Ayu", photoUrl: "/undangan1/generated-14.png", frameUrl: "/undangan1/generated-12.png", instagram: "nadiakirana", sortOrder: 1 },
        ],
      },
      events: {
        create: [
          { name: "Solemnisation", startAt: new Date("2027-06-12T08:00:00+07:00"), endAt: new Date("2027-06-12T10:00:00+07:00"), venueName: "Masjid Agung Al-Azhar", address: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan", mapsUrl: "https://maps.google.com/?q=Masjid+Agung+Al-Azhar", sortOrder: 0 },
          { name: "Reception", startAt: new Date("2027-06-12T11:00:00+07:00"), endAt: new Date("2027-06-12T14:00:00+07:00"), venueName: "Taman Graha Sawala", address: "Jl. Teratai No. 12, Jakarta Selatan", mapsUrl: "https://maps.google.com/?q=Jakarta+Selatan", sortOrder: 1 },
        ],
      },
      // Foto 3-6 di desain belum ter-generate; sementara pakai aset yang ada.
      photos: {
        create: ["generated-24", "generated-23", "generated-3", "generated-2", "generated-14", "generated-15"].map(
          (f, i) => ({ imageUrl: `/undangan1/${f}.png`, sortOrder: i }),
        ),
      },
      guests: { create: [{ name: "Budi Santoso", token: "budi-santoso" }] },
    },
  });
  console.log("Seeded:", inv.slug);
}

main().finally(() => db.$disconnect());
