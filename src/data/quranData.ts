import { SurahData } from '../types/classroom';
import { SURAH_CATALOG, SurahCatalogItem } from './surahCatalog';

export { SURAH_CATALOG };
export type { SurahCatalogItem };

const surahCache = new Map<number, SurahData>();

export async function loadSurahById(surahId: number): Promise<SurahData | null> {
  const cached = surahCache.get(surahId);
  if (cached) return cached;

  try {
    const res = await fetch(`/data/surahs/${surahId}.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as SurahData;
    surahCache.set(surahId, data);
    return data;
  } catch {
    return SURAHS.find((s) => s.id === surahId) ?? null;
  }
}

export const SURAHS: SurahData[] = [
  {
    id: 67,
    name: 'Surah Al-Mulk',
    arabicName: 'سُورَةُ الْمُلْكِ',
    meaning: 'The Sovereignty',
    revelationPlace: 'Makki',
    lessonRangeLabel: 'Verses 1 to 15',
    ayahs: [
      {
        number: 1,
        arabicNumber: '١',
        segments: [
          { text: 'تَبَارَكَ الَّذِى ', rule: 'normal' },
          { text: 'بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَىْءٍ ', rule: 'normal' },
          { text: 'قَ', rule: 'qalqalah', hint: 'Qalqalah — clear echoing bounce on Qaf' },
          { text: 'دِيرٌ', rule: 'madd', hint: 'Madd Arid lis-Sukun (2–6 beats)' },
        ],
        transliteration: 'Tabarakal-ladhi bi-yadihil-mulku wa huwa ‘ala kulli shay’in qadir',
        translationEn: 'Blessed is He in whose hand is dominion, and He is over all things competent —',
        translationBn: 'মহিমান্বিত তিনি, যাঁর হাতে সর্বময় কর্তৃত্ব এবং তিনি সব কিছুর ওপর সর্বশক্তিমান।',
      },
      {
        number: 2,
        arabicNumber: '٢',
        segments: [
          { text: 'الَّذِى خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَ', rule: 'normal' },
          { text: 'بْ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Ba sakinah' },
          { text: 'لُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ', rule: 'normal' },
        ],
        transliteration: 'Alladhi khalaqal-mawta wal-hayata liyabluwakum ayyukum ahsanu ‘amala, wa huwal-‘Azizul-Ghafur',
        translationEn: 'Who created death and life to test you as to which of you is best in deed — and He is the Exalted in Might, the Forgiving —',
        translationBn: 'যিনি মৃত্যু ও জীবন সৃষ্টি করেছেন তোমাদের পরীক্ষা করার জন্য—কে তোমাদের মধ্যে কর্মে শ্রেষ্ঠ। তিনি পরাক্রমশালী, ক্ষমাশীল।',
      },
      {
        number: 3,
        arabicNumber: '٣',
        segments: [
          { text: 'الَّذِى خَلَقَ سَ', rule: 'normal' },
          { text: 'بْ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Ba' },
          { text: 'عَ سَمَاوَاتٍ طِبَاقًا ۖ ', rule: 'normal' },
          { text: 'مَّا ', rule: 'ghunnah', hint: 'Idgham with Ghunnah (2 beats nasalization)' },
          { text: 'تَرَىٰ فِى خَلْقِ الرَّحْمَـٰنِ ', rule: 'normal' },
          { text: 'مِن تَ', rule: 'ghunnah', hint: 'Ikhfa — soft nasalization (2 beats)' },
          { text: 'فَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ ', rule: 'normal' },
          { text: 'مِن فُ', rule: 'ghunnah', hint: 'Ikhfa before Fa (2 beats)' },
          { text: 'طُورٍ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Alladhi khalaqa sab‘a samawatin tibaqa, ma tara fi khalqir-Rahmani min tafawut, farji‘il-basara hal tara min futur',
        translationEn: 'Who created seven heavens in layers. You do not see in the creation of the Most Merciful any inconsistency. So return your vision to the sky — do you see any breaks?',
        translationBn: 'যিনি স্তরে স্তরে সাত আকাশ সৃষ্টি করেছেন। দয়াময়ের সৃষ্টিতে তুমি কোনো অসামঞ্জস্য দেখতে পাবে না। আবার দৃষ্টি ফিরাও—কোনো ত্রুটি দেখতে পাও কি?',
      },
      {
        number: 4,
        arabicNumber: '٤',
        segments: [
          { text: 'ثُ', rule: 'normal' },
          { text: 'مَّ ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Meem (2 beats)' },
          { text: 'ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَ', rule: 'normal' },
          { text: 'نقَ', rule: 'ghunnah', hint: 'Ikhfa before Qaf (2 beats)' },
          { text: 'لِ', rule: 'normal' },
          { text: 'بْ ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Ba' },
          { text: 'إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ', rule: 'madd', hint: 'Madd Arid lis-Sukun at verse pause' },
        ],
        transliteration: 'Thummar-ji‘il-basara karratayni yanqalib ilaykal-basaru khasi’an wa huwa hasir',
        translationEn: 'Then return your vision twice again. Your vision will return to you humbled while it is fatigued.',
        translationBn: 'অতঃপর তুমি বারবার দৃষ্টি ফিরাও; সেই দৃষ্টি ব্যর্থ ও ক্লান্ত হয়ে তোমার দিকেই ফিরে আসবে।',
      },
      {
        number: 5,
        arabicNumber: '٥',
        segments: [
          { text: 'وَلَقَ', rule: 'normal' },
          { text: 'دْ ', rule: 'qalqalah', hint: 'Qalqalah on Dal sakinah' },
          { text: 'زَيَّ', rule: 'normal' },
          { text: 'نَّا ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'السَّمَ', rule: 'normal' },
          { text: 'آءَ ', rule: 'madd', hint: 'Madd Muttasil (4–5 beats elongation)' },
          { text: 'الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَ', rule: 'normal' },
          { text: 'دْ', rule: 'qalqalah', hint: 'Qalqalah on Dal' },
          { text: 'نَا لَهُمْ عَذَابَ السَّعِيرِ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Wa laqad zayyannas-sama’ad-dunya bimasabiha wa ja‘alnaha rujuman lish-shayatini wa a‘tadna lahum ‘adhabas-sa‘ir',
        translationEn: 'And We have certainly beautified the nearest heaven with lamps and have made from them what is thrown at the devils and have prepared for them the punishment of the Blaze.',
        translationBn: 'আমি নিকটবর্তী আকাশকে প্রদীপমালা দ্বারা সুসজ্জিত করেছি এবং সেগুলোকে শয়তানদের বিতাড়নের উপকরণ বানিয়েছি। আর তাদের জন্য প্রস্তুত রেখেছি জ্বলন্ত আগুনের শাস্তি।',
      },
      {
        number: 6,
        arabicNumber: '٦',
        segments: [
          { text: 'وَلِلَّذِينَ كَفَرُوا بِرَبِّهِمْ عَذَابُ جَهَ', rule: 'normal' },
          { text: 'نَّ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'مَ ۖ وَبِئْسَ الْمَصِيرُ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Wa lilladhina kafaru bi-rabbihim ‘adhabu jahannam, wa bi’sal-masir',
        translationEn: 'And for those who disbelieved in their Lord is the punishment of Hell, and wretched is the destination.',
        translationBn: 'যারা তাদের প্রতিপালককে অস্বীকার করেছে, তাদের জন্য রয়েছে জাহান্নামের শাস্তি; আর তা কতই না নিকৃষ্ট প্রত্যাবর্তনস্থল।',
      },
      {
        number: 7,
        arabicNumber: '٧',
        segments: [
          { text: 'إِذَآ أُلْقُوا فِيهَا سَمِعُوا لَهَا شَهِيقًا وَهِىَ تَفُورُ', rule: 'madd', hint: 'Madd Munfasil (4–5 beats) at opening' },
        ],
        transliteration: 'Idha ulqu fiha sami‘u laha shahiqan wa hiya tafur',
        translationEn: 'When they are thrown into it, they hear from it a dreadful inhaling while it boils up.',
        translationBn: 'যখন তাদের তাতে নিক্ষেপ করা হবে, তখন তারা এর ভয়ঙ্কর গর্জন শুনতে পাবে, আর তা উথলে উঠবে।',
      },
      {
        number: 8,
        arabicNumber: '٨',
        segments: [
          { text: 'تَكَادُ تَمَيَّزُ مِنَ الْغَيْظِ ۖ كُلَّمَ', rule: 'normal' },
          { text: 'آ أُ', rule: 'madd', hint: 'Madd Munfasil (4–5 beats)' },
          { text: 'لْقِىَ فِيهَا فَوْجٌ سَأَلَهُمْ خَزَنَتُهَ', rule: 'normal' },
          { text: 'آ أَ', rule: 'madd', hint: 'Madd Munfasil (4–5 beats)' },
          { text: 'لَمْ يَأْتِكُمْ نَذِيرٌ', rule: 'normal' },
        ],
        transliteration: 'Takadu tamayyazu minal-ghayz, kullama ulqiya fiha fawjun sa’alahum khazanatuha alam ya’tikum nadhir',
        translationEn: 'It almost bursts with rage. Every time a company is thrown into it, its keepers ask them, "Did there not come to you a warner?"',
        translationBn: 'ক্রোধে যেন তা ফেটে পড়বে! যখনই কোনো দলকে তাতে নিক্ষেপ করা হবে, এর রক্ষীরা জিজ্ঞাসা করবে, "তোমাদের কাছে কি কোনো সতর্ককারী আসেনি?"',
      },
      {
        number: 9,
        arabicNumber: '٩',
        segments: [
          { text: 'قَالُوا بَلَىٰ قَ', rule: 'normal' },
          { text: 'دْ ', rule: 'qalqalah', hint: 'Qalqalah on Dal' },
          { text: 'جَ', rule: 'normal' },
          { text: 'آءَ', rule: 'madd', hint: 'Madd Muttasil (4–5 beats)' },
          { text: 'نَا نَذِيرٌ فَكَذَّ', rule: 'normal' },
          { text: 'بْ', rule: 'qalqalah', hint: 'Qalqalah on Ba' },
          { text: 'نَا وَقُلْنَا مَا نَزَّلَ اللَّهُ ', rule: 'normal' },
          { text: 'مِن شَ', rule: 'ghunnah', hint: 'Ikhfa before Sheen (2 beats)' },
          { text: 'ىْءٍ إِنْ أَ', rule: 'normal' },
          { text: 'نتُ', rule: 'ghunnah', hint: 'Ikhfa before Ta (2 beats)' },
          { text: 'مْ إِلَّا فِى ضَلَالٍ كَبِيرٍ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Qalu bala qad ja’ana nadhirun fakadhdhabna wa qulna ma nazzalallahu min shay’in in antum illa fi dalalin kabir',
        translationEn: 'They will say, "Yes, a warner had come to us, but we denied and said, Allah has not sent down anything. You are not but in great error."',
        translationBn: 'তারা বলবে, "হ্যাঁ, আমাদের কাছে সতর্ককারী এসেছিল, কিন্তু আমরা মিথ্যা প্রতিপন্ন করেছিলাম এবং বলেছিলাম—আল্লাহ কিছুই নাজিল করেননি; তোমরা তো মহাভ্রান্তিতে আছো।"',
      },
      {
        number: 10,
        arabicNumber: '١٠',
        segments: [
          { text: 'وَقَالُوا لَوْ كُ', rule: 'normal' },
          { text: 'نَّا ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'نَسْمَعُ أَوْ نَعْقِلُ مَا كُ', rule: 'normal' },
          { text: 'نَّا ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'فِىٓ أَصْحَابِ السَّعِيرِ', rule: 'madd', hint: 'Madd Munfasil (4–5 beats)' },
        ],
        transliteration: 'Wa qalu law kunna nasma‘u aw na‘qilu ma kunna fi as-habis-sa‘ir',
        translationEn: 'And they will say, "If only we had been listening or reasoning, we would not be among the companions of the Blaze."',
        translationBn: 'আর তারা বলবে, "যদি আমরা শুনতাম অথবা বিবেক-বুদ্ধি খাটাতাম, তবে আমরা জাহান্নামের অধিবাসীদের অন্তর্ভুক্ত হতাম না।"',
      },
      {
        number: 11,
        arabicNumber: '١١',
        segments: [
          { text: 'فَاعْتَرَفُوا بِذَ', rule: 'normal' },
          { text: 'نۢبِ', rule: 'ghunnah', hint: 'Iqlab — Noon turns to soft Meem before Ba (2 beats)' },
          { text: 'هِمْ فَسُحْقًا لِّأَصْحَابِ السَّعِيرِ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Fa‘tarafu bi-dhanbihim fasuhqan li-as-habis-sa‘ir',
        translationEn: 'And they will admit their sin, so away with the companions of the Blaze.',
        translationBn: 'অতঃপর তারা তাদের অপরাধ স্বীকার করবে; সুতরাং ধ্বংস হোক জ্বলন্ত আগুনের অধিবাসীরা।',
      },
      {
        number: 12,
        arabicNumber: '١٢',
        segments: [
          { text: 'إِ', rule: 'normal' },
          { text: 'نَّ ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'الَّذِينَ يَخْشَوْنَ رَبَّهُم بِالْغَيْبِ لَهُم ', rule: 'normal' },
          { text: 'مَّ', rule: 'ghunnah', hint: 'Idgham Shafawi (Meem into Meem with Ghunnah)' },
          { text: 'غْفِرَةٌ وَأَ', rule: 'normal' },
          { text: 'جْ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Jeem' },
          { text: 'رٌ كَبِيرٌ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Innal-ladhina yakhshawna rabbahum bil-ghaybi lahum maghfiratun wa ajrun kabir',
        translationEn: 'Indeed, those who fear their Lord unseen will have forgiveness and great reward.',
        translationBn: 'নিশ্চয়ই যারা না দেখে তাদের প্রতিপালককে ভয় করে, তাদের জন্য রয়েছে ক্ষমা ও মহাপুরস্কার।',
      },
      {
        number: 13,
        arabicNumber: '١٣',
        segments: [
          { text: 'وَأَسِرُّوا قَوْلَكُمْ أَوِ ا', rule: 'normal' },
          { text: 'جْ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Jeem' },
          { text: 'هَرُوا بِهِۦٓ ۖ إِ', rule: 'madd', hint: 'Madd Silah Kubra (4–5 beats)' },
          { text: 'نَّهُۥ ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon' },
          { text: 'عَلِيمٌ بِذَاتِ الصُّدُورِ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Wa asirru qawlakum awij-haru bih, innahu ‘alimun bi-dhatis-sudur',
        translationEn: 'And conceal your speech or publicize it; indeed, He is Knowing of that within the breasts.',
        translationBn: 'তোমরা তোমাদের কথা গোপন রাখো বা প্রকাশ করো, নিশ্চয়ই তিনি অন্তরের সব খবর সম্পর্কে অবগত।',
      },
      {
        number: 14,
        arabicNumber: '١٤',
        segments: [
          { text: 'أَلَا يَعْلَمُ مَنْ خَلَقَ وَهُوَ اللَّطِيفُ الْخَبِيرُ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Ala ya‘lamu man khalaqa wa huwal-Latiful-Khabir',
        translationEn: 'Does He who created not know, while He is the Subtle, the Acquainted?',
        translationBn: 'যিনি সৃষ্টি করেছেন, তিনি কি জানেন না? তিনি সূক্ষ্মদর্শী ও সম্যক অবগত।',
      },
      {
        number: 15,
        arabicNumber: '١٥',
        segments: [
          { text: 'هُوَ الَّذِى جَعَلَ لَكُمُ الْأَرْضَ ذَلُولًا فَامْشُوا فِى مَنَاكِبِهَا وَكُلُوا ', rule: 'normal' },
          { text: 'مِن رِّ', rule: 'normal' },
          { text: 'زْقِهِۦ ۖ وَإِلَيْهِ النُّشُورُ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Huwal-ladhi ja‘ala lakumul-arda dhalulan famshu fi manakibiha wa kulu min rizqih, wa ilayhin-nushur',
        translationEn: 'It is He who made the earth tame for you — so walk among its slopes and eat of His provision — and to Him is the resurrection.',
        translationBn: 'তিনিই তোমাদের জন্য পৃথিবীকে সুগম করেছেন; অতএব তোমরা এর দিগন্তে বিচরণ করো এবং তাঁর দেওয়া রিজিক ভোগ করো। আর তাঁরই কাছে পুনরুত্থান।',
      },
    ],
  },
  {
    id: 1,
    name: 'Surah Al-Fatihah',
    arabicName: 'سُورَةُ الْفَاتِحَةِ',
    meaning: 'The Opening',
    revelationPlace: 'Makki',
    lessonRangeLabel: 'Verses 1 to 7',
    ayahs: [
      {
        number: 1,
        arabicNumber: '١',
        segments: [
          { text: 'بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ', rule: 'madd', hint: 'Madd Arid lis-Sukun (2–6 beats)' },
        ],
        transliteration: 'Bismillahir-Rahmanir-Rahim',
        translationEn: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
        translationBn: 'পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে।',
      },
      {
        number: 2,
        arabicNumber: '٢',
        segments: [
          { text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Al-hamdu lillahi Rabbil-‘alamin',
        translationEn: 'All praise is due to Allah, Lord of the worlds —',
        translationBn: 'সকল প্রশংসা জগতসমূহের প্রতিপালক আল্লাহর জন্য।',
      },
      {
        number: 3,
        arabicNumber: '٣',
        segments: [
          { text: 'الرَّحْمَـٰنِ الرَّحِيمِ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Ar-Rahmanir-Rahim',
        translationEn: 'The Entirely Merciful, the Especially Merciful,',
        translationBn: 'পরম করুণাময় ও অসীম দয়ালু।',
      },
      {
        number: 4,
        arabicNumber: '٤',
        segments: [
          { text: 'مَالِكِ يَوْمِ الدِّينِ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Maliki yawmid-din',
        translationEn: 'Sovereign of the Day of Recompense.',
        translationBn: 'প্রতিদান দিবসের মালিক।',
      },
      {
        number: 5,
        arabicNumber: '٥',
        segments: [
          { text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Iyyaka na‘budu wa iyyaka nasta‘in',
        translationEn: 'It is You we worship and You we ask for help.',
        translationBn: 'আমরা কেবল আপনারই ইবাদত করি এবং আপনারই নিকট সাহায্য প্রার্থনা করি।',
      },
      {
        number: 6,
        arabicNumber: '٦',
        segments: [
          { text: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Ihdinas-siratal-mustaqim',
        translationEn: 'Guide us to the straight path —',
        translationBn: 'আমাদের সরল সঠিক পথ প্রদর্শন করুন।',
      },
      {
        number: 7,
        arabicNumber: '٧',
        segments: [
          { text: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا ', rule: 'normal' },
          { text: 'الضَّآلِّ', rule: 'madd', hint: 'Madd Lazim Kalimi Muthaqqal (6 full beats)' },
          { text: 'ينَ', rule: 'madd', hint: 'Madd Arid lis-Sukun' },
        ],
        transliteration: 'Siratal-ladhina an‘amta ‘alayhim ghayril-maghdubi ‘alayhim wa lad-dallin',
        translationEn: 'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.',
        translationBn: 'তাদের পথ, যাদের আপনি অনুগ্রহ করেছেন; তাদের পথ নয় যারা অভিশপ্ত বা পথভ্রষ্ট হয়েছে।',
      },
    ],
  },
  {
    id: 108,
    name: 'Surah Al-Kawthar',
    arabicName: 'سُورَةُ الْكَوْثَرِ',
    meaning: 'The Abundance',
    revelationPlace: 'Makki',
    lessonRangeLabel: 'Verses 1 to 3',
    ayahs: [
      {
        number: 1,
        arabicNumber: '١',
        segments: [
          { text: 'إِ', rule: 'normal' },
          { text: 'نَّ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'آ ', rule: 'madd', hint: 'Madd Munfasil (4–5 beats)' },
          { text: 'أَعْطَيْنَاكَ الْكَوْثَرَ', rule: 'normal' },
        ],
        transliteration: 'Inna a‘taynakal-Kawthar',
        translationEn: 'Indeed, We have granted you, [O Muhammad], al-Kawthar.',
        translationBn: 'নিশ্চয়ই আমি আপনাকে কাউসার (অজস্র কল্যাণ) দান করেছি।',
      },
      {
        number: 2,
        arabicNumber: '٢',
        segments: [
          { text: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', rule: 'normal' },
        ],
        transliteration: 'Fasalli li-rabbika wanhar',
        translationEn: 'So pray to your Lord and sacrifice [to Him alone].',
        translationBn: 'অতএব আপনার প্রতিপালকের উদ্দেশ্যে সালাত আদায় করুন এবং কুরবানি করুন।',
      },
      {
        number: 3,
        arabicNumber: '٣',
        segments: [
          { text: 'إِ', rule: 'normal' },
          { text: 'نَّ ', rule: 'ghunnah', hint: 'Ghunnah Mushaddadah on Noon (2 beats)' },
          { text: 'شَانِئَكَ هُوَ الْأَ', rule: 'normal' },
          { text: 'بْ', rule: 'qalqalah', hint: 'Qalqalah Sughra on Ba sakinah' },
          { text: 'تَرُ', rule: 'normal' },
        ],
        transliteration: 'Inna shani’aka huwal-abtar',
        translationEn: 'Indeed, your enemy is the one cut off.',
        translationBn: 'নিশ্চয়ই আপনার প্রতি বিদ্বেষ পোষণকারীই তো নির্বংশ।',
      },
    ],
  },
];
