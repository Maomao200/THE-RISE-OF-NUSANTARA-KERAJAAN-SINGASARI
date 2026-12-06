import { AssessmentQuestion, LearningObjectiveId } from '../types/game';

export const DEFAULT_ASSESSMENT_DURATION_MINUTES = 15;
export const DEFAULT_OPEN_SESSION_CODE = 'SESI-MANDIRI';

/**
 * 20 Soal Pretest (Setara TP1-TP6) - Diberikan opsional sebelum Adegan 1 dibuka
 * Distribusi setara: TP1 (3), TP2 (3), TP3 (3), TP4 (4), TP5 (4), TP6 (3) = 20 soal
 */
export const PRETEST_QUESTIONS: AssessmentQuestion[] = [
  // TP1: Asal-Usul Ken Arok & Berdirinya Tumapel (3 soal)
  {
    id: 'pre_01',
    tpId: 'TP1',
    question: 'Siapakah penguasa (Akuwu) Tumapel sebelum Ken Arok mengambil alih kekuasaan dan mendirikan kerajaan baru?',
    options: ['Raja Kertajaya', 'Tunggul Ametung', 'Empu Gandring', 'Jayakatwang'],
    correctIndex: 1,
    explanation: 'Tunggul Ametung menjabat sebagai Akuwu Tumapel di bawah Kerajaan Kadiri sebelum digantikan oleh Ken Arok.',
  },
  {
    id: 'pre_02',
    tpId: 'TP1',
    question: 'Tokoh bijaksana yang mengalahkan Ken Arok di hutan lalu membimbingnya berubah menjadi pribadi yang baik adalah...',
    options: ['Pertapa Lohgawe', 'Aria Wiraraja', 'Lembu Ampal', 'Panji Tohjaya'],
    correctIndex: 0,
    explanation: 'Pertapa Lohgawe menyadarkan Ken Arok dan membawanya mengabdi sebagai pengawal di Tumapel.',
  },
  {
    id: 'pre_03',
    tpId: 'TP1',
    question: 'Pertempuran penentu pada tahun 1222 M antara pasukan Ken Arok dan Raja Kertajaya dari Kadiri berlangsung di...',
    options: ['Pelabuhan Tuban', 'Desa Ganter', 'Lembah Brantas', 'Hutan Tarik'],
    correctIndex: 1,
    explanation: 'Kemenangan Ken Arok di Desa Ganter (1222 M) mengakhiri kekuasaan Kadiri dan melahirkan Kerajaan Tumapel–Singasari.',
  },

  // TP2: Kisah Keris Empu Gandring & Konflik Takhta (3 soal)
  {
    id: 'pre_04',
    tpId: 'TP2',
    question: 'Bahan utama yang ditemukan Ken Arok jatuh dari langit malam untuk ditempa menjadi keris oleh Empu Gandring adalah...',
    options: ['Perunggu emas', 'Logam hitam meteor', 'Batu kapur putih', 'Kayu jati tua'],
    correctIndex: 1,
    explanation: 'Ken Arok menemukan logam hitam bercahaya dari langit saat berjaga malam dan membawanya ke bengkel Empu Gandring.',
  },
  {
    id: 'pre_05',
    tpId: 'TP2',
    question: 'Berapa lama waktu yang sudah berjalan ketika Ken Arok tidak sabar lalu merebut keris yang belum selesai dari Empu Gandring?',
    options: ['2 bulan', '5 bulan', '12 bulan', '24 bulan'],
    correctIndex: 1,
    explanation: 'Empu Gandring meminta waktu 1 tahun, tetapi baru 5 bulan Ken Arok tidak sabar dan merebut keris tersebut.',
  },
  {
    id: 'pre_06',
    tpId: 'TP2',
    question: 'Rekan Ken Arok yang suka memamerkan keris pusaka sehingga dituduh sebagai pembunuh Tunggul Ametung adalah...',
    options: ['Kebo Ijo', 'Pranaraja', 'Anusapati', 'Mahisa Cempaka'],
    correctIndex: 0,
    explanation: 'Ken Arok meminjamkan keris kepada Kebo Ijo yang suka pamer agar semua orang mengira Kebo Ijo pelakunya.',
  },

  // TP3: Garis Silsilah Dinasti Rajasa (3 soal)
  {
    id: 'pre_07',
    tpId: 'TP3',
    question: 'Nama dinasti atau wangsa yang didirikan oleh Ken Arok dan diteruskan hingga masa Majapahit adalah...',
    options: ['Wangsa Syailendra', 'Wangsa Sanjaya', 'Wangsa Rajasa', 'Wangsa Isyana'],
    correctIndex: 2,
    explanation: 'Ken Arok bergelar Sri Ranggah Rajasa sehingga keturunannya dikenal sebagai Wangsa Rajasa.',
  },
  {
    id: 'pre_08',
    tpId: 'TP3',
    question: 'Siapakah raja kedua Kerajaan Singasari yang naik takhta setelah wafatnya Ken Arok pada tahun 1227 M?',
    options: ['Panji Tohjaya', 'Anusapati', 'Ranggawuni', 'Kertanegara'],
    correctIndex: 1,
    explanation: 'Anusapati (putra Tunggul Ametung dan Ken Dedes) memerintah sebagai raja kedua Singasari pada 1227–1248 M.',
  },
  {
    id: 'pre_09',
    tpId: 'TP3',
    question: 'Setelah menggulingkan Panji Tohjaya pada tahun 1250 M, Ranggawuni naik takhta dengan gelar...',
    options: [
      'Sri Jaya Wisnuwardhana',
      'Sri Sanggramawijaya',
      'Akuwu Tumapel',
      'Maharaja Kertajaya',
    ],
    correctIndex: 0,
    explanation: 'Ranggawuni bergelar Sri Jaya Wisnuwardhana dan memerintah bersama sepupunya, Mahisa Cempaka.',
  },

  // TP4: Strategi Persatuan & Kehidupan Masyarakat (4 soal)
  {
    id: 'pre_10',
    tpId: 'TP4',
    question: 'Panglima prajurit yang awalnya diperintah mengejar Ranggawuni tetapi kemudian berbalik membela kebenaran adalah...',
    options: ['Lembu Ampal', 'Kebo Ijo', 'Empu Gandring', 'Tunggul Ametung'],
    correctIndex: 0,
    explanation: 'Lembu Ampal menyadari Ranggawunilah yang layak memimpin dan membantu menyatukan pengawal istana.',
  },
  {
    id: 'pre_11',
    tpId: 'TP4',
    question: 'Kegiatan perdagangan rakyat Kerajaan Singasari berjalan teratur mengikuti siklus hari pasar Jawa yang berjumlah...',
    options: ['3 hari pasaran', '5 hari pasaran', '10 hari pasaran', '14 hari pasaran'],
    correctIndex: 1,
    explanation: 'Masyarakat Singasari berdagang secara bergiliran mengikuti siklus lima hari pasaran (Legi, Pahing, Pon, Wage, Kliwon).',
  },
  {
    id: 'pre_12',
    tpId: 'TP4',
    question: 'Sungai besar di Jawa Timur yang lembahnya menjadi tulang punggung pertanian sawah Kerajaan Singasari adalah...',
    options: ['Sungai Musi', 'Sungai Kapuas', 'Sungai Brantas', 'Sungai Mahakam'],
    correctIndex: 2,
    explanation: 'Lembah Sungai Brantas menyediakan tanah subur dan jalur transportasi perahu dagang bagi rakyat Singasari.',
  },
  {
    id: 'pre_13',
    tpId: 'TP4',
    question: 'Ajaran kerukunan beragama yang memadukan unsur Hindu Siwa dan Buddha di Kerajaan Singasari disebut...',
    options: ['Animisme', 'Sinkretisme Siwa-Buddha', 'Dinamisme', 'Monoteisme'],
    correctIndex: 1,
    explanation: 'Sinkretisme Siwa-Buddha dipelopori pada masa Kertanegara untuk menjaga persatuan umat Hindu dan Buddha.',
  },

  // TP5: Peninggalan Sejarah & Koleksi Pusaka (4 soal)
  {
    id: 'pre_14',
    tpId: 'TP5',
    question: 'Candi di Malang yang dibangun untuk memuliakan (pendharmaan) Raja Anusapati adalah...',
    options: ['Candi Prambanan', 'Candi Borobudur', 'Candi Kidal', 'Candi Muara Takus'],
    correctIndex: 2,
    explanation: 'Candi Kidal dibangun sekitar 1248 M di Malang sebagai tempat pendharmaan Raja Anusapati.',
  },
  {
    id: 'pre_15',
    tpId: 'TP5',
    question: 'Patung batu raksasa setinggi hampir 3,7 meter yang berfungsi sebagai penjaga gerbang kawasan Kerajaan Singasari adalah...',
    options: ['Arca Ganesha', 'Patung Dwarapala', 'Arca Pradnyaparamitha', 'Patung Joko Dolog'],
    correctIndex: 1,
    explanation: 'Sepasang Patung Dwarapala raksasa berdiri menjaga gerbang alun-alun keraton Kerajaan Singasari.',
  },
  {
    id: 'pre_16',
    tpId: 'TP5',
    question: 'Arca Dewi Kebijaksanaan Tertinggi yang diyakini sebagai perwujudan Ken Dedes adalah...',
    options: ['Arca Durga', 'Arca Bhairawa', 'Arca Pradnyaparamitha', 'Patung Dwarapala'],
    correctIndex: 2,
    explanation: 'Arca Pradnyaparamitha melambangkan Dewi Kebijaksanaan dan diyakini sebagai perwujudan Permaisuri Ken Dedes.',
  },
  {
    id: 'pre_17',
    tpId: 'TP5',
    question: 'Pada kaki Candi Kidal terdapat relief kisah Garudeya yang mengajarkan nilai moral tentang...',
    options: [
      'Bakti seorang anak membebaskan ibunya',
      'Cara menambang emas di sungai',
      'Teknik membuat kapal layar',
      'Pertandingan adu ayam istana',
    ],
    correctIndex: 0,
    explanation: 'Kisah Garudeya menceritakan perjuangan Garuda membebaskan ibunya (Winata) sebagai simbol bakti anak kepada orang tua.',
  },

  // TP6: Ekspedisi Pamalayu, Keruntuhan, & Majapahit (3 soal)
  {
    id: 'pre_18',
    tpId: 'TP6',
    question: 'Ekspedisi yang dikirim Raja Kertanegara ke Sumatera pada tahun 1275 M untuk memperluas persatuan Nusantara disebut...',
    options: ['Ekspedisi Ganter', 'Ekspedisi Pamalayu', 'Ekspedisi Bahari', 'Perjanjian Sunda'],
    correctIndex: 1,
    explanation: 'Ekspedisi Pamalayu (1275 M) menjalin persahabatan dan memperluas pengaruh Singasari hingga Sumatera dan Campa.',
  },
  {
    id: 'pre_19',
    tpId: 'TP6',
    question: 'Penguasa Gelang-Gelang (Kediri) yang memberontak pada tahun 1292 M hingga menyebabkan runtuhnya Singasari adalah...',
    options: ['Jayakatwang', 'Kubilai Khan', 'Raden Wijaya', 'Mahisa Cempaka'],
    correctIndex: 0,
    explanation: 'Jayakatwang menyerang Singasari tahun 1292 M saat sebagian besar pasukan Singasari dikirim ke luar Jawa.',
  },
  {
    id: 'pre_20',
    tpId: 'TP6',
    question: 'Menantu Kertanegara yang selamat dari keruntuhan Singasari dan berhasil mendirikan Kerajaan Majapahit adalah...',
    options: ['Panji Tohjaya', 'Kebo Ijo', 'Raden Wijaya', 'Tunggul Ametung'],
    correctIndex: 2,
    explanation: 'Raden Wijaya lolos ke hutan dibantu Aria Wiraraja, lalu mendirikan Kerajaan Majapahit pada 1293 M.',
  },
];

/**
 * 20 Soal Posttest (Setara TP1-TP6) - Diberikan opsional sesudah Adegan 23 selesai
 * Mengukur capaian TP yang identik dengan butir soal paralel/berbeda rumusan agar bebas efek hafalan.
 */
export const POSTTEST_QUESTIONS: AssessmentQuestion[] = [
  // TP1: Asal-Usul Ken Arok & Berdirinya Tumapel (3 soal)
  {
    id: 'post_01',
    tpId: 'TP1',
    question: 'Apa arti jabatan "Akuwu" yang disandang Tunggul Ametung sebelum Tumapel menjadi kerajaan merdeka?',
    options: [
      'Kepala daerah setingkat bupati di bawah Kerajaan Kadiri',
      'Pandai besi pembuat pusaka keraton',
      'Panglima angkatan laut kerajaan',
      'Pemimpin upacara keagamaan di candi',
    ],
    correctIndex: 0,
    explanation: 'Akuwu adalah jabatan kepala daerah penguasa wilayah setingkat bupati pada masa Kerajaan Kadiri.',
  },
  {
    id: 'post_02',
    tpId: 'TP1',
    question: 'Mengapa para pendeta (kaum Brahmana) dari Kerajaan Kadiri memilih mengungsi ke Tumapel untuk meminta perlindungan Ken Arok?',
    options: [
      'Karena desa mereka dilanda kekeringan',
      'Karena Raja Kertajaya bersikap sombong dan memaksa para pendeta menyembahnya',
      'Karena Tumapel lebih dekat dengan pelabuhan Campa',
      'Karena mereka ingin mempelajari cara menempa keris',
    ],
    correctIndex: 1,
    explanation: 'Raja Kertajaya melanggar adat dengan memaksa kaum Brahmana menyembahnya, sehingga mereka berpihak kepada Ken Arok.',
  },
  {
    id: 'post_03',
    tpId: 'TP1',
    question: 'Setelah mengalahkan Kertajaya pada 1222 M, Ken Arok dinobatkan sebagai raja pertama dengan gelar...',
    options: [
      'Sri Jaya Wisnuwardhana',
      'Nararya Tohjaya',
      'Sri Ranggah Rajasa Sang Amurwabhumi',
      'Sri Maharajadiraja Kertanegara',
    ],
    correctIndex: 2,
    explanation: 'Ken Arok diangkat menjadi raja pertama Tumapel dengan gelar Sri Ranggah Rajasa Bhattara Sang Amurwabhumi.',
  },

  // TP2: Kisah Keris Empu Gandring & Konflik Takhta (3 soal)
  {
    id: 'post_04',
    tpId: 'TP2',
    question: 'Pelajaran moral utama dari peristiwa Ken Arok menusuk Empu Gandring karena merebut keris sebelum waktunya adalah...',
    options: [
      'Ketidaksabaran dan keserakahan akan membawa petaka berkepanjangan',
      'Senjata besi tidak perlu ditempa dengan api tungku',
      'Prajurit dilarang melihat langit pada malam hari',
      'Keris hanya boleh dibuat dari kayu jati',
    ],
    correctIndex: 0,
    explanation: 'Sikap tergesa-gesa dan serakah memicu kutukan tujuh turunan dan konflik balas dendam di istana.',
  },
  {
    id: 'post_05',
    tpId: 'TP2',
    question: 'Bagaimana cara Panji Tohjaya membalas kematian ayahnya terhadap Raja Anusapati pada tahun 1248 M?',
    options: [
      'Mengirimnya berlayar ke Sumatera',
      'Mengajaknya bermain adu ayam lalu merebut keris di sabuk Anusapati saat lengah',
      'Menjebaknya di dalam gerobak kayu di tepi desa',
      'Menantangnya berdebat di depan para Brahmana',
    ],
    correctIndex: 1,
    explanation: 'Saat Anusapati asyik menyaksikan adu ayam, Tohjaya merebut keris Empu Gandring dari sabuknya dan merebut takhta.',
  },
  {
    id: 'post_06',
    tpId: 'TP2',
    question: 'Siapakah yang membongkar rahasia kematian Tunggul Ametung sehingga membunuh Ken Arok pada tahun 1227 M?',
    options: ['Ranggawuni', 'Anusapati', 'Kertanegara', 'Jayakatwang'],
    correctIndex: 1,
    explanation: 'Anusapati mengetahui pembunuh ayah kandungnya dari sang ibu, Ken Dedes, lalu membalas pada 1227 M.',
  },

  // TP3: Garis Silsilah Dinasti Rajasa (3 soal)
  {
    id: 'post_07',
    tpId: 'TP3',
    question: 'Urutan kepemimpinan raja-raja Singasari dari awal berdiri hingga masa kejayaan yang paling tepat adalah...',
    options: [
      'Ken Arok → Anusapati → Tohjaya → Ranggawuni → Kertanegara',
      'Tunggul Ametung → Tohjaya → Ken Arok → Kertanegara → Anusapati',
      'Ken Arok → Kertanegara → Ranggawuni → Anusapati → Tohjaya',
      'Ranggawuni → Ken Arok → Anusapati → Tohjaya → Kertanegara',
    ],
    correctIndex: 0,
    explanation: 'Kelima raja Singasari secara berurutan adalah Ken Arok (1222), Anusapati (1227), Tohjaya (1248), Ranggawuni (1250), dan Kertanegara (1270).',
  },
  {
    id: 'post_08',
    tpId: 'TP3',
    question: 'Sepupu yang sangat setia mendampingi pemerintahan Raja Ranggawuni dengan gelar Narasingamurti adalah...',
    options: ['Mahisa Cempaka', 'Pranaraja', 'Empu Gandring', 'Kertajaya'],
    correctIndex: 0,
    explanation: 'Mahisa Cempaka (Narasingamurti) memerintah bersama Ranggawuni dengan rukun dan membawa Singasari ke masa keemasan.',
  },
  {
    id: 'post_09',
    tpId: 'TP3',
    question: 'Gelar "Yuwaraja" yang disandang Kertanegara sebelum menjadi raja penuh memiliki arti sebagai...',
    options: [
      'Kepala desa di lembah Brantas',
      'Putra mahkota atau raja muda calon penerus takhta',
      'Utusan dagang dari negeri Mongol',
      'Pendeta kepala agama Buddha Mahayana',
    ],
    correctIndex: 1,
    explanation: 'Yuwaraja adalah gelar bagi putra mahkota atau raja muda yang dipersiapkan menggantikan raja.',
  },

  // TP4: Strategi Persatuan & Kehidupan Masyarakat (4 soal)
  {
    id: 'post_10',
    tpId: 'TP4',
    question: 'Sikap terpuji yang dilakukan Ranggawuni setelah merebut istana dari Tohjaya untuk memutus rantai dendam adalah...',
    options: [
      'Menghukum seluruh keluarga kerajaan lain',
      'Menutup pasar tradisional rakyat',
      'Mengakhiri perang saudara dan merangkul keturunan keluarganya dengan adil',
      'Membakar seluruh kitab catatan sejarah',
    ],
    correctIndex: 2,
    explanation: 'Ranggawuni menepati sumpahnya untuk menghapus dendam antarkeluarga sehingga kerajaan menjadi damai dan makmur.',
  },
  {
    id: 'post_11',
    tpId: 'TP4',
    question: 'Pejabat tinggi keagamaan di Kerajaan Singasari yang bertugas menjaga hukum agama dan kerukunan umat Siwa maupun Buddha adalah...',
    options: ['Dharmadhyaksa', 'Akuwu', 'Prajurit Bhayangkara', 'Pandai Besi'],
    correctIndex: 0,
    explanation: 'Dharmadhyaksa ring Kasaiwan (Hindu Siwa) dan Kasogatan (Buddha) menjaga harmoni keagamaan rakyat.',
  },
  {
    id: 'post_12',
    tpId: 'TP4',
    question: 'Selain pertanian sawah, Kerajaan Singasari menjalin perdagangan jalur laut hingga ke negeri seberang seperti...',
    options: [
      'Melayu dan Campa',
      'Mesir dan Yunani',
      'Inggris dan Belanda',
      'Jepang dan Korea',
    ],
    correctIndex: 0,
    explanation: 'Pelabuhan Singasari terhubung dengan jaringan niaga Nusantara serta kerajaan Campa dan Melayu.',
  },
  {
    id: 'post_13',
    tpId: 'TP4',
    question: 'Penasihat senior istana yang tetap menjaga keselamatan negeri dengan diam-diam memperingatkan Ranggawuni dari kejaran Tohjaya adalah...',
    options: ['Kebo Ijo', 'Pranaraja', 'Jayakatwang', 'Meng Ki'],
    correctIndex: 1,
    explanation: 'Penasihat Pranaraja memprioritaskan keselamatan penerus sah kerajaan agar terhindar dari pertumpahan darah.',
  },

  // TP5: Peninggalan Sejarah & Koleksi Pusaka (4 soal)
  {
    id: 'post_14',
    tpId: 'TP5',
    question: 'Candi Singasari di Kabupaten Malang didirikan untuk menghormati dan memuliakan raja terakhir Singasari, yaitu...',
    options: ['Ken Arok', 'Anusapati', 'Raja Kertanegara', 'Panji Tohjaya'],
    correctIndex: 2,
    explanation: 'Candi Singasari merupakan candi pendharmaan Raja Kertanegara yang memadukan arsitektur Siwa dan Buddha.',
  },
  {
    id: 'post_15',
    tpId: 'TP5',
    question: 'Patung Buddha Akshobhya yang terletak di Surabaya dan memiliki pahatan Prasasti Wurare (1289 M) dikenal sebagai...',
    options: ['Patung Joko Dolog', 'Arca Durga', 'Arca Bhairawa', 'Patung Dwarapala'],
    correctIndex: 0,
    explanation: 'Patung Joko Dolog di Taman Apsari Surabaya memuat Prasasti Wurare tahun 1211 Saka (1289 M).',
  },
  {
    id: 'post_16',
    tpId: 'TP5',
    question: 'Aliran keagamaan esoteris Siwa-Buddha pada masa akhir Kertanegara yang tercermin pada Arca Bhairawa adalah...',
    options: ['Tantrayana', 'Pancawara', 'Garudeya', 'Wurare'],
    correctIndex: 0,
    explanation: 'Ajaran Tantrayana berkembang di lingkungan istana Kertanegara dan diabadikan melalui Arca Bhairawa.',
  },
  {
    id: 'post_17',
    tpId: 'TP5',
    question: 'Arca dewa berkepala gajah berlambang ilmu pengetahuan dan penghalau rintangan yang dahulu menghuni bilik timur Candi Singasari adalah...',
    options: ['Arca Pradnyaparamitha', 'Arca Ganesha', 'Patung Dwarapala', 'Relief Garudeya'],
    correctIndex: 1,
    explanation: 'Arca Ganesha dari batu andesit melambangkan dewa kebijaksanaan, ilmu pengetahuan, dan penghalau rintangan.',
  },

  // TP6: Ekspedisi Pamalayu, Keruntuhan, & Majapahit (3 soal)
  {
    id: 'post_18',
    tpId: 'TP6',
    question: 'Apa tujuan utama gagasan "Cakrawala Mandala Dwipantara" yang dijalankan Raja Kertanegara melalui Ekspedisi Pamalayu?',
    options: [
      'Menghimpun persatuan kerajaan-kerajaan Nusantara agar kuat menghadapi ancaman luar seperti Mongol',
      'Menutup seluruh pelabuhan dagang di Jawa Timur',
      'Memindahkan pusat kerajaan ke luar Pulau Jawa selamanya',
      'Menghentikan perdagangan beras dengan kerajaan Melayu',
    ],
    correctIndex: 0,
    explanation: 'Kertanegara membangun persekutuan wilayah kepulauan Nusantara agar bersatu menjaga kedaulatan dari ancaman Kubilai Khan.',
  },
  {
    id: 'post_19',
    tpId: 'TP6',
    question: 'Faktor dalam negeri yang dimanfaatkan Jayakatwang sehingga berhasil menumbangkan Singasari pada tahun 1292 M adalah...',
    options: [
      'Pertahanan ibu kota sedang lengah karena sebagian besar pasukan dikirim ke luar Jawa',
      'Rakyat Singasari tidak lagi menanam padi di lembah Brantas',
      'Kerajaan Majapahit sudah berdiri lebih dahulu sebelum Singasari',
      'Empu Gandring baru selesai membuat keris pada tahun 1292 M',
    ],
    correctIndex: 0,
    explanation: 'Banyaknya pasukan Singasari yang bertugas di luar Jawa membuat pertahanan dalam negeri lemah saat Jayakatwang menyerang.',
  },
  {
    id: 'post_20',
    tpId: 'TP6',
    question: 'Siapakah tokoh cerdik yang membantu Raden Wijaya meloloskan diri dan menyusun strategi hingga lahirnya Kerajaan Majapahit?',
    options: ['Aria Wiraraja', 'Tunggul Ametung', 'Raja Kertajaya', 'Kebo Ijo'],
    correctIndex: 0,
    explanation: 'Dengan bantuan Aria Wiraraja, Raden Wijaya membuka hutan Tarik (Majapahit) dan memulihkan kehormatan Wangsa Rajasa.',
  },
];

const TP_KEYS: LearningObjectiveId[] = ['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6'];

export function evaluateAssessmentAttempt(
  questions: AssessmentQuestion[],
  answers: number[]
): {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  tpScores: Record<LearningObjectiveId, number>;
} {
  const totalQuestions = questions.length || 20;
  let correctCount = 0;

  const tpTotal: Record<LearningObjectiveId, number> = {
    TP1: 0,
    TP2: 0,
    TP3: 0,
    TP4: 0,
    TP5: 0,
    TP6: 0,
  };
  const tpCorrect: Record<LearningObjectiveId, number> = {
    TP1: 0,
    TP2: 0,
    TP3: 0,
    TP4: 0,
    TP5: 0,
    TP6: 0,
  };

  questions.forEach((q, idx) => {
    tpTotal[q.tpId] += 1;
    if (answers[idx] === q.correctIndex) {
      correctCount += 1;
      tpCorrect[q.tpId] += 1;
    }
  });

  const tpScores = {} as Record<LearningObjectiveId, number>;
  TP_KEYS.forEach((tp) => {
    tpScores[tp] = tpTotal[tp] > 0 ? Math.round((tpCorrect[tp] / tpTotal[tp]) * 100) : 0;
  });

  const scorePercent = Math.round((correctCount / totalQuestions) * 100);

  return {
    scorePercent,
    correctCount,
    totalQuestions,
    tpScores,
  };
}

export function computeNGain(
  pretestScore: number,
  posttestScore: number
): {
  value: number | null;
  category: 'Tinggi' | 'Sedang' | 'Rendah' | 'Tetap Maksimal';
} {
  if (pretestScore >= 100) {
    return {
      value: posttestScore >= 100 ? 1 : null,
      category: posttestScore >= 100 ? 'Tetap Maksimal' : 'Rendah',
    };
  }
  const raw = (posttestScore - pretestScore) / (100 - pretestScore);
  const rounded = Math.round(raw * 100) / 100;
  let category: 'Tinggi' | 'Sedang' | 'Rendah' = 'Rendah';
  if (rounded >= 0.7) category = 'Tinggi';
  else if (rounded >= 0.3) category = 'Sedang';
  return { value: rounded, category };
}

export function formatAssessmentTimestamp(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  const datePart = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${datePart} · ${timePart}`;
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
