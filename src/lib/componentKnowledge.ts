export interface RecommendedBrands {
  oem: string[];
  aftermarketDaily: string[];
  performanceOrTouring?: string[];
}

export interface ComponentKnowledge {
  mainFunction: string;
  physicalCheck: string;
  wearSymptoms: string;
  oemTips: string;
  estimatedCostRange: string;
  recommendedBrands: RecommendedBrands;
}

function detectOemLabel(vehicleBrandOrName?: string): string | null {
  if (!vehicleBrandOrName) return null;
  const lower = vehicleBrandOrName.toLowerCase();
  if (
    lower.includes("honda") ||
    lower.includes("beat") ||
    lower.includes("vario") ||
    lower.includes("pcx") ||
    lower.includes("adv") ||
    lower.includes("scoopy") ||
    lower.includes("stylo") ||
    lower.includes("supra") ||
    lower.includes("cbr") ||
    lower.includes("cb150") ||
    lower.includes("crf")
  ) {
    return "AHM (Resmi Honda)";
  }
  if (
    lower.includes("yamaha") ||
    lower.includes("nmax") ||
    lower.includes("aerox") ||
    lower.includes("lexi") ||
    lower.includes("xmax") ||
    lower.includes("fazzio") ||
    lower.includes("filano") ||
    lower.includes("mio") ||
    lower.includes("r15") ||
    lower.includes("vixion") ||
    lower.includes("xsr") ||
    lower.includes("wr155") ||
    lower.includes("jupiter") ||
    lower.includes("mx king")
  ) {
    return "YGP (Resmi Yamaha)";
  }
  if (
    lower.includes("suzuki") ||
    lower.includes("satria") ||
    lower.includes("gsx") ||
    lower.includes("nex") ||
    lower.includes("burgman")
  ) {
    return "SGP (Resmi Suzuki)";
  }
  if (
    lower.includes("kawasaki") ||
    lower.includes("ninja") ||
    lower.includes("klx") ||
    lower.includes("w175") ||
    lower.includes("d-tracker")
  ) {
    return "KGP (Resmi Kawasaki)";
  }
  if (lower.includes("vespa") || lower.includes("piaggio")) {
    return "Piaggio / Vespa Original";
  }
  return null;
}

export function getComponentKnowledge(
  name: string,
  vehicleBrandOrName?: string
): ComponentKnowledge {
  const result = lookupComponentKnowledge(name);
  const oemLabel = detectOemLabel(vehicleBrandOrName);
  if (!oemLabel) return result;
  return {
    ...result,
    recommendedBrands: {
      ...result.recommendedBrands,
      oem: result.recommendedBrands.oem.map((b) =>
        b.includes("AHM / YGP") ? oemLabel : b
      ),
    },
  };
}

function lookupComponentKnowledge(name: string): ComponentKnowledge {
  const lower = name.toLowerCase();

  // 1. Pelumas & Cairan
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
      recommendedBrands: {
        oem: ["Yamalube 2T", "Idemitsu 2T", "Kawasaki 2T"],
        aftermarketDaily: ["Pertamina Mesran 2T", "Evalube 2T Pro", "Castrol Activ 2T"],
        performanceOrTouring: ["Motul 510 2T", "IPONE R2000", "Castrol Power1 2T"],
      },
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
      recommendedBrands: {
        oem: ["Kawasaki Genuine Oil", "Yamalube 4T", "SGP Gear Oil"],
        aftermarketDaily: ["Shell Advance AX7", "Pertamina Enduro 4T", "Federal Racing"],
        performanceOrTouring: ["Motul Transoil Expert", "IPONE Box 2"],
      },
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
      recommendedBrands: {
        oem: ["Alva / Gesits OEM Gear Oil"],
        aftermarketDaily: ["Pertamina Rored EPA 80W-90", "Shell Spirax S2"],
        performanceOrTouring: ["Motul Gear 300 75W-90"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP / Piaggio"],
        aftermarketDaily: ["Aspira", "Denso", "Indoparts"],
        performanceOrTouring: ["K&N Oil Filter", "Sakura Racing"],
      },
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
      recommendedBrands: {
        oem: ["AHM Oil MPX/SPX", "Yamalube Matic/Sport", "Ecstar", "KGO"],
        aftermarketDaily: ["Shell Advance AX7", "Federal Matic/Racing", "Pertamina Enduro"],
        performanceOrTouring: ["Motul 5100/7100/Scooter", "X-TEN Ester", "IPONE"],
      },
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
      recommendedBrands: {
        oem: ["AHM Transmission Gear Oil", "Yamalube Gear Oil", "Piaggio 80W-90"],
        aftermarketDaily: ["Shell Advance Scooter Gear", "Federal Gear Oil", "Pertamina Enduro Gear"],
        performanceOrTouring: ["Motul Scooter Gear Plus"],
      },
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
      recommendedBrands: {
        oem: ["AHM Pre-Mix Coolant", "Yamacoolant", "Ecstar Coolant"],
        aftermarketDaily: ["Prestone Ready to Use", "Top 1 Power Coolant", "Master Radiator Coolant"],
        performanceOrTouring: ["Motul Motocool Expert", "Engine Ice"],
      },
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
      recommendedBrands: {
        oem: ["Honda Brake Fluid DOT 3/4", "Yamaha Brake Fluid DOT 4"],
        aftermarketDaily: ["Prestone DOT 3/4", "Jumbo DOT 3/4"],
        performanceOrTouring: ["Motul DOT 5.1", "Brembo DOT 4"],
      },
    };
  }
  if (lower.includes("seal") && lower.includes("sokbreker")) {
    return {
      mainFunction:
        "Menahan oli sokbreker tetap di dalam tabung fork dan mencegah debu/air masuk menggores as shock.",
      physicalCheck:
        "Periksa bibir karet seal debu di tabung bawah; retak rambut atau rembesan oli menandakan seal harus diganti.",
      wearSymptoms:
        "As sokbreker depan selalu basah oli dan debu menempel pekat, serta suspensi terasa memantul liar.",
      oemTips:
        "Periksa as inner tube dari baret atau karat; as yang baret akan merusak seal baru dalam hitungan minggu.",
      estimatedCostRange: "Rp 75.000 – Rp 140.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP", "NOK Corteco"],
        aftermarketDaily: ["Aspira", "Federal Parts", "ARS"],
        performanceOrTouring: ["SKF Fork Seal", "Ariete"],
      },
    };
  }
  if (lower.includes("oli sokbreker") || lower.includes("fork oil")) {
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
      recommendedBrands: {
        oem: ["Honda SS-8 / Cushion Oil", "Yamaha Fork Oil G-10"],
        aftermarketDaily: ["Jumbo Shock Oil", "Petronas Fork Oil"],
        performanceOrTouring: ["Motul Fork Oil 10W/15W", "IPONE Fork 10"],
      },
    };
  }

  // 2. Sistem CVT (Matic)
  if (lower.includes("piece slide") || lower.includes("slider roller")) {
    return {
      mainFunction:
        "Menjaga gerakan tutup rumah roller (ramp plate) tetap presisi dan tidak beradu logam dengan rumah roller.",
      physicalCheck:
        "Goyangkan tutup rumah roller saat servis CVT; jika kocak/longgar, piece slide plastik sudah aus.",
      wearSymptoms:
        "Muncul suara 'klotok-klotok' halus dari area CVT depan saat mesin langsam (idle).",
      oemTips:
        "Selalu ganti 3 pcs piece slide sekaligus setiap 2 kali servis CVT agar rumah roller tidak termakan.",
      estimatedCostRange: "Rp 20.000 – Rp 40.000",
      recommendedBrands: {
        oem: ["AHM / YGP / Piaggio"],
        aftermarketDaily: ["Aspira", "Federal Parts"],
        performanceOrTouring: ["Daytona", "Dr. Pulley"],
      },
    };
  }
  if (lower.includes("mangkok") && lower.includes("ganda")) {
    return {
      mainFunction:
        "Menjadi bidang gesek bagi kampas ganda untuk menyalurkan tenaga dari puli belakang ke as roda.",
      physicalCheck:
        "Raba permukaan dalam mangkok kopling; cek apakah ada alur bergelombang atau warna kebiruan akibat overheat.",
      wearSymptoms:
        "Motor bergetar keras (gredek) saat angkatan awal meski kampas ganda baru saja dibersihkan.",
      oemTips:
        "Hindari menahan gas dengan rem saat berhenti di tanjakan karena mempercepat mangkok ganda melengkung/biru.",
      estimatedCostRange: "Rp 145.000 – Rp 260.000",
      recommendedBrands: {
        oem: ["AHM / YGP / Piaggio"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["Daytona", "SRP / TDR"],
      },
    };
  }
  if (lower.includes("kampas ganda")) {
    return {
      mainFunction:
        "Menghubungkan putaran puli belakang ke mangkok kopling CVT saat motor mulai berakselerasi.",
      physicalCheck:
        "Saat boks CVT dibuka, cek ketebalan tapak kampas ganda (minimal 1,5 mm) dan cek kondisi 3 per sentrifugal.",
      wearSymptoms:
        "Gredek parah saat angkatan awal, selip saat menanjak, atau bau gosong dari area CVT.",
      oemTips:
        "Ganti per sentrifugal bersamaan bila sudah lemah agar bukaan kampas ganda serentak di RPM ideal.",
      estimatedCostRange: "Rp 180.000 – Rp 320.000",
      recommendedBrands: {
        oem: ["AHM / YGP / FCC"],
        aftermarketDaily: ["Aspira", "Federal Parts"],
        performanceOrTouring: ["Daytona Carbon", "Elig", "KTC Kytaco"],
      },
    };
  }
  if (lower.includes("per cvt") || lower.includes("seal puli")) {
    return {
      mainFunction:
        "Menjaga tekanan jepitan puli belakang terhadap V-belt serta mencegah gemuk CVT bocor ke area kampas.",
      physicalCheck:
        "Periksa bagian dalam puli belakang dari rembesan gemuk (grease) dan ukur panjang bebas per CVT.",
      wearSymptoms:
        "V-belt selip saat akselerasi mendadak atau tarikan atas terasa ngempos dan lambat kembali ke rasio rendah.",
      oemTips:
        "Selalu ganti O-ring dan oil seal puli belakang saat servis besar CVT agar gemuk tidak mengotori mangkok ganda.",
      estimatedCostRange: "Rp 85.000 – Rp 150.000",
      recommendedBrands: {
        oem: ["AHM / YGP / NOK"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["Daytona 1000/1500 RPM", "TDR"],
      },
    };
  }
  if (lower.includes("roller")) {
    return {
      mainFunction:
        "Mengatur bukaan puli depan berdasarkan gaya sentrifugal putaran mesin untuk akselerasi dan top speed.",
      physicalCheck:
        "Keluarkan seluruh 6 butir roller saat servis CVT dan cek apakah permukaannya peyang/rata di satu sisi.",
      wearSymptoms:
        "Tarikan tersendat di kecepatan menengah, suara berisik dari CVT depan, dan top speed menurun.",
      oemTips:
        "Gunakan bobot gramasi roller standar pabrikan agar konsumsi BBM dan akselerasi tetap seimbang.",
      estimatedCostRange: "Rp 60.000 – Rp 125.000",
      recommendedBrands: {
        oem: ["AHM / YGP / Piaggio"],
        aftermarketDaily: ["Aspira", "Federal Parts"],
        performanceOrTouring: ["Dr. Pulley Sliding", "Daytona Superstock", "TDR"],
      },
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
      recommendedBrands: {
        oem: ["Alva / Gesits / United OEM Belt"],
        aftermarketDaily: ["Gates PowerGrip", "Bando"],
        performanceOrTouring: ["Gates Carbon Drive"],
      },
    };
  }
  if (lower.includes("v-belt")) {
    return {
      mainFunction:
        "Menyalurkan tenaga mesin ke roda belakang secara halus dengan rasio variabel.",
      physicalCheck:
        "Tekuk V-belt ke arah luar saat servis CVT untuk melihat retakan rambut di sela gerigi dan cek lebar sabuk.",
      wearSymptoms:
        "Top speed turun, akselerasi lambat, bunyi berdecit, atau risiko putus di jalan.",
      oemTips:
        "Jangan pernah menunda penggantian V-belt yang sudah retak di pangkal gigi karena putus mendadak dapat mengunci roda.",
      estimatedCostRange: "Rp 135.000 – Rp 250.000",
      recommendedBrands: {
        oem: ["AHM / YGP", "Bando"],
        aftermarketDaily: ["Aspira", "Federal Parts"],
        performanceOrTouring: ["Gates Powerlink", "Daytona Ultra Drive", "Mitsuboshi"],
      },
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
      recommendedBrands: {
        oem: ["AHM CVT Grease", "Yamalube CVT Grease"],
        aftermarketDaily: ["Top 1 Hi-Temp Grease", "Rexco Brake/Parts Cleaner"],
        performanceOrTouring: ["Motul Tech Grease 300"],
      },
    };
  }

  // 3. Kopling & Rantai (Manual)
  if (lower.includes("karet tromol") || lower.includes("damper gir")) {
    return {
      mainFunction:
        "Meredam hentakan torsi antara nap gir belakang dan rumah tromol velg saat akselerasi dan engine brake.",
      physicalCheck:
        "Pegang gir belakang dan coba putar maju-mundur terhadap velg; jika ada jeda oblak, karet tromol sudah kempes.",
      wearSymptoms:
        "Bunyi 'jedug' saat pindah gigi atau melepas kopling, serta rantai lebih cepat kendur.",
      oemTips:
        "Ganti karet tromol sekaligus saat mengganti rantai & gir set agar umur gir baru lebih awet.",
      estimatedCostRange: "Rp 35.000 – Rp 70.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Indoparts", "Federal Parts"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP", "DID Japan"],
        aftermarketDaily: ["Indoparts", "Aspira"],
        performanceOrTouring: ["DID Silent Chain", "Takegawa"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Indoparts", "Aspira", "Federal Parts"],
        performanceOrTouring: ["SSS", "DID O-Ring", "RK Takasago"],
      },
    };
  }
  if (lower.includes("kabel")) {
    return {
      mainFunction:
        "Menghubungkan gerakan tangan pada tuas gas, kopling, atau rem ke komponen mekanis mesin/roda.",
      physicalCheck:
        "Tarik tuas gas/kopling sambil belokkan setang penuh ke kiri dan kanan; pastikan tarikan tetap ringan dan langsung kembali.",
      wearSymptoms:
        "Tuas terasa seret/berat, serat kawat mulai putus di ujung nepel, atau gas tersangkut saat diputar.",
      oemTips:
        "Lumasi selongsong kabel dengan pelumas silikon/oli tipis dan segera ganti bila ada satu helai kawat terurai.",
      estimatedCostRange: "Rp 55.000 – Rp 120.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Indoparts", "Federal Parts"],
        performanceOrTouring: ["TDR", "Accossato"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP", "FCC"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["Daytona", "BRT", "Elig"],
      },
    };
  }

  // 4. Mesin Internal & Katup
  if (lower.includes("paking") || lower.includes("tutup klep")) {
    return {
      mainFunction:
        "Merapatkan celah antara kepala silinder dan tutup klep agar uap serta cipratan oli tidak merembes keluar.",
      physicalCheck:
        "Raba bagian atas kepala silinder di sekitar busi dan tutup klep; pastikan kering dan bebas rembesan oli hitam.",
      wearSymptoms:
        "Mesin bagian atas terlihat basah berminyak yang ditempeli debu jalanan dan bau oli terbakar saat mesin panas.",
      oemTips:
        "Ganti karet paking tutup klep saat karet sudah mengeras/gepeng ketika melakukan servis setel klep.",
      estimatedCostRange: "Rp 35.000 – Rp 75.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Fuboru", "Aspira", "Indoparts"],
      },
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
      recommendedBrands: {
        oem: ["Penyetelan Jasa Bengkel Resmi / Umum"],
        aftermarketDaily: ["Feeler Gauge Presisi (Tekiro / Lippro)"],
      },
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
      recommendedBrands: {
        oem: ["KGP Super KIPS Parts", "YGP YPVS Parts"],
        aftermarketDaily: ["Carb / Carbon Cleaner (Rexco / STP)"],
      },
    };
  }

  // 5. Bahan Bakar, Intake & Pengapian
  if (lower.includes("cop busi") || lower.includes("koil")) {
    return {
      mainFunction:
        "Menaikkan tegangan listrik menuju ribuan volt dan menyalurkannya ke busi secara kedap air.",
      physicalCheck:
        "Periksa karet pelindung cop busi dari retakan atau longgar saat ditekan ke kepala busi.",
      wearSymptoms:
        "Mesin brebet atau mati mendadak saat melewati genangan air / hujan deras.",
      oemTips:
        "Pastikan nilai hambatan (resistor) cop busi sesuai standar agar ECU/CDI injeksi tidak mengalami gangguan sinyal.",
      estimatedCostRange: "Rp 95.000 – Rp 210.000",
      recommendedBrands: {
        oem: ["AHM / YGP / Denso / Mitsubishi Electric"],
        aftermarketDaily: ["NGK Resistor Cap", "Aspira", "Indoparts"],
        performanceOrTouring: ["BRT Super Ignition", "Kawahara"],
      },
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
      recommendedBrands: {
        oem: ["NGK", "Denso"],
        aftermarketDaily: ["NGK G-Power Platinum", "Denso U-Groove", "Champion"],
        performanceOrTouring: ["NGK Iridium IX", "Denso Iridium Power"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Federal Parts", "Indoparts"],
        performanceOrTouring: ["Ferrox Stainless", "Proper Racing Line"],
      },
    };
  }
  if (lower.includes("filter bensin") || lower.includes("strainer")) {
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Indoparts", "Denso"],
      },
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
      recommendedBrands: {
        oem: ["Servis Injeksi Resmi (AHASS / Yamaha / Suzuki)"],
        aftermarketDaily: ["3M Throttle Body Cleaner", "STP Fuel Injector Cleaner"],
      },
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
      recommendedBrands: {
        oem: ["Keihin", "Mikuni"],
        aftermarketDaily: ["Carb Cleaner (Rexco / Megacools)", "Repair Kit Napco"],
      },
    };
  }

  // 6. Pengereman & Kaki-Kaki
  if (lower.includes("seal kaliper") || lower.includes("master rem")) {
    return {
      mainFunction:
        "Menjaga tekanan hidrolik di dalam kaliper dan master rem serta mencegah kebocoran minyak rem.",
      physicalCheck:
        "Cek area bawah tuas master rem dan piston kaliper; pastikan tidak ada rembesan minyak rem yang merusak cat.",
      wearSymptoms:
        "Tuas rem lambat kembali setelah ditekan, roda terasa seret, atau tuas perlahan amblas saat ditahan.",
      oemTips:
        "Gunakan grease khusus kaliper (silicone/rubber grease) pada pin slider saat mengganti seal kaliper.",
      estimatedCostRange: "Rp 85.000 – Rp 140.000",
      recommendedBrands: {
        oem: ["Nissin", "AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["Brembo Seal Kit", "RCB"],
      },
    };
  }
  if (lower.includes("piringan") || lower.includes("cakram") || lower.includes("rotor")) {
    return {
      mainFunction:
        "Menjadi media gesek kampas rem untuk mengubah energi kinetik roda menjadi panas secara stabil.",
      physicalCheck:
        "Raba permukaan piringan cakram dengan jari saat dingin; jika sudah cekung dalam atau tebal di bawah batas MIN THK, wajib ganti.",
      wearSymptoms:
        "Tuas rem bergetar berdenyut saat mengerem di kecepatan tinggi atau kampas rem baru cepat habis sebelah.",
      oemTips:
        "Selalu pasang baut cakram dengan lem ulir (threadlocker) dan kencangkan menyilang agar piringan tidak oleng.",
      estimatedCostRange: "Rp 165.000 – Rp 320.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP", "Sunstar"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["TDR Floating", "PSM", "Brembo Oro"],
      },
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
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP", "Nissin"],
        aftermarketDaily: ["Aspira", "Federal Parts", "Indoparts"],
        performanceOrTouring: ["Elig Ceramic", "Bendix General CT"],
      },
    };
  }
  if (lower.includes("pentil")) {
    return {
      mainFunction:
        "Menjaga tekanan udara di dalam ban tetap kedap dan menjadi katup pengisian angin.",
      physicalCheck:
        "Oleskan sedikit air sabun di pangkal karet pentil dan ujung tutupnya; gelembung kecil menandakan kebocoran halus.",
      wearSymptoms:
        "Tekanan ban sering turun sendiri dalam 2–3 hari padahal telapak ban tidak bocor paku.",
      oemTips:
        "Ganti pentil tubeless karet setiap kali mengganti ban baru karena karet pangkal pentil mudah getas oleh panas jalan.",
      estimatedCostRange: "Rp 20.000 – Rp 45.000",
      recommendedBrands: {
        oem: ["IRC", "Federal"],
        aftermarketDaily: ["FDR", "Aspira", "Swallow"],
        performanceOrTouring: ["Pentil Besi L-90 CNC (Brembo / KTC)"],
      },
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
      recommendedBrands: {
        oem: ["IRC", "Federal"],
        aftermarketDaily: ["FDR", "Aspira Premio", "Corsa"],
        performanceOrTouring: ["Maxxis Victra ST", "Michelin Pilot Street", "Pirelli Diablo", "Bridgestone Battlax"],
      },
    };
  }
  if (lower.includes("komstir")) {
    return {
      mainFunction:
        "Menjaga kemudi setang berbelok mulus dan menopang beban poros kemudi depan.",
      physicalCheck:
        "Standar tengah motor lalu goyang garpu depan maju-mundur dan putar setang perlahan apakah ada jeda/macet di tengah.",
      wearSymptoms:
        "Setang terasa berat atau 'nyangkut' di posisi lurus, dan bunyi 'gluduk' saat mengerem di jalan berlubang.",
      oemTips:
        "Lumasi mangkok pelor komstir dengan gemuk lithium dan setel mur pengunci agar tidak terlalu kencang maupun kendor.",
      estimatedCostRange: "Rp 110.000 – Rp 210.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Federal Parts", "Indoparts"],
        performanceOrTouring: ["Faito Steering Cone", "Bambu / Tapered Bearing"],
      },
    };
  }
  if (lower.includes("bearing roda")) {
    return {
      mainFunction:
        "Memastikan putaran as roda depan dan belakang selalu licin, senyap, dan bebas goyang.",
      physicalCheck:
        "Standar tengah motor, pegang ban bagian atas-bawah lalu goyangkan ke kiri-kanan; jika oblak, bearing roda aus.",
      wearSymptoms:
        "Motor terasa goyang/ngayun saat menikung dan muncul suara dengungan kasar dari as roda.",
      oemTips:
        "Pilih bearing tipe tertutup karet dua sisi (2RS) agar air hujan dan debu tidak cepat mencuci gemuk di dalamnya.",
      estimatedCostRange: "Rp 75.000 – Rp 140.000",
      recommendedBrands: {
        oem: ["NTN", "NSK", "Koyo"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["SKF Enduro 2RS", "Faito S720"],
      },
    };
  }
  if (lower.includes("bushing") || lower.includes("mounting")) {
    return {
      mainFunction:
        "Meredam getaran mesin dan menjaga kelurusan posisi rangka terhadap lengan ayun/roda belakang.",
      physicalCheck:
        "Periksa karet engine mounting atau bushing swingarm dari keretakan atau posisi roda belakang yang miring saat dibebani.",
      wearSymptoms:
        "Getaran mesin terasa keras hingga ke dek/stang dan bagian belakang terasa membuang saat melewati sambungan aspal.",
      oemTips:
        "Ganti sepasang kiri-kanan bersamaan agar posisi roda belakang kembali lurus sempurna.",
      estimatedCostRange: "Rp 95.000 – Rp 175.000",
      recommendedBrands: {
        oem: ["AHM / YGP / SGP / KGP"],
        aftermarketDaily: ["Aspira", "Indoparts"],
        performanceOrTouring: ["Polyurethane (PU) Bushing"],
      },
    };
  }

  // 7. Kelistrikan & EV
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
      recommendedBrands: {
        oem: ["Servis Resmi EV (Alva / Polytron / Gesits / Honda)"],
        aftermarketDaily: ["Contact Cleaner Elektronik (WD-40 Specialist)"],
      },
    };
  }
  if (lower.includes("kiprok") || lower.includes("spul")) {
    return {
      mainFunction:
        "Menghasilkan arus listrik AC dari putaran mesin (spul) dan menstabilkannya menjadi DC (kiprok) untuk mengisi aki.",
      physicalCheck:
        "Ukur voltase aki saat mesin hidup pada 4.000 RPM (ideal 13,8V–14,6V) dan cek soket kiprok dari tanda gosong.",
      wearSymptoms:
        "Aki baru cepat tekor dalam beberapa hari, lampu utama berkedip redup-terang, atau bohlam sering putus.",
      oemTips:
        "Pastikan soket kabel kiprok bersih dari kerak hijau dan kencang agar tidak terjadi resistansi panas.",
      estimatedCostRange: "Rp 50.000 (Cek) – Rp 280.000",
      recommendedBrands: {
        oem: ["AHM / YGP / Shindengen / Denso"],
        aftermarketDaily: ["Fukuyama", "Aspira", "Indoparts"],
        performanceOrTouring: ["BRT Regulator / Kiprok Fullwave"],
      },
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
      recommendedBrands: {
        oem: ["GS Astra", "Yuasa"],
        aftermarketDaily: ["Indobattery", "Aspira", "Furukawa"],
        performanceOrTouring: ["Motobatt AGM", "Motobatt Gel"],
      },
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
    recommendedBrands: {
      oem: ["AHM / YGP / SGP / KGP"],
      aftermarketDaily: ["Aspira", "Federal Parts", "Indoparts"],
    },
  };
}
