import { ArchitectureFeature, HistoryEpoch, MuseumArtifact } from '../types/moenjodaro';

export const HISTORY_EPOCHS: HistoryEpoch[] = [
  {
    id: 'early-harappan',
    years: 'c. 3300 – 2600 BCE',
    en: {
      phase: '01 · Early Beginnings',
      title: 'Farming Villages Along the Indus',
      summary:
        'Before Mohenjo-daro became a giant city, small farming towns grew along the fertile Indus floodplain in Sindh. Potters spun early clay jars, copper smiths learned metal craft, and trade routes linked hills to river valleys.',
      highlights: [
        'People grew wheat, barley, peas, and cotton beside seasonal river floods.',
        'Early potters painted leaf and bull patterns on fired clay pots.',
        'Villages shared brick sizes and bead-making skills across Sindh and Balochistan.',
      ],
    },
    ur: {
      phase: '۰۱ · ابتدائی دور',
      title: 'دریائے سندھ کے کنارے ابتدائی بستیاں',
      summary:
        'موہنجو داڑو کے عظیم شہر بننے سے پہلے سندھ کے زرخیز میدانوں میں چھوٹی زرعی بستیاں آباد ہوئیں۔ یہاں گندم، جو اور کپاس کاشت کی جاتی اور مٹی کے برتن بنائے جاتے تھے۔',
      highlights: [
        'دریا کے موسمی سیلاب کی زرخیز مٹی میں گندم، جو اور کپاس اگائی جاتی تھی۔',
        'کمہار پکی مٹی کے برتنوں پر خوبصورت نقش و نگار بناتے تھے۔',
        'اینٹیں بنانے اور منکے تراشنے کے فن نے تجارتی روابط کو مضبوط کیا۔',
      ],
    },
  },
  {
    id: 'mature-harappan',
    years: 'c. 2600 – 1900 BCE',
    en: {
      phase: '02 · Golden City Peak',
      title: '40,000 Citizens Across 300 Hectares',
      summary:
        'Mohenjo-daro spanned roughly 240 to 300 hectares along the Indus—housing 40,000 to 41,000 people on 10-meter-wide avenues and straight side lanes, with zero royal palaces or war monuments.',
      highlights: [
        'Fortified Citadel mound with thick brick walls and bastions held the Great Bath and Granary.',
        'More than 700 brick wells and covered street drains kept every neighborhood clean.',
        'Merchants used square soapstone seals and stone cube weights across sea trade to Mesopotamia.',
      ],
    },
    ur: {
      phase: '۰۲ · سنہری عروج',
      title: 'تین سو ہیکٹر میں چالیس ہزار آبادی',
      summary:
        '۲۶۰۰ ق م تک موہنجو داڑو ۲۴۰ سے ۳۰۰ ہیکٹر پر پھیل گیا۔ چالیس ہزار سے زائد شہری ۱۰ میٹر چوڑی سڑکوں اور سیدھی گلیوں میں بغیر کسی شاہی محل کے رہتے تھے۔',
      highlights: [
        'مضبوط دیواروں اور برجوں والے قلعہ ٹیلے پر عظیم حمام اور غلہ گودام قائم تھے۔',
        'سات سو سے زائد کنوؤں اور ڈھکی نالیوں نے صفائی کا بہترین نظام دیا۔',
        'تاجر صابنی پتھر کی مہروں اور معیاری باٹوں سے خلیج و میسوپوٹیمیا تک تجارت کرتے تھے۔',
      ],
    },
  },
  {
    id: 'late-decline',
    years: 'c. 1900 – 1700 BCE',
    en: {
      phase: '03 · Gradual Farewell & The 44 Skeletons',
      title: 'Shifting Rivers & The Myth of "Mound of the Dead"',
      summary:
        'No battle or invasion destroyed Mohenjo-daro. Only 42 to 44 scattered skeletons were ever found in late upper lanes like Deadman Lane (HR-A) and DK-G—modern bone analysis proved zero weapon wounds, showing peaceful decline as rains failed.',
      highlights: [
        'Modern bone studies (Kenneth Kennedy) debunked the old massacre theory—skulls show weathering, not swords.',
        'No formal city cemetery existed inside Mohenjo-daro; late-phase squatters buried a few dozen dead in ruins.',
        'Weaker monsoons and Indus river shifts led families to gradually migrate east.',
      ],
    },
    ur: {
      phase: '۰۳ · بتدریج زوال اور ۴۴ ڈھانچے',
      title: 'بدلتا دریا اور "مردوں کے ٹیلے" کی حقیقت',
      summary:
        'موہنجو داڑو کسی جنگ سے تباہ نہیں ہوا۔ ایچ آر (ڈیڈ مین لین) اور ڈی کے جی میں ملنے والے ۴۲ تا ۴۴ ڈھانچوں پر جدید سائنسی تحقیق نے ثابت کیا کہ ان پر تلوار یا جنگ کا کوئی زخم نہیں تھا۔',
      highlights: [
        'ماہرِ بشریات کینیتھ کینیڈی نے ثابت کیا کہ ہڈیوں پر نشانات موسمی اثرات کے تھے، جنگ کے نہیں۔',
        'شہر کے اندر کوئی باقاعدہ قبرستان نہیں ملا؛ یہ آخری دور کے چند افراد کے آثار تھے۔',
        'بارشوں کی کمی اور دریائے سندھ کے رخ بدلنے پر خاندان مشرق کی طرف ہجرت کر گئے۔',
      ],
    },
  },
  {
    id: 'kushan-stupa',
    years: 'c. 150 – 300 CE',
    en: {
      phase: '04 · Two Thousand Years Later',
      title: 'A Buddhist Stupa Above Buried History',
      summary:
        'Long after the Indus city was forgotten under sand hills, Kushan-era Buddhist monks built a domed brick stupa and monastery on the tallest mound—having no idea a 2,500-BCE metropolis slept right under their feet.',
      highlights: [
        'Monks constructed a stepped circular stupa and quiet meditation cells.',
        'Kushan copper coins and painted plaster survived inside the upper layers.',
        'This visible hill later drew explorers straight to Mohenjo-daro in 1922.',
      ],
    },
    ur: {
      phase: '۰۴ · دو ہزار سال بعد',
      title: 'دفن شہر کے اوپر بدھ اسٹوپا',
      summary:
        'شہر کے ویران ہونے کے دو ہزار سال بعد کشان عہد کے بدھ بھکشوؤں نے سب سے اونچے ٹیلے پر اسٹوپا اور خانقاہ بنائی، اس بات سے بے خبر کہ ان کے نیچے ایک قدیم شہر سو رہا ہے۔',
      highlights: [
        'سب سے اونچے ٹیلے پر گنبد نما اسٹوپا اور راہبوں کے کمرے بنائے گئے۔',
        'اوپری تہوں سے کشان دور کے تانبے کے سکے ملے ہیں۔',
        'یہی نمایاں ٹیلا ۱۹۲۲ میں آثارِ قدیمہ کے ماہرین کی توجہ کا مرکز بنا۔',
      ],
    },
  },
  {
    id: 'discovery-1922',
    years: '1922 CE – Present',
    en: {
      phase: '05 · Modern Discovery',
      title: 'Uncovered by R.D. Banerji & UNESCO',
      summary:
        'In 1922, archaeologist R.D. Banerji dug beneath the Kushan stupa and found ancient Harappan seals. Sir John Marshall announced a lost Bronze Age civilization in 1924, and today Mohenjo-daro is a UNESCO World Heritage Site.',
      highlights: [
        'Major digs in the 1920s–1960s mapped SD, HR, VS, DK-G, and L areas.',
        'UNESCO added Mohenjo-daro to the World Heritage List in 1980.',
        'Conservation teams protect ancient baked bricks from rising groundwater salt.',
      ],
    },
    ur: {
      phase: '۰۵ · جدید دریافت',
      title: '۱۹۲۲ء کی کھدائی اور عالمی ورثہ',
      summary:
        '۱۹۲۲ میں آر ڈی بنرجی نے اسٹوپے کے نیچے کھدائی کی تو قدیم مہریں برآمد ہوئیں۔ ۱۹۲۴ میں سر جان مارشل نے دنیا کو وادیِ سندھ کی تہذیب سے روشناس کرایا۔',
      highlights: [
        '۱۹۲۰ سے ۱۹۶۰ کی دہائی تک وسیع کھدائی میں مختلف محلے دریافت ہوئے۔',
        '۱۹۸۰ میں یونیسکو نے اسے عالمی ثقافتی ورثہ قرار دیا۔',
        'ماہرین زیرِ زمین نمک سے اینٹوں کو بچانے کے لیے مسلسل تحفظ کا کام کر رہے ہیں۔',
      ],
    },
  },
];

export const MUSEUM_ARTIFACTS: MuseumArtifact[] = [
  {
    id: 'dancing-girl',
    accession: 'MJD-HR-5721',
    modelType: 'bronze-figure',
    findSpot: 'HR Area · Lower Town',
    period: 'c. 2500 BCE',
    material: 'Cast Bronze (Lost-Wax)',
    dimensions: '10.5 × 5.0 cm',
    inspectTargetId: 'crafts',
    en: {
      title: 'The Dancing Girl',
      subtitle: 'Confident bronze statue with 25 bangles',
      description:
        'One of the world’s earliest bronze statues, showing a young woman standing with one hand on her hip and twenty-five bangles stacked up her left arm.',
      story:
        'Artisans sculpted her in beeswax first, wrapped the wax in clay, melted the wax out, and poured hot liquid bronze inside—a skilled method still used thousands of years later.',
    },
    ur: {
      title: 'کانسی کی رقاصہ',
      subtitle: 'پچیس چوڑیوں والی مشہور کانسی کی مورتی',
      description:
        'قدیم دنیا کے نادر ترین کانسی کے مجسموں میں سے ایک، جس میں ایک لڑکی کمر پر ہاتھ رکھے کھڑی ہے اور اس کے بائیں بازو میں ۲۵ چوڑیاں ہیں۔',
      story:
        'کاریگروں نے پہلے موم سے مجسمہ بنایا، اس پر مٹی کا سانچہ چڑھایا، پھر موم پگھلا کر پگھلی ہوئی کانسی انڈیل کر یہ شاہکار تیار کیا۔',
    },
  },
  {
    id: 'unicorn-seal',
    accession: 'MJD-DK-4108',
    modelType: 'seal',
    findSpot: 'DK-G Area · Central Market',
    period: 'c. 2600–1900 BCE',
    material: 'Fired White Steatite (Soapstone)',
    dimensions: '3.2 × 3.2 × 0.9 cm',
    inspectTargetId: 'seals-trade',
    en: {
      title: 'Unicorn Stamp Seal',
      subtitle: 'Carved merchant seal with Indus signs',
      description:
        'A crisp square soapstone stamp carved with a horned bull-like unicorn standing over an offering stand and a line of short Indus writing on top.',
      story:
        'Merchants pressed seals into wet clay lumps tied over cargo jars and cloth bags. If the clay arrived unbroken, buyers knew nobody had opened the shipment.',
    },
    ur: {
      title: 'یونیکورن مہر',
      subtitle: 'قدیم رسم الخط والی تجارتی مہر',
      description:
        'سفید پکے ہوئے صابنی پتھر کی چوکور مہر جس پر یک سینگ جانور کی تصویر اور اوپر قدیم سندھی تحریر کندہ ہے۔',
      story:
        'تاجر سامان کی بوریوں اور مٹکوں پر گیلی مٹی لگا کر اس مہر کی چھاپ لگاتے تھے تاکہ تجارت میں امانت اور شناخت برقرار رہے۔',
    },
  },
  {
    id: 'priest-king',
    accession: 'MJD-DK-1909',
    modelType: 'priest-bust',
    findSpot: 'DK-B Area · Lower Town',
    period: 'c. 2400 BCE',
    material: 'Carved Steatite Limestone',
    dimensions: '17.5 × 11.0 cm',
    inspectTargetId: 'pillared-hall',
    en: {
      title: 'The Priest-King Bust',
      subtitle: 'Bearded leader in trefoil-patterned robe',
      description:
        'A calm, bearded figure wearing a headband with a circular jewel and a carved robe decorated with three-leaf trefoil patterns.',
      story:
        'Though nicknamed the "Priest-King" by early diggers, Mohenjo-daro shows no royal crowns or palaces—he may have been a respected civic elder or religious leader.',
    },
    ur: {
      title: 'پجاری بادشاہ کا مجسمہ',
      subtitle: 'تین پتیوں والی شال اوڑھے داڑھی والا مجسمہ',
      description:
        'صابنی پتھر سے تراشا گیا ایک پروقار مجسمہ جس کے ماتھے پر گول ٹیکا اور کندھے پر تین پتیوں کے نقش والی چادر ہے۔',
      story:
        'ابتدائی ماہرین نے اسے پجاری بادشاہ کہا، مگر شہر میں شاہی محلات نہ ہونے کی وجہ سے غالباً یہ کوئی معزز شہری بزرگ یا روحانی رہنما تھے۔',
    },
  },
  {
    id: 'rohri-weights',
    accession: 'MJD-VS-2814',
    modelType: 'weights',
    findSpot: 'VS & Market Streets',
    period: 'c. 2600–1900 BCE',
    material: 'Polished Banded Rohri Chert',
    dimensions: '1.2 cm – 6.8 cm cubes',
    inspectTargetId: 'chert-weights',
    en: {
      title: 'Standardized Chert Weights',
      subtitle: 'Exact stone cubes used city-wide',
      description:
        'A matching set of striped flint cubes polished to mirror smoothness, following exact ratios of 1, 2, 4, 8, 16, 32, and 64.',
      story:
        'Cut from local Rohri hills in Sindh, identical cube weights appear across hundreds of Indus towns—proving strict, honest trade rules over a huge region.',
    },
    ur: {
      title: 'روہڑی چرٹ کے معیاری باٹ',
      subtitle: 'یکساں ریاضیاتی تناسب والے پتھر کے باٹ',
      description:
        'چمکدار دھاری دار پتھر کے مکعب باٹ جو ۱، ۲، ۴، ۸، ۱۶، ۳۲ اور ۶۴ کے درست تناسب میں تراشے گئے تھے۔',
      story:
        'سندھ کے روہڑی پہاڑوں کے پتھر سے بنے یہ باٹ پوری وادیِ سندھ میں یکساں ملتے ہیں، جو منصفانہ تجارت کا ثبوت ہیں۔',
    },
  },
  {
    id: 'painted-jar',
    accession: 'MJD-SD-0842',
    modelType: 'painted-jar',
    findSpot: 'Courtyard Kitchens',
    period: 'c. 2500 BCE',
    material: 'Wheel-Thrown Terracotta Clay',
    dimensions: '62.0 × 38.0 cm',
    inspectTargetId: 'pottery-life',
    en: {
      title: 'Black-on-Red Storage Jar',
      subtitle: 'Wheel-spun clay jar with leaf designs',
      description:
        'A tall, smooth red clay storage vessel painted with black bands, waves, and pipal leaves before firing in hot brick ovens.',
      story:
        'Families sank the pointed bottoms of these jars into cool dirt floors to store wheat, barley, sesame oil, or fermented drinks.',
    },
    ur: {
      title: 'لال و سیاہ منقش مٹکا',
      subtitle: 'پتوں اور لکیروں کے نقش والا مٹی کا گھڑا',
      description:
        'چاک پر بنا لال مٹی کا بڑا مٹکا جس پر بھٹی میں پکانے سے پہلے سیاہ رنگ سے پیپل کے پتے اور لہریں بنائی گئیں۔',
      story:
        'گھر والے ان کا نوکدار نچلا حصہ کچے فرش میں دبا کر رکھتے تاکہ اناج اور تیل ٹھنڈا اور محفوظ رہے۔',
    },
  },
  {
    id: 'toy-bullock-cart',
    accession: 'MJD-HR-3319',
    modelType: 'cart',
    findSpot: 'First Street & HR Lane',
    period: 'c. 2500 BCE',
    material: 'Hand-Molded Fired Terracotta',
    dimensions: '14.5 × 9.0 cm',
    inspectTargetId: 'crafts',
    en: {
      title: 'Terracotta Toy Bullock Cart',
      subtitle: 'Children’s toy matching real street carts',
      description:
        'A tiny baked-clay cart with removable solid clay wheels and wooden axle holes, modeled directly after full-sized farm wagons.',
      story:
        'Comparing these little toys with real wheel ruts in Mohenjo-daro’s streets shows us the exact width and build of Indus transport carts—a design still seen in rural Sindh today!',
    },
    ur: {
      title: 'مٹی کی کھلونا بیل گاڑی',
      subtitle: 'بچوں کا کھلونا جو اصل گاڑیوں کی نقل ہے',
      description:
        'پکی مٹی سے بنی چھوٹی بیل گاڑی جس کے ٹھوس پہیے گھوم سکتے تھے، یہ گلیوں میں چلنے والی اصل گاڑیوں کا نمونہ ہے۔',
      story:
        'ان کھلونوں اور گلیوں میں پہیوں کے نشانات سے ہمیں قدیم ٹرانسپورٹ کی ساخت معلوم ہوتی ہے جو آج بھی سندھ کے دیہات میں نظر آتی ہے۔',
    },
  },
  {
    id: 'carnelian-bangles',
    accession: 'MJD-DK-7244',
    modelType: 'bangles',
    findSpot: 'Craft Quarter & Citadel',
    period: 'c. 2500 BCE',
    material: 'Etched Carnelian & Blue Faience',
    dimensions: '6.5 cm diameter',
    inspectTargetId: 'seals-trade',
    en: {
      title: 'Carnelian Beads & Stoneware Bangles',
      subtitle: 'Long drilled red beads exported overseas',
      description:
        'Lustrous red-orange carnelian beads drilled lengthwise with tiny stone drills, paired with glassy blue faience and hard stoneware bangles.',
      story:
        'Indus bead-makers had the best drilling tech of the Bronze Age—their long red carnelian beads have been found in royal graves thousands of kilometers away in Ur, Iraq.',
    },
    ur: {
      title: 'عقیق کے منکے اور چوڑیاں',
      subtitle: 'دور دراز ممالک کو برآمد ہونے والے زیورات',
      description:
        'گہرے لال عقیق کے لمبے منکے جن میں باریک سوراخ کیے گئے ہیں، اور نیلے فایانس و پکی مٹی کی چوڑیاں۔',
      story:
        'وادیِ سندھ کے کاریگر سخت پتھروں میں سوراخ کرنے کے ماہر تھے؛ ان کے بنائے عقیق کے منکے عراق کے قدیم شاہی مقبروں سے بھی ملے ہیں۔',
    },
  },
  {
    id: 'copper-blade',
    accession: 'MJD-VS-1180',
    modelType: 'copper-axe',
    findSpot: 'DK-G & Copper Smithy',
    period: 'c. 2500 BCE',
    material: 'Hammered Copper-Tin Bronze',
    dimensions: '19.0 × 6.2 cm',
    inspectTargetId: 'crafts',
    en: {
      title: 'Flat Copper Axe & Tools',
      subtitle: 'Everyday carpenter and builder tools',
      description:
        'Simple, tough flat-cast copper and bronze axe heads, chisels, and saws used for cutting roof timber and shaping bricks.',
      story:
        'Notice how Indus metalworkers made far more carpenter tools, fishhooks, razors, and needles than war weapons—fitting a peaceful trading city.',
    },
    ur: {
      title: 'تانبے کا کلہاڑا اور اوزار',
      subtitle: 'بڑھئی اور معماروں کے روزمرہ اوزار',
      description:
        'پختہ تانبے اور کانسی سے بنے مضبوط کلہاڑے، چھینیاں اور آری کے پھل جو لکڑی کاٹنے اور تعمیرات میں کام آتے تھے۔',
      story:
        'موہنجو داڑو سے جنگی ہتھیاروں کے مقابلے میں بڑھئی کے اوزار، کانٹے اور سوئیاں کہیں زیادہ ملی ہیں جو ایک پرامن تجارتی معاشرے کی علامت ہے۔',
    },
  },
];

export const ARCHITECTURE_FEATURES: ArchitectureFeature[] = [
  {
    id: 'brick-ratio',
    stopIndex: 1,
    inspectId: 'courtyard-wells',
    metric: '1 : 2 : 4 Ratio',
    en: {
      category: '01 · Standard Engineering',
      title: 'Uniform Kiln-Baked Bricks',
      summary:
        'Every house and public building from Sindh to Punjab used the same 1:2:4 brick shape (roughly 7 × 14 × 28 cm), fired hard in ovens so they stood up to monsoon rain and river floods.',
      details: [
        'Height : Width : Length ratio of 1 : 2 : 4 makes strong interlocking corners ("English bond").',
        'Oven-baked clay resisted floodwater far better than sun-dried mud bricks used elsewhere.',
        'Millions of identical bricks point to city-wide planning standards.',
      ],
    },
    ur: {
      category: '۰۱ · معیاری انجینئرنگ',
      title: 'بھٹی میں پکی یکساں اینٹیں',
      summary:
        'سندھ سے پنجاب تک ہر گھر اور عمارت میں ۱:۲:۴ تناسب کی پکی اینٹیں استعمال ہوئیں جو بارش اور سیلاب کے سامنے مضبوط رہتی تھیں۔',
      details: [
        'موٹائی، چوڑائی اور لمبائی کا ۱:۲:۴ تناسب دیواروں کے کونوں کو مضبوط جوڑتا ہے۔',
        'آگ میں پکی اینٹیں کچی اینٹوں کے مقابلے میں پانی سے خراب نہیں ہوتیں۔',
        'پورے شہر میں یکساں سائز شہری منصوبہ بندی کا ثبوت ہے۔',
      ],
    },
  },
  {
    id: 'covered-sewers',
    stopIndex: 9,
    inspectId: 'drainage',
    metric: '100% Grid Connected',
    en: {
      category: '02 · Clean Sanitation',
      title: 'Underground Covered Brick Sewers',
      summary:
        'Before almost any other city on Earth, Mohenjo-daro piped household bathwater into straight brick street drains covered by lift-off maintenance slabs.',
      details: [
        'Brick soak-pits caught heavy sand and debris so underground pipes stayed clear.',
        'Sloped bathroom floors inside homes connected via vertical clay wall pipes.',
        'Great Bath drained through a human-height corbelled brick arch tunnel.',
      ],
    },
    ur: {
      category: '۰۲ · صفائی کا نظام',
      title: 'گلیوں کے نیچے ڈھکی نالیاں',
      summary:
        'قدیم دنیا میں پہلی بار تقریباً ہر گھر کا غسل خانہ گلیوں کے نیچے پکی اینٹوں کی ڈھکی نالیوں سے جڑا ہوا تھا۔',
      details: [
        'اینٹوں کے حوض گاد روک لیتے تھے تاکہ نالیاں بند نہ ہوں۔',
        'گھروں کے ڈھلوان فرش دیوار میں لگے مٹی کے پائپوں سے جڑے تھے۔',
        'عظیم حمام کا پانی انسانی قد جتنی اونچی نالی سے باہر جاتا تھا۔',
      ],
    },
  },
  {
    id: 'wedge-wells',
    stopIndex: 10,
    inspectId: 'courtyard-wells',
    metric: '700+ City Wells',
    en: {
      category: '03 · Fresh Water Access',
      title: 'Tapered Wedge-Brick Wells',
      summary:
        'Citizens drew clean groundwater from over 700 deep wells lined with curved wedge-shaped bricks that squeezed tighter together whenever surrounding dirt pushed inward.',
      details: [
        'Custom wedge bricks prevented circular well walls from ever caving in.',
        'Many wells sat inside courtyard entryways so neighbors could share water cleanly.',
        'Excavation cleared surrounding earth, leaving wells standing tall above the ground.',
      ],
    },
    ur: {
      category: '۰۳ · میٹھے پانی کی فراہمی',
      title: 'ہلالی اینٹوں کے ۷۰۰ سے زائد کنویں',
      summary:
        'شہری سات سو سے زیادہ گول کنوؤں سے صاف پانی بھرتے تھے جو خاص تکونی اینٹوں سے بنے تاکہ مٹی کے دباؤ سے مضبوط رہیں۔',
      details: [
        'تکونی ساخت کنویں کی دیوار کو اندر گرنے سے روکتی تھی۔',
        'اکثر کنویں گھروں کے داخلی صحن میں تھے تاکہ محلے والے پانی لے سکیں۔',
        'کھدائی کے بعد مٹی ہٹنے سے یہ کنویں آج میناروں کی طرح بلند کھڑے ہیں۔',
      ],
    },
  },
  {
    id: 'citadel-mound',
    stopIndex: 2,
    inspectId: 'great-bath',
    metric: '+12 m Elevation',
    en: {
      category: '04 · Flood Defense & Layout',
      title: 'Twin-Tier Citadel & Lower Town',
      summary:
        'Planners split Mohenjo-daro into a high western Citadel for public rituals and civic halls, and an expansive Lower Town grid of cool inward-facing courtyard homes.',
      details: [
        'Citadel sat on thick mud-and-baked-brick platforms well above monsoon floods.',
        'Blank outer brick walls shaded lanes and blocked hot desert wind from living rooms.',
        'North–south main avenues intersected side lanes cleanly at right angles.',
      ],
    },
    ur: {
      category: '۰۴ · سیلاب سے بچاؤ اور نقشہ',
      title: 'بلند قلعہ اور منصوبہ بند زیریں شہر',
      summary:
        'معماروں نے شہر کو دو حصوں میں تقسیم کیا: مغرب میں عوامی عمارتوں کا بلند قلعہ، اور مشرق میں ٹھنڈے صحن والے گھروں کا منظم جال۔',
      details: [
        'قلعہ سیلابی پانی سے بچاؤ کے لیے اونچے چبوتروں پر تعمیر کیا گیا۔',
        'باہری کھڑکیوں سے پاک موٹی دیواریں گرمی اور گرد کو روکتی تھیں۔',
        'چوڑی مرکزی سڑکیں ذیلی گلیوں سے سیدھے زاویے پر ملتی تھیں۔',
      ],
    },
  },
];
