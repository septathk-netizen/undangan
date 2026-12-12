// =====================================================================
//  FILE PENGATURAN UNDANGAN - ini satu-satunya file yang perlu kamu edit.
//  Ubah isinya, simpan (Ctrl+S), lalu refresh browser. Tidak perlu perintah lain.
//
//  Tips:
//  - Tanggal ditulis: "TAHUN-BULAN-TANGGALTJAM:MENIT:00+07:00" (07:00 = WIB).
//  - Foto baru: taruh di folder  public/foto/  lalu tulis "/foto/namafile.jpg".
//  - Jangan ganti "slug" kecuali kamu paham (lihat catatan di bawah).
// =====================================================================

type Orang = {
  role: "groom" | "bride"; // groom = mempelai pria, bride = mempelai wanita
  nickname: string; // nama panggilan (tampil besar di cover)
  fullName: string;
  fatherName: string;
  motherName: string;
  photoUrl: string; // foto mempelai
  frameUrl: string; // bingkai/hiasan di belakang foto
  instagram: string; // tanpa tanda @
};

type Acara = {
  name: string;
  startAt: string;
  endAt?: string;
  venueName: string; // nama tempat
  address: string; // alamat lengkap
  mapsUrl?: string; // link Google Maps (kosongkan kalau tidak ada)
};

export const invitation = {
  // ---- Dasar ----
  // slug = bagian akhir alamat web (contoh: situskamu.com/nadia-raka).
  // Kalau diganti, jalankan sekali:  npx prisma db seed  (RSVP & ucapan lama akan terhapus).
  slug: "nadia-raka",
  title: "Raka & Nadia",
  weddingDate: "2027-06-12T08:00:00+07:00",
  rsvpDeadline: "2027-06-12T00:00:00+07:00",

  // ---- Foto besar & musik ----
  coverImage: "/undangan1/generated.png", // halaman pertama
  closingImage: "/undangan1/generated-2.png", // latar nama & penutup
  musicUrl: "/music/dai-dai.mp3",

  // ---- Kutipan ayat / kata-kata ----
  quote: {
    text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    source: "QS. Ar-Rum: 21",
  },

  // ---- Tulisan-tulisan di halaman ----
  texts: {
    welcome: "Selamat datang di undangan pernikahan kami. Dengan senang hati kami menyambut Anda.",
    galleryTitle: "Momen Bahagia",
    galleryIntro: "Setiap detik kecil yang kami simpan, kini kami bagikan bersama Anda.",
    wishesIntro: "Titipkan doa dan ucapan terbaik Anda untuk kami berdua.",
    blessing: "It would be an honour and a joy for us if you could attend and give us your blessings.",
    closingTitle: "Thank You",
    closingText: "Atas doa dan kehadiran Anda, kami yang berbahagia",
  },

  // ---- Mempelai (urutan: pria dulu, lalu wanita) ----
  people: [
    {
      role: "groom",
      nickname: "Raka",
      fullName: "Raka Pradipta",
      fatherName: "Mr. Hendra Pradipta",
      motherName: "Mrs. Laras Wulandari",
      photoUrl: "/undangan1/generated-15.png",
      frameUrl: "/undangan1/generated-13.png",
      instagram: "rakapradipta",
    },
    {
      role: "bride",
      nickname: "Nadia",
      fullName: "Nadia Kirana",
      fatherName: "Mr. Arif Kirana",
      motherName: "Mrs. Sekar Ayu",
      photoUrl: "/undangan1/generated-14.png",
      frameUrl: "/undangan1/generated-12.png",
      instagram: "nadiakirana",
    },
  ] satisfies Orang[],

  // ---- Acara & lokasi (boleh tambah/kurangi) ----
  events: [
    {
      name: "Solemnisation",
      startAt: "2027-06-12T08:00:00+07:00",
      endAt: "2027-06-12T10:00:00+07:00",
      venueName: "Masjid Agung Al-Azhar",
      address: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Masjid+Agung+Al-Azhar",
    },
    {
      name: "Reception",
      startAt: "2027-06-12T11:00:00+07:00",
      endAt: "2027-06-12T14:00:00+07:00",
      venueName: "Taman Graha Sawala",
      address: "Jl. Teratai No. 12, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Jakarta+Selatan",
    },
  ] satisfies Acara[],

  // ---- Galeri foto (boleh tambah/kurangi) ----
  photos: [
    "/undangan1/generated-24.png",
    "/undangan1/generated-23.png",
    "/undangan1/generated-3.png",
    "/undangan1/generated-2.png",
    "/undangan1/generated-14.png",
    "/undangan1/generated-15.png",
  ],
};
