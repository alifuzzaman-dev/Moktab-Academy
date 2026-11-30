export interface SurahCatalogItem {
  id: number;
  name: string;
  arabicName: string;
  meaning: string;
  revelationPlace: "Makki" | "Madani";
  ayahCount: number;
  lessonRangeLabel: string;
}

export const SURAH_CATALOG: SurahCatalogItem[] = [
  {
    "id": 1,
    "name": "Surah Al-Faatiha",
    "arabicName": "سُورَةُ ٱلْفَاتِحَةِ",
    "meaning": "The Opening",
    "revelationPlace": "Makki",
    "ayahCount": 7,
    "lessonRangeLabel": "Verses 1 to 7"
  },
  {
    "id": 2,
    "name": "Surah Al-Baqara",
    "arabicName": "سُورَةُ البَقَرَةِ",
    "meaning": "The Cow",
    "revelationPlace": "Madani",
    "ayahCount": 286,
    "lessonRangeLabel": "Verses 1 to 286"
  },
  {
    "id": 3,
    "name": "Surah Aal-i-Imraan",
    "arabicName": "سُورَةُ آلِ عِمۡرَانَ",
    "meaning": "The Family of Imraan",
    "revelationPlace": "Madani",
    "ayahCount": 200,
    "lessonRangeLabel": "Verses 1 to 200"
  },
  {
    "id": 4,
    "name": "Surah An-Nisaa",
    "arabicName": "سُورَةُ النِّسَاءِ",
    "meaning": "The Women",
    "revelationPlace": "Madani",
    "ayahCount": 176,
    "lessonRangeLabel": "Verses 1 to 176"
  },
  {
    "id": 5,
    "name": "Surah Al-Maaida",
    "arabicName": "سُورَةُ المَائـِدَةِ",
    "meaning": "The Table",
    "revelationPlace": "Madani",
    "ayahCount": 120,
    "lessonRangeLabel": "Verses 1 to 120"
  },
  {
    "id": 6,
    "name": "Surah Al-An'aam",
    "arabicName": "سُورَةُ الأَنۡعَامِ",
    "meaning": "The Cattle",
    "revelationPlace": "Makki",
    "ayahCount": 165,
    "lessonRangeLabel": "Verses 1 to 165"
  },
  {
    "id": 7,
    "name": "Surah Al-A'raaf",
    "arabicName": "سُورَةُ الأَعۡرَافِ",
    "meaning": "The Heights",
    "revelationPlace": "Makki",
    "ayahCount": 206,
    "lessonRangeLabel": "Verses 1 to 206"
  },
  {
    "id": 8,
    "name": "Surah Al-Anfaal",
    "arabicName": "سُورَةُ الأَنفَالِ",
    "meaning": "The Spoils of War",
    "revelationPlace": "Madani",
    "ayahCount": 75,
    "lessonRangeLabel": "Verses 1 to 75"
  },
  {
    "id": 9,
    "name": "Surah At-Tawba",
    "arabicName": "سُورَةُ التَّوۡبَةِ",
    "meaning": "The Repentance",
    "revelationPlace": "Madani",
    "ayahCount": 129,
    "lessonRangeLabel": "Verses 1 to 129"
  },
  {
    "id": 10,
    "name": "Surah Yunus",
    "arabicName": "سُورَةُ يُونُسَ",
    "meaning": "Jonas",
    "revelationPlace": "Makki",
    "ayahCount": 109,
    "lessonRangeLabel": "Verses 1 to 109"
  },
  {
    "id": 11,
    "name": "Surah Hud",
    "arabicName": "سُورَةُ هُودٍ",
    "meaning": "Hud",
    "revelationPlace": "Makki",
    "ayahCount": 123,
    "lessonRangeLabel": "Verses 1 to 123"
  },
  {
    "id": 12,
    "name": "Surah Yusuf",
    "arabicName": "سُورَةُ يُوسُفَ",
    "meaning": "Joseph",
    "revelationPlace": "Makki",
    "ayahCount": 111,
    "lessonRangeLabel": "Verses 1 to 111"
  },
  {
    "id": 13,
    "name": "Surah Ar-Ra'd",
    "arabicName": "سُورَةُ الرَّعۡدِ",
    "meaning": "The Thunder",
    "revelationPlace": "Madani",
    "ayahCount": 43,
    "lessonRangeLabel": "Verses 1 to 43"
  },
  {
    "id": 14,
    "name": "Surah Ibrahim",
    "arabicName": "سُورَةُ إِبۡرَاهِيمَ",
    "meaning": "Abraham",
    "revelationPlace": "Makki",
    "ayahCount": 52,
    "lessonRangeLabel": "Verses 1 to 52"
  },
  {
    "id": 15,
    "name": "Surah Al-Hijr",
    "arabicName": "سُورَةُ الحِجۡرِ",
    "meaning": "The Rock",
    "revelationPlace": "Makki",
    "ayahCount": 99,
    "lessonRangeLabel": "Verses 1 to 99"
  },
  {
    "id": 16,
    "name": "Surah An-Nahl",
    "arabicName": "سُورَةُ النَّحۡلِ",
    "meaning": "The Bee",
    "revelationPlace": "Makki",
    "ayahCount": 128,
    "lessonRangeLabel": "Verses 1 to 128"
  },
  {
    "id": 17,
    "name": "Surah Al-Israa",
    "arabicName": "سُورَةُ الإِسۡرَاءِ",
    "meaning": "The Night Journey",
    "revelationPlace": "Makki",
    "ayahCount": 111,
    "lessonRangeLabel": "Verses 1 to 111"
  },
  {
    "id": 18,
    "name": "Surah Al-Kahf",
    "arabicName": "سُورَةُ الكَهۡفِ",
    "meaning": "The Cave",
    "revelationPlace": "Makki",
    "ayahCount": 110,
    "lessonRangeLabel": "Verses 1 to 110"
  },
  {
    "id": 19,
    "name": "Surah Maryam",
    "arabicName": "سُورَةُ مَرۡيَمَ",
    "meaning": "Mary",
    "revelationPlace": "Makki",
    "ayahCount": 98,
    "lessonRangeLabel": "Verses 1 to 98"
  },
  {
    "id": 20,
    "name": "Surah Taa-Haa",
    "arabicName": "سُورَةُ طه",
    "meaning": "Taa-Haa",
    "revelationPlace": "Makki",
    "ayahCount": 135,
    "lessonRangeLabel": "Verses 1 to 135"
  },
  {
    "id": 21,
    "name": "Surah Al-Anbiyaa",
    "arabicName": "سُورَةُ الأَنبِيَاءِ",
    "meaning": "The Prophets",
    "revelationPlace": "Makki",
    "ayahCount": 112,
    "lessonRangeLabel": "Verses 1 to 112"
  },
  {
    "id": 22,
    "name": "Surah Al-Hajj",
    "arabicName": "سُورَةُ الحَجِّ",
    "meaning": "The Pilgrimage",
    "revelationPlace": "Madani",
    "ayahCount": 78,
    "lessonRangeLabel": "Verses 1 to 78"
  },
  {
    "id": 23,
    "name": "Surah Al-Muminoon",
    "arabicName": "سُورَةُ المُؤۡمِنُونَ",
    "meaning": "The Believers",
    "revelationPlace": "Makki",
    "ayahCount": 118,
    "lessonRangeLabel": "Verses 1 to 118"
  },
  {
    "id": 24,
    "name": "Surah An-Noor",
    "arabicName": "سُورَةُ النُّورِ",
    "meaning": "The Light",
    "revelationPlace": "Madani",
    "ayahCount": 64,
    "lessonRangeLabel": "Verses 1 to 64"
  },
  {
    "id": 25,
    "name": "Surah Al-Furqaan",
    "arabicName": "سُورَةُ الفُرۡقَانِ",
    "meaning": "The Criterion",
    "revelationPlace": "Makki",
    "ayahCount": 77,
    "lessonRangeLabel": "Verses 1 to 77"
  },
  {
    "id": 26,
    "name": "Surah Ash-Shu'araa",
    "arabicName": "سُورَةُ الشُّعَرَاءِ",
    "meaning": "The Poets",
    "revelationPlace": "Makki",
    "ayahCount": 227,
    "lessonRangeLabel": "Verses 1 to 227"
  },
  {
    "id": 27,
    "name": "Surah An-Naml",
    "arabicName": "سُورَةُ النَّمۡلِ",
    "meaning": "The Ant",
    "revelationPlace": "Makki",
    "ayahCount": 93,
    "lessonRangeLabel": "Verses 1 to 93"
  },
  {
    "id": 28,
    "name": "Surah Al-Qasas",
    "arabicName": "سُورَةُ القَصَصِ",
    "meaning": "The Stories",
    "revelationPlace": "Makki",
    "ayahCount": 88,
    "lessonRangeLabel": "Verses 1 to 88"
  },
  {
    "id": 29,
    "name": "Surah Al-Ankaboot",
    "arabicName": "سُورَةُ العَنكَبُوتِ",
    "meaning": "The Spider",
    "revelationPlace": "Makki",
    "ayahCount": 69,
    "lessonRangeLabel": "Verses 1 to 69"
  },
  {
    "id": 30,
    "name": "Surah Ar-Room",
    "arabicName": "سُورَةُ الرُّومِ",
    "meaning": "The Romans",
    "revelationPlace": "Makki",
    "ayahCount": 60,
    "lessonRangeLabel": "Verses 1 to 60"
  },
  {
    "id": 31,
    "name": "Surah Luqman",
    "arabicName": "سُورَةُ لُقۡمَانَ",
    "meaning": "Luqman",
    "revelationPlace": "Makki",
    "ayahCount": 34,
    "lessonRangeLabel": "Verses 1 to 34"
  },
  {
    "id": 32,
    "name": "Surah As-Sajda",
    "arabicName": "سُورَةُ السَّجۡدَةِ",
    "meaning": "The Prostration",
    "revelationPlace": "Makki",
    "ayahCount": 30,
    "lessonRangeLabel": "Verses 1 to 30"
  },
  {
    "id": 33,
    "name": "Surah Al-Ahzaab",
    "arabicName": "سُورَةُ الأَحۡزَابِ",
    "meaning": "The Clans",
    "revelationPlace": "Madani",
    "ayahCount": 73,
    "lessonRangeLabel": "Verses 1 to 73"
  },
  {
    "id": 34,
    "name": "Surah Saba",
    "arabicName": "سُورَةُ سَبَإٍ",
    "meaning": "Sheba",
    "revelationPlace": "Makki",
    "ayahCount": 54,
    "lessonRangeLabel": "Verses 1 to 54"
  },
  {
    "id": 35,
    "name": "Surah Faatir",
    "arabicName": "سُورَةُ فَاطِرٍ",
    "meaning": "The Originator",
    "revelationPlace": "Makki",
    "ayahCount": 45,
    "lessonRangeLabel": "Verses 1 to 45"
  },
  {
    "id": 36,
    "name": "Surah Yaseen",
    "arabicName": "سُورَةُ يسٓ",
    "meaning": "Yaseen",
    "revelationPlace": "Makki",
    "ayahCount": 83,
    "lessonRangeLabel": "Verses 1 to 83"
  },
  {
    "id": 37,
    "name": "Surah As-Saaffaat",
    "arabicName": "سُورَةُ الصَّافَّاتِ",
    "meaning": "Those drawn up in Ranks",
    "revelationPlace": "Makki",
    "ayahCount": 182,
    "lessonRangeLabel": "Verses 1 to 182"
  },
  {
    "id": 38,
    "name": "Surah Saad",
    "arabicName": "سُورَةُ صٓ",
    "meaning": "The letter Saad",
    "revelationPlace": "Makki",
    "ayahCount": 88,
    "lessonRangeLabel": "Verses 1 to 88"
  },
  {
    "id": 39,
    "name": "Surah Az-Zumar",
    "arabicName": "سُورَةُ الزُّمَرِ",
    "meaning": "The Groups",
    "revelationPlace": "Makki",
    "ayahCount": 75,
    "lessonRangeLabel": "Verses 1 to 75"
  },
  {
    "id": 40,
    "name": "Surah Ghafir",
    "arabicName": "سُورَةُ غَافِرٍ",
    "meaning": "The Forgiver",
    "revelationPlace": "Makki",
    "ayahCount": 85,
    "lessonRangeLabel": "Verses 1 to 85"
  },
  {
    "id": 41,
    "name": "Surah Fussilat",
    "arabicName": "سُورَةُ فُصِّلَتۡ",
    "meaning": "Explained in detail",
    "revelationPlace": "Makki",
    "ayahCount": 54,
    "lessonRangeLabel": "Verses 1 to 54"
  },
  {
    "id": 42,
    "name": "Surah Ash-Shura",
    "arabicName": "سُورَةُ الشُّورَىٰ",
    "meaning": "Consultation",
    "revelationPlace": "Makki",
    "ayahCount": 53,
    "lessonRangeLabel": "Verses 1 to 53"
  },
  {
    "id": 43,
    "name": "Surah Az-Zukhruf",
    "arabicName": "سُورَةُ الزُّخۡرُفِ",
    "meaning": "Ornaments of gold",
    "revelationPlace": "Makki",
    "ayahCount": 89,
    "lessonRangeLabel": "Verses 1 to 89"
  },
  {
    "id": 44,
    "name": "Surah Ad-Dukhaan",
    "arabicName": "سُورَةُ الدُّخَانِ",
    "meaning": "The Smoke",
    "revelationPlace": "Makki",
    "ayahCount": 59,
    "lessonRangeLabel": "Verses 1 to 59"
  },
  {
    "id": 45,
    "name": "Surah Al-Jaathiya",
    "arabicName": "سُورَةُ الجَاثِيَةِ",
    "meaning": "Crouching",
    "revelationPlace": "Makki",
    "ayahCount": 37,
    "lessonRangeLabel": "Verses 1 to 37"
  },
  {
    "id": 46,
    "name": "Surah Al-Ahqaf",
    "arabicName": "سُورَةُ الأَحۡقَافِ",
    "meaning": "The Dunes",
    "revelationPlace": "Makki",
    "ayahCount": 35,
    "lessonRangeLabel": "Verses 1 to 35"
  },
  {
    "id": 47,
    "name": "Surah Muhammad",
    "arabicName": "سُورَةُ مُحَمَّدٍ",
    "meaning": "Muhammad",
    "revelationPlace": "Madani",
    "ayahCount": 38,
    "lessonRangeLabel": "Verses 1 to 38"
  },
  {
    "id": 48,
    "name": "Surah Al-Fath",
    "arabicName": "سُورَةُ الفَتۡحِ",
    "meaning": "The Victory",
    "revelationPlace": "Madani",
    "ayahCount": 29,
    "lessonRangeLabel": "Verses 1 to 29"
  },
  {
    "id": 49,
    "name": "Surah Al-Hujuraat",
    "arabicName": "سُورَةُ الحُجُرَاتِ",
    "meaning": "The Inner Apartments",
    "revelationPlace": "Madani",
    "ayahCount": 18,
    "lessonRangeLabel": "Verses 1 to 18"
  },
  {
    "id": 50,
    "name": "Surah Qaaf",
    "arabicName": "سُورَةُ قٓ",
    "meaning": "The letter Qaaf",
    "revelationPlace": "Makki",
    "ayahCount": 45,
    "lessonRangeLabel": "Verses 1 to 45"
  },
  {
    "id": 51,
    "name": "Surah Adh-Dhaariyat",
    "arabicName": "سُورَةُ الذَّارِيَاتِ",
    "meaning": "The Winnowing Winds",
    "revelationPlace": "Makki",
    "ayahCount": 60,
    "lessonRangeLabel": "Verses 1 to 60"
  },
  {
    "id": 52,
    "name": "Surah At-Tur",
    "arabicName": "سُورَةُ الطُّورِ",
    "meaning": "The Mount",
    "revelationPlace": "Makki",
    "ayahCount": 49,
    "lessonRangeLabel": "Verses 1 to 49"
  },
  {
    "id": 53,
    "name": "Surah An-Najm",
    "arabicName": "سُورَةُ النَّجۡمِ",
    "meaning": "The Star",
    "revelationPlace": "Makki",
    "ayahCount": 62,
    "lessonRangeLabel": "Verses 1 to 62"
  },
  {
    "id": 54,
    "name": "Surah Al-Qamar",
    "arabicName": "سُورَةُ القَمَرِ",
    "meaning": "The Moon",
    "revelationPlace": "Makki",
    "ayahCount": 55,
    "lessonRangeLabel": "Verses 1 to 55"
  },
  {
    "id": 55,
    "name": "Surah Ar-Rahmaan",
    "arabicName": "سُورَةُ الرَّحۡمَٰن",
    "meaning": "The Beneficent",
    "revelationPlace": "Madani",
    "ayahCount": 78,
    "lessonRangeLabel": "Verses 1 to 78"
  },
  {
    "id": 56,
    "name": "Surah Al-Waaqia",
    "arabicName": "سُورَةُ الوَاقِعَةِ",
    "meaning": "The Inevitable",
    "revelationPlace": "Makki",
    "ayahCount": 96,
    "lessonRangeLabel": "Verses 1 to 96"
  },
  {
    "id": 57,
    "name": "Surah Al-Hadid",
    "arabicName": "سُورَةُ الحَدِيدِ",
    "meaning": "The Iron",
    "revelationPlace": "Madani",
    "ayahCount": 29,
    "lessonRangeLabel": "Verses 1 to 29"
  },
  {
    "id": 58,
    "name": "Surah Al-Mujaadila",
    "arabicName": "سُورَةُ المُجَادلَةِ",
    "meaning": "The Pleading Woman",
    "revelationPlace": "Madani",
    "ayahCount": 22,
    "lessonRangeLabel": "Verses 1 to 22"
  },
  {
    "id": 59,
    "name": "Surah Al-Hashr",
    "arabicName": "سُورَةُ الحَشۡرِ",
    "meaning": "The Exile",
    "revelationPlace": "Madani",
    "ayahCount": 24,
    "lessonRangeLabel": "Verses 1 to 24"
  },
  {
    "id": 60,
    "name": "Surah Al-Mumtahana",
    "arabicName": "سُورَةُ المُمۡتَحنَةِ",
    "meaning": "She that is to be examined",
    "revelationPlace": "Madani",
    "ayahCount": 13,
    "lessonRangeLabel": "Verses 1 to 13"
  },
  {
    "id": 61,
    "name": "Surah As-Saff",
    "arabicName": "سُورَةُ الصَّفِّ",
    "meaning": "The Ranks",
    "revelationPlace": "Madani",
    "ayahCount": 14,
    "lessonRangeLabel": "Verses 1 to 14"
  },
  {
    "id": 62,
    "name": "Surah Al-Jumu'a",
    "arabicName": "سُورَةُ الجُمُعَةِ",
    "meaning": "Friday",
    "revelationPlace": "Madani",
    "ayahCount": 11,
    "lessonRangeLabel": "Verses 1 to 11"
  },
  {
    "id": 63,
    "name": "Surah Al-Munaafiqoon",
    "arabicName": "سُورَةُ المُنَافِقُونَ",
    "meaning": "The Hypocrites",
    "revelationPlace": "Madani",
    "ayahCount": 11,
    "lessonRangeLabel": "Verses 1 to 11"
  },
  {
    "id": 64,
    "name": "Surah At-Taghaabun",
    "arabicName": "سُورَةُ التَّغَابُنِ",
    "meaning": "Mutual Disillusion",
    "revelationPlace": "Madani",
    "ayahCount": 18,
    "lessonRangeLabel": "Verses 1 to 18"
  },
  {
    "id": 65,
    "name": "Surah At-Talaaq",
    "arabicName": "سُورَةُ الطَّلَاقِ",
    "meaning": "Divorce",
    "revelationPlace": "Madani",
    "ayahCount": 12,
    "lessonRangeLabel": "Verses 1 to 12"
  },
  {
    "id": 66,
    "name": "Surah At-Tahrim",
    "arabicName": "سُورَةُ التَّحۡرِيمِ",
    "meaning": "The Prohibition",
    "revelationPlace": "Madani",
    "ayahCount": 12,
    "lessonRangeLabel": "Verses 1 to 12"
  },
  {
    "id": 67,
    "name": "Surah Al-Mulk",
    "arabicName": "سُورَةُ المُلۡكِ",
    "meaning": "The Sovereignty",
    "revelationPlace": "Makki",
    "ayahCount": 30,
    "lessonRangeLabel": "Verses 1 to 30"
  },
  {
    "id": 68,
    "name": "Surah Al-Qalam",
    "arabicName": "سُورَةُ القَلَمِ",
    "meaning": "The Pen",
    "revelationPlace": "Makki",
    "ayahCount": 52,
    "lessonRangeLabel": "Verses 1 to 52"
  },
  {
    "id": 69,
    "name": "Surah Al-Haaqqa",
    "arabicName": "سُورَةُ الحَاقَّةِ",
    "meaning": "The Reality",
    "revelationPlace": "Makki",
    "ayahCount": 52,
    "lessonRangeLabel": "Verses 1 to 52"
  },
  {
    "id": 70,
    "name": "Surah Al-Ma'aarij",
    "arabicName": "سُورَةُ المَعَارِجِ",
    "meaning": "The Ascending Stairways",
    "revelationPlace": "Makki",
    "ayahCount": 44,
    "lessonRangeLabel": "Verses 1 to 44"
  },
  {
    "id": 71,
    "name": "Surah Nooh",
    "arabicName": "سُورَةُ نُوحٍ",
    "meaning": "Noah",
    "revelationPlace": "Makki",
    "ayahCount": 28,
    "lessonRangeLabel": "Verses 1 to 28"
  },
  {
    "id": 72,
    "name": "Surah Al-Jinn",
    "arabicName": "سُورَةُ الجِنِّ",
    "meaning": "The Jinn",
    "revelationPlace": "Makki",
    "ayahCount": 28,
    "lessonRangeLabel": "Verses 1 to 28"
  },
  {
    "id": 73,
    "name": "Surah Al-Muzzammil",
    "arabicName": "سُورَةُ المُزَّمِّلِ",
    "meaning": "The Enshrouded One",
    "revelationPlace": "Makki",
    "ayahCount": 20,
    "lessonRangeLabel": "Verses 1 to 20"
  },
  {
    "id": 74,
    "name": "Surah Al-Muddaththir",
    "arabicName": "سُورَةُ المُدَّثِّرِ",
    "meaning": "The Cloaked One",
    "revelationPlace": "Makki",
    "ayahCount": 56,
    "lessonRangeLabel": "Verses 1 to 56"
  },
  {
    "id": 75,
    "name": "Surah Al-Qiyaama",
    "arabicName": "سُورَةُ القِيَامَةِ",
    "meaning": "The Resurrection",
    "revelationPlace": "Makki",
    "ayahCount": 40,
    "lessonRangeLabel": "Verses 1 to 40"
  },
  {
    "id": 76,
    "name": "Surah Al-Insaan",
    "arabicName": "سُورَةُ الإِنسَانِ",
    "meaning": "Man",
    "revelationPlace": "Madani",
    "ayahCount": 31,
    "lessonRangeLabel": "Verses 1 to 31"
  },
  {
    "id": 77,
    "name": "Surah Al-Mursalaat",
    "arabicName": "سُورَةُ المُرۡسَلَاتِ",
    "meaning": "The Emissaries",
    "revelationPlace": "Makki",
    "ayahCount": 50,
    "lessonRangeLabel": "Verses 1 to 50"
  },
  {
    "id": 78,
    "name": "Surah An-Naba",
    "arabicName": "سُورَةُ النَّبَإِ",
    "meaning": "The Announcement",
    "revelationPlace": "Makki",
    "ayahCount": 40,
    "lessonRangeLabel": "Verses 1 to 40"
  },
  {
    "id": 79,
    "name": "Surah An-Naazi'aat",
    "arabicName": "سُورَةُ النَّازِعَاتِ",
    "meaning": "Those who drag forth",
    "revelationPlace": "Makki",
    "ayahCount": 46,
    "lessonRangeLabel": "Verses 1 to 46"
  },
  {
    "id": 80,
    "name": "Surah Abasa",
    "arabicName": "سُورَةُ عَبَسَ",
    "meaning": "He frowned",
    "revelationPlace": "Makki",
    "ayahCount": 42,
    "lessonRangeLabel": "Verses 1 to 42"
  },
  {
    "id": 81,
    "name": "Surah At-Takwir",
    "arabicName": "سُورَةُ التَّكۡوِيرِ",
    "meaning": "The Overthrowing",
    "revelationPlace": "Makki",
    "ayahCount": 29,
    "lessonRangeLabel": "Verses 1 to 29"
  },
  {
    "id": 82,
    "name": "Surah Al-Infitaar",
    "arabicName": "سُورَةُ الانفِطَارِ",
    "meaning": "The Cleaving",
    "revelationPlace": "Makki",
    "ayahCount": 19,
    "lessonRangeLabel": "Verses 1 to 19"
  },
  {
    "id": 83,
    "name": "Surah Al-Mutaffifin",
    "arabicName": "سُورَةُ المُطَفِّفِينَ",
    "meaning": "Defrauding",
    "revelationPlace": "Makki",
    "ayahCount": 36,
    "lessonRangeLabel": "Verses 1 to 36"
  },
  {
    "id": 84,
    "name": "Surah Al-Inshiqaaq",
    "arabicName": "سُورَةُ الانشِقَاقِ",
    "meaning": "The Splitting Open",
    "revelationPlace": "Makki",
    "ayahCount": 25,
    "lessonRangeLabel": "Verses 1 to 25"
  },
  {
    "id": 85,
    "name": "Surah Al-Burooj",
    "arabicName": "سُورَةُ البُرُوجِ",
    "meaning": "The Constellations",
    "revelationPlace": "Makki",
    "ayahCount": 22,
    "lessonRangeLabel": "Verses 1 to 22"
  },
  {
    "id": 86,
    "name": "Surah At-Taariq",
    "arabicName": "سُورَةُ الطَّارِقِ",
    "meaning": "The Morning Star",
    "revelationPlace": "Makki",
    "ayahCount": 17,
    "lessonRangeLabel": "Verses 1 to 17"
  },
  {
    "id": 87,
    "name": "Surah Al-A'laa",
    "arabicName": "سُورَةُ الأَعۡلَىٰ",
    "meaning": "The Most High",
    "revelationPlace": "Makki",
    "ayahCount": 19,
    "lessonRangeLabel": "Verses 1 to 19"
  },
  {
    "id": 88,
    "name": "Surah Al-Ghaashiya",
    "arabicName": "سُورَةُ الغَاشِيَةِ",
    "meaning": "The Overwhelming",
    "revelationPlace": "Makki",
    "ayahCount": 26,
    "lessonRangeLabel": "Verses 1 to 26"
  },
  {
    "id": 89,
    "name": "Surah Al-Fajr",
    "arabicName": "سُورَةُ الفَجۡرِ",
    "meaning": "The Dawn",
    "revelationPlace": "Makki",
    "ayahCount": 30,
    "lessonRangeLabel": "Verses 1 to 30"
  },
  {
    "id": 90,
    "name": "Surah Al-Balad",
    "arabicName": "سُورَةُ البَلَدِ",
    "meaning": "The City",
    "revelationPlace": "Makki",
    "ayahCount": 20,
    "lessonRangeLabel": "Verses 1 to 20"
  },
  {
    "id": 91,
    "name": "Surah Ash-Shams",
    "arabicName": "سُورَةُ الشَّمۡسِ",
    "meaning": "The Sun",
    "revelationPlace": "Makki",
    "ayahCount": 15,
    "lessonRangeLabel": "Verses 1 to 15"
  },
  {
    "id": 92,
    "name": "Surah Al-Lail",
    "arabicName": "سُورَةُ اللَّيۡلِ",
    "meaning": "The Night",
    "revelationPlace": "Makki",
    "ayahCount": 21,
    "lessonRangeLabel": "Verses 1 to 21"
  },
  {
    "id": 93,
    "name": "Surah Ad-Dhuhaa",
    "arabicName": "سُورَةُ الضُّحَىٰ",
    "meaning": "The Morning Hours",
    "revelationPlace": "Makki",
    "ayahCount": 11,
    "lessonRangeLabel": "Verses 1 to 11"
  },
  {
    "id": 94,
    "name": "Surah Ash-Sharh",
    "arabicName": "سُورَةُ الشَّرۡحِ",
    "meaning": "The Consolation",
    "revelationPlace": "Makki",
    "ayahCount": 8,
    "lessonRangeLabel": "Verses 1 to 8"
  },
  {
    "id": 95,
    "name": "Surah At-Tin",
    "arabicName": "سُورَةُ التِّينِ",
    "meaning": "The Fig",
    "revelationPlace": "Makki",
    "ayahCount": 8,
    "lessonRangeLabel": "Verses 1 to 8"
  },
  {
    "id": 96,
    "name": "Surah Al-Alaq",
    "arabicName": "سُورَةُ العَلَقِ",
    "meaning": "The Clot",
    "revelationPlace": "Makki",
    "ayahCount": 19,
    "lessonRangeLabel": "Verses 1 to 19"
  },
  {
    "id": 97,
    "name": "Surah Al-Qadr",
    "arabicName": "سُورَةُ القَدۡرِ",
    "meaning": "The Power, Fate",
    "revelationPlace": "Makki",
    "ayahCount": 5,
    "lessonRangeLabel": "Verses 1 to 5"
  },
  {
    "id": 98,
    "name": "Surah Al-Bayyina",
    "arabicName": "سُورَةُ البَيِّنَةِ",
    "meaning": "The Evidence",
    "revelationPlace": "Madani",
    "ayahCount": 8,
    "lessonRangeLabel": "Verses 1 to 8"
  },
  {
    "id": 99,
    "name": "Surah Az-Zalzala",
    "arabicName": "سُورَةُ الزَّلۡزَلَةِ",
    "meaning": "The Earthquake",
    "revelationPlace": "Madani",
    "ayahCount": 8,
    "lessonRangeLabel": "Verses 1 to 8"
  },
  {
    "id": 100,
    "name": "Surah Al-Aadiyaat",
    "arabicName": "سُورَةُ العَادِيَاتِ",
    "meaning": "The Chargers",
    "revelationPlace": "Makki",
    "ayahCount": 11,
    "lessonRangeLabel": "Verses 1 to 11"
  },
  {
    "id": 101,
    "name": "Surah Al-Qaari'a",
    "arabicName": "سُورَةُ القَارِعَةِ",
    "meaning": "The Calamity",
    "revelationPlace": "Makki",
    "ayahCount": 11,
    "lessonRangeLabel": "Verses 1 to 11"
  },
  {
    "id": 102,
    "name": "Surah At-Takaathur",
    "arabicName": "سُورَةُ التَّكَاثُرِ",
    "meaning": "Competition",
    "revelationPlace": "Makki",
    "ayahCount": 8,
    "lessonRangeLabel": "Verses 1 to 8"
  },
  {
    "id": 103,
    "name": "Surah Al-Asr",
    "arabicName": "سُورَةُ العَصۡرِ",
    "meaning": "The Declining Day, Epoch",
    "revelationPlace": "Makki",
    "ayahCount": 3,
    "lessonRangeLabel": "Verses 1 to 3"
  },
  {
    "id": 104,
    "name": "Surah Al-Humaza",
    "arabicName": "سُورَةُ الهُمَزَةِ",
    "meaning": "The Traducer",
    "revelationPlace": "Makki",
    "ayahCount": 9,
    "lessonRangeLabel": "Verses 1 to 9"
  },
  {
    "id": 105,
    "name": "Surah Al-Fil",
    "arabicName": "سُورَةُ الفِيلِ",
    "meaning": "The Elephant",
    "revelationPlace": "Makki",
    "ayahCount": 5,
    "lessonRangeLabel": "Verses 1 to 5"
  },
  {
    "id": 106,
    "name": "Surah Quraish",
    "arabicName": "سُورَةُ قُرَيۡشٍ",
    "meaning": "Quraysh",
    "revelationPlace": "Makki",
    "ayahCount": 4,
    "lessonRangeLabel": "Verses 1 to 4"
  },
  {
    "id": 107,
    "name": "Surah Al-Maa'un",
    "arabicName": "سُورَةُ المَاعُونِ",
    "meaning": "Almsgiving",
    "revelationPlace": "Makki",
    "ayahCount": 7,
    "lessonRangeLabel": "Verses 1 to 7"
  },
  {
    "id": 108,
    "name": "Surah Al-Kawthar",
    "arabicName": "سُورَةُ الكَوۡثَرِ",
    "meaning": "Abundance",
    "revelationPlace": "Makki",
    "ayahCount": 3,
    "lessonRangeLabel": "Verses 1 to 3"
  },
  {
    "id": 109,
    "name": "Surah Al-Kaafiroon",
    "arabicName": "سُورَةُ الكَافِرُونَ",
    "meaning": "The Disbelievers",
    "revelationPlace": "Makki",
    "ayahCount": 6,
    "lessonRangeLabel": "Verses 1 to 6"
  },
  {
    "id": 110,
    "name": "Surah An-Nasr",
    "arabicName": "سُورَةُ النَّصۡرِ",
    "meaning": "Divine Support",
    "revelationPlace": "Madani",
    "ayahCount": 3,
    "lessonRangeLabel": "Verses 1 to 3"
  },
  {
    "id": 111,
    "name": "Surah Al-Masad",
    "arabicName": "سُورَةُ المَسَدِ",
    "meaning": "The Palm Fibre",
    "revelationPlace": "Makki",
    "ayahCount": 5,
    "lessonRangeLabel": "Verses 1 to 5"
  },
  {
    "id": 112,
    "name": "Surah Al-Ikhlaas",
    "arabicName": "سُورَةُ الإِخۡلَاصِ",
    "meaning": "Sincerity",
    "revelationPlace": "Makki",
    "ayahCount": 4,
    "lessonRangeLabel": "Verses 1 to 4"
  },
  {
    "id": 113,
    "name": "Surah Al-Falaq",
    "arabicName": "سُورَةُ الفَلَقِ",
    "meaning": "The Dawn",
    "revelationPlace": "Makki",
    "ayahCount": 5,
    "lessonRangeLabel": "Verses 1 to 5"
  },
  {
    "id": 114,
    "name": "Surah An-Naas",
    "arabicName": "سُورَةُ النَّاسِ",
    "meaning": "Mankind",
    "revelationPlace": "Makki",
    "ayahCount": 6,
    "lessonRangeLabel": "Verses 1 to 6"
  }
];
