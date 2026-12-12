export type Orang = {
  role: "groom" | "bride"; // groom = mempelai pria, bride = mempelai wanita
  nickname: string; // nama panggilan (tampil besar di cover)
  fullName: string;
  fatherName: string;
  motherName: string;
  photoUrl: string; // foto mempelai
  frameUrl: string; // bingkai/hiasan di belakang foto
  instagram: string; // tanpa tanda @
};

export type Acara = {
  name: string;
  startAt: string;
  endAt?: string;
  venueName: string; // nama tempat
  address: string; // alamat lengkap
  mapsUrl?: string; // link Google Maps (kosongkan kalau tidak ada)
};

export type Undangan = {
  slug: string;
  sheetId: string;
  sender: string;
  title: string;
  weddingDate: string;
  rsvpDeadline: string;
  coverImage: string;
  closingImage: string;
  musicUrl: string;
  quote: { text: string; source: string };
  texts: {
    welcome: string;
    galleryTitle: string;
    galleryIntro: string;
    wishesIntro: string;
    blessing: string;
    closingTitle: string;
    closingText: string;
  };
  people: Orang[];
  events: Acara[];
  photos: string[];
};
