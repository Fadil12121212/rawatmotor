export interface ComponentKnowledge {
  mainFunction: string;
  physicalCheck: string;
  wearSymptoms: string;
}

export function getComponentKnowledge(name: string): ComponentKnowledge {
  const lower = name.toLowerCase();

  if (lower.includes("oli mesin")) {
    return {
      mainFunction:
        "Melumasi piston, noken as, dan meredam panas gesekan di dalam mesin.",
      physicalCheck:
        "Cabut dipstick oli saat mesin dingin; cek warna (bening kecokelatan vs hitam pekat) dan batas level di antara garis L–H.",
      wearSymptoms:
        "Suara mesin kasar, tarikan terasa berat saat panas, atau volume oli menyusut drastis.",
    };
  }
  if (lower.includes("oli gardan")) {
    return {
      mainFunction:
        "Melumasi gigi reduksi di poros roda belakang motor matic agar bebas aus.",
      physicalCheck:
        "Periksa area bawah boks CVT belakang apakah ada rembesan oli dari baut pembuangan atau seal as roda.",
      wearSymptoms:
        "Muncul suara dengungan halus atau kasar dari roda belakang saat deselerasi.",
    };
  }
  if (lower.includes("servis") && lower.includes("cvt")) {
    return {
      mainFunction:
        "Menjaga ruang transmisi otomatis bersih dari debu kampas ganda dan melumasi puli.",
      physicalCheck:
        "Perhatikan respons bukaan gas awal dari posisi diam apakah halus atau bergetar.",
      wearSymptoms:
        "Tarikan awal bergetar (gredek) terutama saat macet atau menanjak.",
    };
  }
  if (lower.includes("v-belt") || lower.includes("roller")) {
    return {
      mainFunction:
        "Menyalurkan tenaga mesin ke roda belakang secara halus dengan rasio variabel.",
      physicalCheck:
        "Saat servis CVT, tekuk V-belt ke arah luar untuk melihat retakan rambut di sela gerigi dan cek bentuk roller.",
      wearSymptoms:
        "Top speed turun, akselerasi lambat, bunyi berdecit, atau risiko putus di jalan.",
    };
  }
  if (lower.includes("rantai") || lower.includes("gir")) {
    return {
      mainFunction:
        "Meneruskan torsi dari poros transmisi mesin ke roda belakang secara langsung.",
      physicalCheck:
        "Ukur jarak main bebas rantai (2–3 cm) dan cek apakah ujung mata gir belakang mulai runcing seperti sirip hiu.",
      wearSymptoms:
        "Bunyi berisik/kemrosok saat jalan, rantai sering kendor tidak merata, atau selip saat berakselerasi.",
    };
  }
  if (lower.includes("kampas rem")) {
    return {
      mainFunction:
        "Menciptakan gesekan terkendali pada cakram atau tromol untuk menghentikan laju motor.",
      physicalCheck:
        "Intip celah kaliper cakram (sisa daging kampas minimal 1,5 mm) atau cek jarum indikator keausan di tuas rem tromol belakang.",
      wearSymptoms:
        "Bunyi decit logam, jarak pengereman memanjang, atau tuas rem terasa terlalu dalam.",
    };
  }
  if (lower.includes("minyak rem")) {
    return {
      mainFunction:
        "Menyalurkan tekanan hidrolik dari master silinder ke kaliper tanpa kompresi.",
      physicalCheck:
        "Lihat kaca intip master rem di setang; cairan yang sehat berwarna jernih kekuningan, bukan cokelat keruh.",
      wearSymptoms:
        "Tuas rem terasa empuk/ngempos saat pengereman berulang di turunan panjang.",
    };
  }
  if (lower.includes("ban")) {
    return {
      mainFunction:
        "Menjaga traksi ke aspal, stabilitas manuver, dan efektivitas pengereman di jalan basah.",
      physicalCheck:
        "Periksa segitiga TWI di dinding ban & kedalaman alur tengah minimal 1 mm, serta cek tekanan angin seminggu sekali.",
      wearSymptoms:
        "Motor terasa licin saat hujan, setang bergetar, atau ban belakang membuang saat menikung.",
    };
  }
  if (lower.includes("radiator") || lower.includes("coolant")) {
    return {
      mainFunction:
        "Menyerap panas berlebih dari blok silinder agar suhu kerja mesin tetap stabil.",
      physicalCheck:
        "Cek level cairan di tangki reservoir samping/bawah dek saat mesin dingin; pastikan berada di antara garis Lower dan Upper.",
      wearSymptoms:
        "Lampu indikator suhu menyala, kipas radiator terus berputar, atau mesin cepat overheat.",
    };
  }
  if (lower.includes("filter udara")) {
    return {
      mainFunction:
        "Menyaring debu jalanan sebelum udara masuk ke ruang bakar agar pembakaran bersih.",
      physicalCheck:
        "Buka penutup boks filter udara; elemen kertas yang kotor berwarna hitam pekat dan lembap oleh oli.",
      wearSymptoms:
        "Konsumsi BBM menjadi boros, tarikan atas terasa berat, atau knalpot mengeluarkan asap hitam.",
    };
  }
  if (lower.includes("aki")) {
    return {
      mainFunction:
        "Menyuplai tegangan listrik stabil untuk starter elektrik, ECU injeksi, dan penerangan.",
      physicalCheck:
        "Ukur voltase dengan multitester saat mesin mati (ideal 12,5V–12,8V) dan pastikan terminal bebas kerak putih.",
      wearSymptoms:
        "Starter elektrik berat/tidak kuat memutar mesin di pagi hari dan klakson terdengar redup.",
    };
  }
  if (lower.includes("busi")) {
    return {
      mainFunction:
        "Memercikkan bunga api bertegangan tinggi untuk memicu pembakaran campuran udara-BBM.",
      physicalCheck:
        "Lepas busi dan periksa warna elektroda (cokelat bata ideal) serta celah elektroda sekitar 0,7–0,8 mm.",
      wearSymptoms:
        "Mesin susah hidup saat dingin, brebet di putaran menengah, atau idle tidak stabil.",
    };
  }
  if (lower.includes("kopling")) {
    return {
      mainFunction:
        "Menghubungkan dan memutus putaran mesin ke transmisi manual secara halus.",
      physicalCheck:
        "Periksa jarak main bebas tuas kopling (10–20 mm) dan rasakan apakah tenaga mesin tersalur penuh saat melepas kopling.",
      wearSymptoms:
        "Putaran mesin (RPM) naik tinggi tetapi laju motor tidak bertambah (selip kopling).",
    };
  }

  return {
    mainFunction:
      "Menjaga keandalan komponen dan keamanan berkendara harian secara konsisten.",
    physicalCheck:
      "Lakukan inspeksi visual berkala untuk memastikan tidak ada retak, aus berlebih, atau baut kendor.",
    wearSymptoms:
      "Performa berkurang atau muncul getaran dan bunyi tidak normal saat dikendarai.",
  };
}
