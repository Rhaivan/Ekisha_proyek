export const scenarios = [
  {
    id: "tiket", title: "Membeli tiket", location: "Loket stasiun",
    start: "greeting",
    nodes: {
      greeting: { speaker: "駅員 · Petugas", japanese: "\u3044\u3089\u3063\u3057\u3083\u3044\u307e\u305b\u3002\u3069\u3061\u3089\u307e\u3067\u3067\u3059\u304b\u3002", romaji: "Irasshaimase. Dochira made desu ka?", meaning: "Selamat datang. Mau pergi ke mana?", choices: [
        { japanese: "\u6771\u4eac\u307e\u3067\u4e00\u679a\u304a\u9858\u3044\u3057\u307e\u3059\u3002", romaji: "Tōkyō made ichimai onegaishimasu.", meaning: "Satu tiket ke Tokyo, tolong.", next: "destination" },
        { japanese: "\u4eac\u90fd\u307e\u3067\u4e8c\u4eba\u524d\u304f\u3060\u3055\u3044\u3002", romaji: "Kyōto made nimai kudasai.", meaning: "Dua tiket ke Kyoto, tolong.", next: "destination" }
      ] },
      destination: { speaker: "駅員 · Petugas", japanese: "\u7247\u9053\u3067\u3059\u304b\u3001\u5f80\u5fa9\u3067\u3059\u304b\u3002", romaji: "Katamichi desu ka, ōfuku desu ka?", meaning: "Sekali jalan atau pulang-pergi?", choices: [
        { japanese: "\u7247\u9053\u3067\u304a\u9858\u3044\u3057\u307e\u3059\u3002", romaji: "Katamichi de onegaishimasu.", meaning: "Sekali jalan, tolong.", next: "oneway" },
        { japanese: "\u5f80\u5fa9\u3067\u304a\u9858\u3044\u3057\u307e\u3059\u3002", romaji: "Ōfuku de onegaishimasu.", meaning: "Pulang-pergi, tolong.", next: "return" }
      ] },
      oneway: { speaker: "駅員 · Petugas", japanese: "\u304b\u3057\u3053\u307e\u308a\u307e\u3057\u305f\u3002\u7247\u9053\u5207\u7b26\u3067\u3059\u306d\u3002", romaji: "Kashikomarimashita. Katamichi kippu desu ne.", meaning: "Baik. Tiket sekali jalan, ya.", choices: [] },
      return: { speaker: "駅員 · Petugas", japanese: "\u304b\u3057\u3053\u307e\u308a\u307e\u3057\u305f\u3002\u5f80\u5fa9\u5207\u7b26\u3067\u3059\u306d\u3002", romaji: "Kashikomarimashita. Ōfuku kippu desu ne.", meaning: "Baik. Tiket pulang-pergi, ya.", choices: [] }
    }
  },
  {
    id: "makanan", title: "Memesan makanan", location: "Restoran",
    start: "order",
    nodes: {
      order: { speaker: "店員 · Pelayan", japanese: "\u3044\u3089\u3063\u3057\u3083\u3044\u307e\u305b\u3002\u3054\u6ce8\u6587\u306f\u3002", romaji: "Irasshaimase. Go-chūmon wa?", meaning: "Selamat datang. Mau pesan apa?", choices: [
        { japanese: "\u30e9\u30fc\u30e1\u30f3\u3092\u4e00\u3064\u304a\u9858\u3044\u3057\u307e\u3059\u3002", romaji: "Rāmen o hitotsu onegaishimasu.", meaning: "Satu ramen, tolong.", next: "drink" },
        { japanese: "\u3059\u3057\u3092\u4e8c\u4eba\u524d\u304f\u3060\u3055\u3044\u3002", romaji: "Sushi o nininmae kudasai.", meaning: "Dua porsi sushi, tolong.", next: "drink" }
      ] },
      drink: { speaker: "店員 · Pelayan", japanese: "\u304a\u98f2\u307f\u7269\u306f\u3044\u304b\u304c\u3067\u3059\u304b\u3002", romaji: "O-nomimono wa ikaga desu ka?", meaning: "Bagaimana dengan minumannya?", choices: [
        { japanese: "\u304a\u6c34\u3092\u304a\u9858\u3044\u3057\u307e\u3059\u3002", romaji: "O-mizu o onegaishimasu.", meaning: "Air putih, tolong.", next: "serve" },
        { japanese: "\u3044\u3044\u3048\u3001\u5927\u4e08\u592b\u3067\u3059\u3002", romaji: "Īe, daijōbu desu.", meaning: "Tidak, tidak perlu.", next: "serve" }
      ] },
      serve: { speaker: "店員 · Pelayan", japanese: "\u304b\u3057\u3053\u307e\u308a\u307e\u3057\u305f\u3002\u5c11\u3005\u304a\u5f85\u3061\u304f\u3060\u3055\u3044\u3002", romaji: "Kashikomarimashita. Shōshō o-machi kudasai.", meaning: "Baik. Mohon tunggu sebentar.", choices: [] }
    }
  },
  {
    id: "arah", title: "Bertanya arah", location: "Jalan dekat stasiun",
    start: "help",
    nodes: {
      help: { speaker: "通行人 · Pejalan kaki", japanese: "\u306f\u3044\u3001\u306a\u3093\u3067\u3059\u304b\u3002", romaji: "Hai, nan desu ka?", meaning: "Ya, ada perlu apa?", choices: [
        { japanese: "\u3059\u307f\u307e\u305b\u3093\u3001\u99c5\u306f\u3069\u3053\u3067\u3059\u304b\u3002", romaji: "Sumimasen, eki wa doko desu ka?", meaning: "Permisi, stasiun ada di mana?", next: "direction" },
        { japanese: "\u30d0\u30b9\u505c\u306f\u3069\u3053\u3067\u3059\u304b\u3002", romaji: "Basu-tei wa doko desu ka?", meaning: "Halte bus ada di mana?", next: "bus" }
      ] },
      direction: { speaker: "通行人 · Pejalan kaki", japanese: "\u3053\u306e\u9053\u3092\u307e\u3063\u3059\u3050\u884c\u3063\u3066\u3001\u53f3\u3067\u3059\u3002", romaji: "Kono michi o massugu itte, migi desu.", meaning: "Ikuti jalan ini lurus, lalu belok kanan.", choices: [] },
      bus: { speaker: "通行人 · Pejalan kaki", japanese: "\u3042\u306e\u4fe1\u53f7\u3092\u5de6\u306b\u66f2\u304c\u308b\u3068\u3001\u3059\u3050\u3067\u3059\u3002", romaji: "Ano shingō o hidari ni magaru to, sugu desu.", meaning: "Belok kiri di lampu lalu lintas itu; halte ada dekat sana.", choices: [] }
    }
  }
];

