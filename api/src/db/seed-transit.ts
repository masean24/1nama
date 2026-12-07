import type { TitikTransitRow } from "./schema.js";

/** Titik transportasi umum terdekat per kantor (GTFS TransJakarta & OSM), disinkronkan dari web/lib/data/transit-kantor.json. */
export const SEED_TRANSIT: Record<string, TitikTransitRow[]> = {
  "jakarta-timur-dukcapil": [
    {
      "nama": "Polsek Duren Sawit",
      "moda": "transjakarta",
      "rute": [
        "7P",
        "JAK.84"
      ],
      "lokasi": {
        "lat": -6.24784,
        "lng": 106.91726
      },
      "jarakM": 20
    },
    {
      "nama": "Embun Pagi Islamic School",
      "moda": "transjakarta",
      "rute": [
        "7P",
        "JAK.84"
      ],
      "lokasi": {
        "lat": -6.24771,
        "lng": 106.91892
      },
      "jarakM": 164
    },
    {
      "nama": "Sbr. Komplek Dolog Jaya",
      "moda": "transjakarta",
      "rute": [
        "7P",
        "JAK.35",
        "JAK.84"
      ],
      "lokasi": {
        "lat": -6.24811,
        "lng": 106.91592
      },
      "jarakM": 171
    }
  ],
  "jakarta-timur-sekolah": [
    {
      "nama": "Walikota Jakarta Timur 2",
      "moda": "transjakarta",
      "rute": [
        "11",
        "11B",
        "11C",
        "11D",
        "11M",
        "11P"
      ],
      "lokasi": {
        "lat": -6.21272,
        "lng": 106.94472
      },
      "jarakM": 143
    },
    {
      "nama": "Jln. Dr. Sumarno",
      "moda": "transjakarta",
      "rute": [
        "11B",
        "11C",
        "11P",
        "JAK.100"
      ],
      "lokasi": {
        "lat": -6.21232,
        "lng": 106.94333
      },
      "jarakM": 243
    },
    {
      "nama": "Stasiun Klender Baru",
      "moda": "krl",
      "rute": [
        "KRL Cikarang"
      ],
      "lokasi": {
        "lat": -6.21763,
        "lng": 106.94013
      },
      "jarakM": 648
    }
  ],
  "jakarta-timur-pn": [
    {
      "nama": "Pengadilan Negeri Jaktim 1",
      "moda": "transjakarta",
      "rute": [
        "11B",
        "11C",
        "11P",
        "11R",
        "JAK.100"
      ],
      "lokasi": {
        "lat": -6.21225,
        "lng": 106.9404
      },
      "jarakM": 78
    },
    {
      "nama": "Mikro PKL Penggilingan",
      "moda": "transjakarta",
      "rute": [
        "JAK.100"
      ],
      "lokasi": {
        "lat": -6.21076,
        "lng": 106.93966
      },
      "jarakM": 112
    },
    {
      "nama": "Stasiun Klender Baru",
      "moda": "krl",
      "rute": [
        "KRL Cikarang"
      ],
      "lokasi": {
        "lat": -6.21763,
        "lng": 106.94013
      },
      "jarakM": 674
    }
  ],
  "jakarta-timur-bpjs": [
    {
      "nama": "Sbr. Sekolah Diponegoro 1",
      "moda": "transjakarta",
      "rute": [
        "JAK.87"
      ],
      "lokasi": {
        "lat": -6.1956,
        "lng": 106.88345
      },
      "jarakM": 121
    },
    {
      "nama": "Sunan Giri 2",
      "moda": "transjakarta",
      "rute": [
        "4C",
        "4K"
      ],
      "lokasi": {
        "lat": -6.19346,
        "lng": 106.88367
      },
      "jarakM": 121
    },
    {
      "nama": "Stasiun Rawamangun",
      "moda": "lrt",
      "rute": [
        "LRT Jakarta"
      ],
      "lokasi": {
        "lat": -6.19314,
        "lng": 106.88251
      },
      "jarakM": 208
    }
  ],
  "jakarta-selatan-dukcapil": [
    {
      "nama": "KH Ahmad Dahlan",
      "moda": "transjakarta",
      "rute": [
        "S21"
      ],
      "lokasi": {
        "lat": -6.24709,
        "lng": 106.79194
      },
      "jarakM": 155
    },
    {
      "nama": "Antena III",
      "moda": "transjakarta",
      "rute": [
        "1Q",
        "8E",
        "JAK.93",
        "S21"
      ],
      "lokasi": {
        "lat": -6.25013,
        "lng": 106.79176
      },
      "jarakM": 249
    },
    {
      "nama": "Stasiun Blok M BCA",
      "moda": "mrt",
      "rute": [
        "MRT Utara–Selatan"
      ],
      "lokasi": {
        "lat": -6.2444,
        "lng": 106.79814
      },
      "jarakM": 720
    }
  ],
  "jakarta-selatan-sekolah": [
    {
      "nama": "Kantor Walikota Jaksel",
      "moda": "transjakarta",
      "rute": [
        "6N"
      ],
      "lokasi": {
        "lat": -6.24915,
        "lng": 106.80791
      },
      "jarakM": 145
    },
    {
      "nama": "Simpang Dharmawangsa Raya",
      "moda": "transjakarta",
      "rute": [
        "6N"
      ],
      "lokasi": {
        "lat": -6.24844,
        "lng": 106.80631
      },
      "jarakM": 171
    },
    {
      "nama": "Stasiun Blok M BCA",
      "moda": "mrt",
      "rute": [
        "MRT Utara–Selatan"
      ],
      "lokasi": {
        "lat": -6.2444,
        "lng": 106.79814
      },
      "jarakM": 1128
    }
  ],
  "jakarta-selatan-pn": [
    {
      "nama": "Pengadilan Negeri Jaksel 1",
      "moda": "transjakarta",
      "rute": [
        "5N",
        "6N"
      ],
      "lokasi": {
        "lat": -6.28167,
        "lng": 106.81949
      },
      "jarakM": 12
    },
    {
      "nama": "Komplek Polri Ragunan",
      "moda": "transjakarta",
      "rute": [
        "5N",
        "6N"
      ],
      "lokasi": {
        "lat": -6.28315,
        "lng": 106.81929
      },
      "jarakM": 154
    },
    {
      "nama": "Arsip Nasional RI 1",
      "moda": "transjakarta",
      "rute": [
        "5N",
        "6N",
        "JAK.95"
      ],
      "lokasi": {
        "lat": -6.27944,
        "lng": 106.81987
      },
      "jarakM": 264
    }
  ],
  "jakarta-selatan-bpjs": [
    {
      "nama": "BPJS Jaksel",
      "moda": "transjakarta",
      "rute": [
        "JAK.18"
      ],
      "lokasi": {
        "lat": -6.24968,
        "lng": 106.84318
      },
      "jarakM": 22
    },
    {
      "nama": "Perdatam",
      "moda": "transjakarta",
      "rute": [
        "4B",
        "9D",
        "JAK.18"
      ],
      "lokasi": {
        "lat": -6.2495,
        "lng": 106.84284
      },
      "jarakM": 41
    },
    {
      "nama": "Stasiun Pancoran",
      "moda": "lrt",
      "rute": [
        "LRT Jabodebek"
      ],
      "lokasi": {
        "lat": -6.24214,
        "lng": 106.83851
      },
      "jarakM": 968
    }
  ],
  "jakarta-selatan-mpp": [
    {
      "nama": "Kedubes Malaysia",
      "moda": "transjakarta",
      "rute": [
        "6P",
        "B14",
        "D31"
      ],
      "lokasi": {
        "lat": -6.22384,
        "lng": 106.83259
      },
      "jarakM": 178
    },
    {
      "nama": "Kuningan 18",
      "moda": "transjakarta",
      "rute": [
        "5F",
        "6D",
        "6K",
        "JAK.48A"
      ],
      "lokasi": {
        "lat": -6.22524,
        "lng": 106.83015
      },
      "jarakM": 205
    },
    {
      "nama": "Stasiun Rasuna Said",
      "moda": "lrt",
      "rute": [
        "LRT Jabodebek"
      ],
      "lokasi": {
        "lat": -6.22138,
        "lng": 106.83226
      },
      "jarakM": 283
    }
  ],
  "jakarta-pusat-dukcapil": [
    {
      "nama": "SMK Jakpus 1",
      "moda": "transjakarta",
      "rute": [
        "JAK.10"
      ],
      "lokasi": {
        "lat": -6.17571,
        "lng": 106.81961
      },
      "jarakM": 290
    },
    {
      "nama": "Jln. Tanah Abang I",
      "moda": "transjakarta",
      "rute": [
        "JAK.10"
      ],
      "lokasi": {
        "lat": -6.17343,
        "lng": 106.8214
      },
      "jarakM": 292
    },
    {
      "nama": "Stasiun Gambir",
      "moda": "krl",
      "rute": [
        "KRL Bogor",
        "KA Jarak Jauh"
      ],
      "lokasi": {
        "lat": -6.17665,
        "lng": 106.83063
      },
      "jarakM": 1365
    }
  ],
  "jakarta-pusat-sekolah": [
    {
      "nama": "SMK Jakpus 1",
      "moda": "transjakarta",
      "rute": [
        "JAK.10"
      ],
      "lokasi": {
        "lat": -6.17571,
        "lng": 106.81961
      },
      "jarakM": 275
    },
    {
      "nama": "Jln. Tanah Abang II",
      "moda": "transjakarta",
      "rute": [
        "JAK.10"
      ],
      "lokasi": {
        "lat": -6.17553,
        "lng": 106.82046
      },
      "jarakM": 316
    },
    {
      "nama": "Stasiun Gambir",
      "moda": "krl",
      "rute": [
        "KRL Bogor",
        "KA Jarak Jauh"
      ],
      "lokasi": {
        "lat": -6.17665,
        "lng": 106.83063
      },
      "jarakM": 1394
    }
  ],
  "jakarta-pusat-pn": [
    {
      "nama": "Hotel Borobudur 2",
      "moda": "transjakarta",
      "rute": [
        "12B",
        "JAK.24"
      ],
      "lokasi": {
        "lat": -6.15965,
        "lng": 106.83912
      },
      "jarakM": 55
    },
    {
      "nama": "Ruko Bungur Besar",
      "moda": "transjakarta",
      "rute": [
        "12B",
        "JAK.24"
      ],
      "lokasi": {
        "lat": -6.16132,
        "lng": 106.83979
      },
      "jarakM": 167
    },
    {
      "nama": "Stasiun Kemayoran",
      "moda": "krl",
      "rute": [
        "KRL Cikarang"
      ],
      "lokasi": {
        "lat": -6.16143,
        "lng": 106.84145
      },
      "jarakM": 317
    }
  ],
  "jakarta-pusat-bpjs": [
    {
      "nama": "Masjid Jami Matraman",
      "moda": "transjakarta",
      "rute": [
        "4C",
        "5M"
      ],
      "lokasi": {
        "lat": -6.20184,
        "lng": 106.85085
      },
      "jarakM": 37
    },
    {
      "nama": "Simpang Matraman 2",
      "moda": "transjakarta",
      "rute": [
        "4C",
        "5M"
      ],
      "lokasi": {
        "lat": -6.2016,
        "lng": 106.85144
      },
      "jarakM": 98
    },
    {
      "nama": "Stasiun Manggarai",
      "moda": "krl",
      "rute": [
        "KRL Bogor",
        "KRL Cikarang"
      ],
      "lokasi": {
        "lat": -6.20989,
        "lng": 106.85023
      },
      "jarakM": 861
    }
  ],
  "jakarta-utara-dukcapil": [
    {
      "nama": "SMAN 13",
      "moda": "transjakarta",
      "rute": [
        "JAK.87"
      ],
      "lokasi": {
        "lat": -6.11748,
        "lng": 106.89346
      },
      "jarakM": 109
    },
    {
      "nama": "Walikota Jakarta Utara Arah Selatan",
      "moda": "transjakarta",
      "rute": [
        "7T",
        "10",
        "12"
      ],
      "lokasi": {
        "lat": -6.11887,
        "lng": 106.89344
      },
      "jarakM": 130
    },
    {
      "nama": "Plasa Telkom Jakut",
      "moda": "transjakarta",
      "rute": [
        "12F",
        "JAK.87"
      ],
      "lokasi": {
        "lat": -6.11776,
        "lng": 106.89298
      },
      "jarakM": 146
    }
  ],
  "jakarta-utara-sekolah": [
    {
      "nama": "Sbr. RS Mulyasari",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12962,
        "lng": 106.90613
      },
      "jarakM": 289
    },
    {
      "nama": "Jln. Bendungan Melayu",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12999,
        "lng": 106.90354
      },
      "jarakM": 499
    },
    {
      "nama": "Gg. H. Bakri",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12989,
        "lng": 106.90348
      },
      "jarakM": 509
    }
  ],
  "jakarta-utara-pn": [
    {
      "nama": "Pengadilan Negeri Jakut",
      "moda": "transjakarta",
      "rute": [
        "14B",
        "JAK.118",
        "JAK.77"
      ],
      "lokasi": {
        "lat": -6.12681,
        "lng": 106.85654
      },
      "jarakM": 43
    },
    {
      "nama": "Simpang Jln. Cemara",
      "moda": "transjakarta",
      "rute": [
        "JAK.77"
      ],
      "lokasi": {
        "lat": -6.12663,
        "lng": 106.85721
      },
      "jarakM": 59
    },
    {
      "nama": "Stasiun Jakarta International Stadium",
      "moda": "krl",
      "rute": [
        "KRL Tanjung Priok"
      ],
      "lokasi": {
        "lat": -6.12282,
        "lng": 106.86136
      },
      "jarakM": 683
    }
  ],
  "jakarta-utara-bpjs": [
    {
      "nama": "Sbr. RS Mulyasari",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12962,
        "lng": 106.90613
      },
      "jarakM": 132
    },
    {
      "nama": "Jln. Bendungan Melayu",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12999,
        "lng": 106.90354
      },
      "jarakM": 161
    },
    {
      "nama": "Gg. H. Bakri",
      "moda": "transjakarta",
      "rute": [
        "JAK.117"
      ],
      "lokasi": {
        "lat": -6.12989,
        "lng": 106.90348
      },
      "jarakM": 168
    }
  ],
  "jakarta-barat-dukcapil": [
    {
      "nama": "Sbr. SMPN 134",
      "moda": "transjakarta",
      "rute": [
        "JAK.51"
      ],
      "lokasi": {
        "lat": -6.19869,
        "lng": 106.7387
      },
      "jarakM": 194
    },
    {
      "nama": "Makam Serang 2",
      "moda": "transjakarta",
      "rute": [
        "JAK.51"
      ],
      "lokasi": {
        "lat": -6.19751,
        "lng": 106.73537
      },
      "jarakM": 197
    },
    {
      "nama": "Polsek Kembangan",
      "moda": "transjakarta",
      "rute": [
        "1M",
        "JAK.14",
        "JAK.51"
      ],
      "lokasi": {
        "lat": -6.19831,
        "lng": 106.73945
      },
      "jarakM": 266
    }
  ],
  "jakarta-barat-sekolah": [
    {
      "nama": "Kantor Walikota Jakbar 2",
      "moda": "transjakarta",
      "rute": [
        "3E"
      ],
      "lokasi": {
        "lat": -6.18485,
        "lng": 106.73705
      },
      "jarakM": 141
    },
    {
      "nama": "Kejaksaan Negeri Jakbar",
      "moda": "transjakarta",
      "rute": [
        "3E",
        "JAK.50"
      ],
      "lokasi": {
        "lat": -6.18465,
        "lng": 106.73731
      },
      "jarakM": 152
    },
    {
      "nama": "Jln. Puri Harum 1",
      "moda": "transjakarta",
      "rute": [
        "3E",
        "JAK.50"
      ],
      "lokasi": {
        "lat": -6.18733,
        "lng": 106.73816
      },
      "jarakM": 161
    }
  ],
  "jakarta-barat-pn": [
    {
      "nama": "Sekolah Ibu Pertiwi",
      "moda": "transjakarta",
      "rute": [
        "SH2"
      ],
      "lokasi": {
        "lat": -6.19427,
        "lng": 106.79763
      },
      "jarakM": 120
    },
    {
      "nama": "Sbr. SMPN 88",
      "moda": "transjakarta",
      "rute": [
        "JAK.53"
      ],
      "lokasi": {
        "lat": -6.19275,
        "lng": 106.79541
      },
      "jarakM": 278
    },
    {
      "nama": "Slipi Kemanggisan 2",
      "moda": "transjakarta",
      "rute": [
        "T11"
      ],
      "lokasi": {
        "lat": -6.19027,
        "lng": 106.79741
      },
      "jarakM": 332
    }
  ],
  "jakarta-barat-bpjs": [
    {
      "nama": "SDN Kelapa Dua 01",
      "moda": "transjakarta",
      "rute": [
        "JAK.56"
      ],
      "lokasi": {
        "lat": -6.20729,
        "lng": 106.76927
      },
      "jarakM": 39
    },
    {
      "nama": "Simpang Sasak I Panjang Arteri",
      "moda": "transjakarta",
      "rute": [
        "JAK.56"
      ],
      "lokasi": {
        "lat": -6.20678,
        "lng": 106.77019
      },
      "jarakM": 100
    },
    {
      "nama": "Kelapa Dua Sasak",
      "moda": "transjakarta",
      "rute": [
        "8",
        "JAK.53",
        "JAK.56"
      ],
      "lokasi": {
        "lat": -6.20556,
        "lng": 106.76949
      },
      "jarakM": 155
    }
  ]
};
