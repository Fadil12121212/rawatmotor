export interface ComponentKnowledge {
  mainFunction: string;
  physicalCheck: string;
  wearSymptoms: string;
}

export function getComponentKnowledge(name: string): ComponentKnowledge {
  const lower = name.toLowerCase();

  if (lower.includes("oli samping")) {
    return {
      mainFunction:
        "Melumasi piston, dinding silinder, dan kruk as mesin 2-tak yang ikut terbakar di ruang bakar.",
      physicalCheck:
        "Intip gelas ukur atau tangki oli samping; pastikan selang pompa oli (OLS) bebas gelembung udara.",
      wearSymptoms:
        "Asap knalpot hilang sama sekali (berbahaya, risiko piston macet/seized) atau tarikan terasa kering.",
    };
  }
  if (lower.includes("oli transmisi")) {
    return {
      mainFunction:
        "Melumasi gir rasio dan pelat kopling basah pada mesin 2-tak agar perpindahan gigi mulus.",
      physicalCheck:
        "Periksa kaca intip atau baut cek level di bak kopling kanan; pastikan tidak bercampur air (warna putih susu).",
      wearSymptoms:
        "Oper gigi terasa keras, netral susah dicari, atau kopling berbunyi kasar.",
    };
  }
  if (lower.includes("oli reducer") || lower.includes("gardan ev")) {
    return {
      mainFunction:
        "Melumasi gir reduksi pada motor listrik tipe mid-drive agar putaran motor senyap dan dingin.",
      physicalCheck:
        "Periksa area boks reducer di belakang motor penggerak apakah ada rembesan oli dari seal poros.",
      wearSymptoms:
        "Muncul suara dengungan mekanis lebih keras saat akselerasi atau deselerasi.",
    };
  }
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
  if (lower.includes("filter oli")) {
    return {
      mainFunction:
        "Menyaring gram logam dan kotoran dari sirkulasi oli sebelum masuk kembali ke komponen presisi mesin.",
      physicalCheck:
        "Periksa rumah filter oli di sisi blok mesin apakah ada rembesan pada O-ring atau tutupnya.",
      wearSymptoms:
        "Sirkulasi oli terhambat saat RPM tinggi sehingga mesin cepat panas.",
    };
  }
  if (lower.includes("oli gardan") || lower.includes("oli hub")) {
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
  if (lower.includes("kampas ganda")) {
    return {
      mainFunction:
        "Menghubungkan putaran puli belakang ke mangkok kopling CVT saat motor mulai berakselerasi.",
      physicalCheck:
        "Saat boks CVT dibuka, cek ketebalan tapak kampas ganda (minimal 1,5 mm) dan cek warna mangkok kopling.",
      wearSymptoms:
        "Gredek parah saat angkatan awal, selip saat menanjak, atau bau gosong dari area CVT.",
    };
  }
  if (lower.includes("penggerak ev")) {
    return {
      mainFunction:
        "Menyalurkan torsi instan motor listrik mid-drive ke roda belakang dengan senyap.",
      physicalCheck:
        "Periksa kelenturan belt/rantai EV dan cek apakah ada serabut retak di pinggir sabuk.",
      wearSymptoms:
        "Bunyi berdecit atau sentakan kasar saat memutar tuas gas.",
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
  if (lower.includes("rantai keteng") || lower.includes("cam chain")) {
    return {
      mainFunction:
        "Menghubungkan putaran kruk as dan noken as agar buka-tutup klep selalu sinkron.",
      physicalCheck:
        "Dengarkan suara dari sisi kiri/kanan blok silinder saat mesin stasioner (idle).",
      wearSymptoms:
        "Muncul bunyi berisik 'kricik-kricik' logam dari blok silinder saat langsam atau turun gas.",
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
  if (lower.includes("komstir") || lower.includes("bearing")) {
    return {
      mainFunction:
        "Menjaga kemudi setang berbelok mulus dan putaran poros roda bebas goyang.",
      physicalCheck:
        "Standar tengah motor lalu goyang roda depan maju-mundur dan putar setang perlahan apakah ada jeda/macet di tengah.",
      wearSymptoms:
        "Setang terasa berat atau 'nyangkut' di posisi lurus, dan bunyi 'gluduk' saat mengerem di jalan berlubang.",
    };
  }
  if (lower.includes("sokbreker") || lower.includes("suspensi")) {
    return {
      mainFunction:
        "Meredam guncangan jalan agar ban tetap menapak aspal dan menjaga kestabilan pengereman.",
      physicalCheck:
        "Usap as tabung shock depan dengan tisu bersih; pastikan tidak ada jejak oli basah atau seal karet retak.",
      wearSymptoms:
        "Shock depan terasa jedug/mentok saat mengerem keras atau motor limbung di tikungan.",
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
  if (lower.includes("filter bensin")) {
    return {
      mainFunction:
        "Menyaring endapan kotoran dan karat tangki sebelum bahan bakar dipompa ke injektor.",
      physicalCheck:
        "Cek tekanan fuel pump di bengkel bila tarikan atas sering tersendat saat tangki hampir kosong.",
      wearSymptoms:
        "Mesin brebet atau mati mendadak saat menanjak dan RPM tinggi.",
    };
  }
  if (lower.includes("throttle") || lower.includes("injektor")) {
    return {
      mainFunction:
        "Mengatur bukaan udara dan pengabutan bahan bakar presisi ke ruang bakar.",
      physicalCheck:
        "Perhatikan kestabilan putaran langsam (idle) saat mesin sudah hangat.",
      wearSymptoms:
        "Langsam naik-turun, brebet di bukaan gas tipis, atau konsumsi BBM lebih boros.",
    };
  }
  if (lower.includes("klep")) {
    return {
      mainFunction:
        "Menjaga celah katup masuk dan buang sesuai spesifikasi pabrikan untuk kompresi optimal.",
      physicalCheck:
        "Dengarkan suara kepala silinder dan cek kerataan tenaga di putaran bawah hingga atas.",
      wearSymptoms:
        "Bunyi tik-tik nyaring di kepala silinder, susah hidup saat dingin, atau mesin mudah mati saat lepas gas.",
    };
  }
  if (lower.includes("karburator")) {
    return {
      mainFunction:
        "Mencampur bahan bakar dan udara secara mekanis melalui spuyer pilot jet & main jet.",
      physicalCheck:
        "Periksa mangkuk karburator dari rembesan bensin dan pastikan skep gas kembali mulus.",
      wearSymptoms:
        "Bensin banjir menetes dari selang pembuangan atau mesin brebet di putaran bawah.",
    };
  }
  if (lower.includes("kips") || lower.includes("knalpot")) {
    return {
      mainFunction:
        "Membersihkan kerak karbon oli samping pada katup daya (Super KIPS/YPVS) dan leher knalpot 2-tak.",
      physicalCheck:
        "Rasakan apakah tendangan tenaga di atas 7.000 RPM terbuka lancar tanpa tertahan.",
      wearSymptoms:
        "Tenaga atas tertahan/ngempos karena mekanisme katup daya macet oleh kerak karbon.",
    };
  }
  if (lower.includes("bms") || lower.includes("baterai lithium")) {
    return {
      mainFunction:
        "Menjaga keseimbangan sel baterai lithium EV dan memastikan soket arus tinggi bebas korosi.",
      physicalCheck:
        "Periksa pin konektor pengisian dan soket baterai di bagasi dari bekas panas/leleh atau debu lembap.",
      wearSymptoms:
        "Persentase baterai turun mendadak (drop), pengisian tidak sampai 100%, atau muncul kode error BMS.",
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
