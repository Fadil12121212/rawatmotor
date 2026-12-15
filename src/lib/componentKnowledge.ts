export interface ComponentKnowledge {
  mainFunction: string;
  physicalCheck: string;
  wearSymptoms: string;
  oemTips: string;
  estimatedCostRange: string;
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
      oemTips:
        "Gunakan oli samping JASO FC/FD agar minim kerak karbon di ruang bakar dan katup daya.",
      estimatedCostRange: "Rp 45.000 – Rp 120.000",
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
      oemTips:
        "Gunakan oli transmisi 10W-30 / 10W-40 JASO MA/MA2 atau SAE 80W sesuai buku manual; jangan pakai oli JASO MB.",
      estimatedCostRange: "Rp 50.000 – Rp 85.000",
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
      oemTips:
        "Ganti dengan oli gear SAE 80W-90 atau spesifikasi pabrikan EV setiap 10.000 km agar gir reduksi awet.",
      estimatedCostRange: "Rp 30.000 – Rp 60.000",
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
      oemTips:
        "Wajib bedakan JASO MB (khusus matic kopling kering) dan JASO MA/MA2 (khusus bebek/sport kopling basah agar tidak selip).",
      estimatedCostRange: "Rp 55.000 – Rp 135.000",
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
      oemTips:
        "Selalu ganti O-ring karet penutup filter jika sudah gepeng dan kencangkan baut sesuai torsi agar tidak bocor.",
      estimatedCostRange: "Rp 25.000 – Rp 65.000",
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
      oemTips:
        "Ganti oli gardan segera jika motor habis menerjang banjir agar tidak terjadi emulsi air yang merusak bearing.",
      estimatedCostRange: "Rp 20.000 – Rp 35.000",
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
      oemTips:
        "Gunakan gemuk (grease) CVT tahan panas tinggi pada pin guide puli belakang dan hindari semprotan angin ke area seal kruk as.",
      estimatedCostRange: "Rp 45.000 – Rp 85.000",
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
      oemTips:
        "Periksa apakah permukaan mangkok kopling sudah membiru/peyang; ganti sepaket bila mangkok tidak rata.",
      estimatedCostRange: "Rp 180.000 – Rp 320.000",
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
      oemTips:
        "Jangan melumasi drive belt karet dengan oli/grease; cukup bersihkan debu dengan air sabun netral.",
      estimatedCostRange: "Rp 220.000 – Rp 450.000",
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
      oemTips:
        "Gunakan V-belt dan roller bobot standar pabrikan (gramasi OEM) agar kerja puli tetap efisien dan tidak membebani mesin.",
      estimatedCostRange: "Rp 165.000 – Rp 280.000",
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
      oemTips:
        "Cek juga kondisi tensioner (lifter) dan lidah tensioner plastik saat mengganti rantai keteng.",
      estimatedCostRange: "Rp 180.000 – Rp 350.000",
    };
  }
  if (lower.includes("rantai") || lower.includes("gir")) {
    return {
      mainFunction:
        "Meneruskan torsi dari poros transmisi mesin ke roda belakang secara langsung.",
      physicalCheck:
        "Ukur jarak main bebas rantai (20–30 mm) dan cek apakah ujung mata gir belakang mulai runcing seperti sirip hiu.",
      wearSymptoms:
        "Bunyi berisik/kemrosok saat jalan, rantai sering kendor tidak merata, atau selip saat berakselerasi.",
      oemTips:
        "Untuk rantai O-ring/X-ring, gunakan chain lube khusus non-solvent dan jangan membersihkan memakai bensin.",
      estimatedCostRange: "Rp 160.000 – Rp 420.000",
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
      oemTips:
        "Bersihkan piston kaliper sebelum menekan kembali ke dalam agar seal master tidak sobek atau macet.",
      estimatedCostRange: "Rp 55.000 – Rp 120.000",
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
      oemTips:
        "Wajib buang angin palsu (bleeding) hingga tuas padat dan hindari tumpahan minyak rem mengenai cat bodi karena bersifat korosif.",
      estimatedCostRange: "Rp 30.000 – Rp 55.000",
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
      oemTips:
        "Sesuaikan ukuran ban dengan rekomendasi pabrikan dan periksa kode produksi DOT (4 digit minggu/tahun) pada dinding ban.",
      estimatedCostRange: "Rp 220.000 – Rp 580.000",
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
      oemTips:
        "Lumasi mangkok pelor komstir dengan gemuk lithium dan setel mur pengunci agar tidak terlalu kencang maupun kendor.",
      estimatedCostRange: "Rp 110.000 – Rp 210.000",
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
      oemTips:
        "Takar volume oli shock kiri dan kanan secara presisi sesuai spesifikasi (ml) agar redaman seimbang.",
      estimatedCostRange: "Rp 85.000 – Rp 180.000",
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
      oemTips:
        "Jangan pernah memakai air keran/sumur karena memicu karat pada water pump dan menyumbat kisi radiator.",
      estimatedCostRange: "Rp 40.000 – Rp 85.000",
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
      oemTips:
        "Filter tipe viscous (kertas basah oli) dilarang disemprot angin bertekanan tinggi karena merusak lapisan penyaring debu.",
      estimatedCostRange: "Rp 45.000 – Rp 95.000",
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
      oemTips:
        "Hindari kebiasaan membiarkan tangki BBM sering hampir kosong agar pompa bensin (fuel pump) tidak cepat panas.",
      estimatedCostRange: "Rp 55.000 – Rp 120.000",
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
      oemTips:
        "Gunakan cleaner khusus throttle body dan lakukan reset ECU/TP sensor jika diperlukan setelah pembersihan.",
      estimatedCostRange: "Rp 75.000 – Rp 140.000",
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
      oemTips:
        "Penyetelan celah klep wajib dilakukan saat kondisi mesin benar-benar dingin (suhu ruang) dengan feeler gauge.",
      estimatedCostRange: "Rp 50.000 – Rp 110.000",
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
      oemTips:
        "Periksa kerapatan jarum pelampung dan kondisi karet intake manifold agar tidak ada kebocoran udara palsu.",
      estimatedCostRange: "Rp 45.000 – Rp 85.000",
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
      oemTips:
        "Jangan memutar paksa as katup KIPS saat berkerak; rendam dengan cairan pembersih karbon sebelum membongkar.",
      estimatedCostRange: "Rp 90.000 – Rp 180.000",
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
      oemTips:
        "Hindari mengisi daya langsung saat baterai masih panas setelah perjalanan jauh dan jangan biarkan daya 0% terlalu lama.",
      estimatedCostRange: "Rp 75.000 – Rp 150.000 (Inspeksi)",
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
      oemTips:
        "Pastikan kode kapasitas Ah (misal GTZ5S / GTZ6V) sesuai standar agar sistem pengisian kiprok tidak bekerja berlebih.",
      estimatedCostRange: "Rp 210.000 – Rp 380.000",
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
      oemTips:
        "Pasang busi dengan tangan terlebih dahulu untuk mencegah drat kepala silinder slek, lalu kencangkan sesuai torsi.",
      estimatedCostRange: "Rp 25.000 – Rp 110.000",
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
      oemTips:
        "Rendam kampas kopling baru dalam oli mesin bersih selama beberapa jam sebelum dipasang agar tidak gosong saat pertama jalan.",
      estimatedCostRange: "Rp 180.000 – Rp 340.000",
    };
  }

  return {
    mainFunction:
      "Menjaga keandalan komponen dan keamanan berkendara harian secara konsisten.",
    physicalCheck:
      "Lakukan inspeksi visual berkala untuk memastikan tidak ada retak, aus berlebih, atau baut kendor.",
    wearSymptoms:
      "Performa berkurang atau muncul getaran dan bunyi tidak normal saat dikendarai.",
    oemTips:
      "Selalu gunakan suku cadang asli pabrikan atau aftermarket setara OEM sesuai jadwal servis.",
    estimatedCostRange: "Rp 50.000 – Rp 250.000",
  };
}
