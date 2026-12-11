/* ==========================================================================
   BOOK CAFFÈ — COMPLETE APPLICATION LOGIC
   - 4 Languages (UZ default, RU, EN, AR with RTL)
   - Light / Dark Theme Persistence
   - 51 Unified Menu Items (15 Hot Coffee, 10 Cold Drinks, 6 Teas, 10 Croissants, 10 Desserts)
   - 30 Distinct Books with Buy & Hourly/Daily Rental Calculator
   - 8 Café Atmosphere Scenes & Auto/Manual Gallery Carousel
   - Cart, Checkout, Favorites, Table Reservation & SVG Image Fallback
   ========================================================================== */

const STORAGE_KEY = 'book_caffe_state_v1';

// Built-in aesthetic SVG fallback if any external image fails to load
const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#EFE4D4"/>
      <rect x="30" y="30" width="740" height="540" rx="24" fill="none" stroke="#C58B55" stroke-width="3"/>
      <text x="400" y="290" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="38" fill="#3B241B">BOOK CAFFÈ</text>
      <text x="400" y="335" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="20" fill="#8A6B52">A cup of coffee, a world of stories</text>
    </svg>
  `);

// Unique Unsplash photo pool (no duplicate URLs across items)
const u = (id, w = 800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const MENU_ITEMS = [
  // A. HOT COFFEE (15)
  { id: 'hc1', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Espresso', size: '40 ml', price: 18000, img: u('1510591509098-f4fdc6d0ff04'), desc: 'Yangi maydalangan 100% arabika donalaridan tayyorlangan boy va kuchli klassik qahva.' },
  { id: 'hc2', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Double Espresso', size: '80 ml', price: 24000, img: u('1514432324607-a09d9b4aefdd'), desc: 'Ikki barobar quyuq ta’m va tetiklantiruvchi aroma beruvchi qo‘shaloq espresso.' },
  { id: 'hc3', block: 'hot_coffee', catKey: 'americano', name: 'Americano', size: '200 ml', price: 22000, img: u('1551030173-122aabc4489c'), desc: 'Toza issiq suv bilan yumshatilgan, muvozanatli va tiniq ta’mli klassik qahva.' },
  { id: 'hc4', block: 'hot_coffee', catKey: 'americano', name: 'Double Americano', size: '300 ml', price: 27000, img: u('1497935586351-b67a49e012bf'), desc: 'Uzoq mutolaa davomida iliq hamroh bo‘ladigan katta hajmli qo‘shaloq amerikano.' },
  { id: 'hc5', block: 'hot_coffee', catKey: 'cappuccino', name: 'Cappuccino', size: '220 ml', price: 28000, img: u('1534778101976-62847782c213'), desc: 'Espresso, issiq sut va mayin baxmaldek sut ko‘pigining mukammal uyg‘unligi.' },
  { id: 'hc6', block: 'hot_coffee', catKey: 'cappuccino', name: 'Double Cappuccino', size: '320 ml', price: 34000, img: u('1572442388796-11668a67e53d'), desc: 'Katta finjonda yanada quyuqroq qahva va qalin sut ko‘pigi bilan.' },
  { id: 'hc7', block: 'hot_coffee', catKey: 'latte', name: 'Latte', size: '280 ml', price: 30000, img: u('1461023058943-07fcbe16d735'), desc: 'Espresso va mayin bug‘langan sut uyg‘unligidan tayyorlangan, yumshoq ta’mli va juda mazali qahva. Ustidagi nafis sut ko‘pigi uning ta’mini yanada yoqimli qiladi.' },
  { id: 'hc8', block: 'hot_coffee', catKey: 'latte', name: 'Vanilla Latte', size: '300 ml', price: 33000, img: u('1570968915860-54d5c301fa9f'), desc: 'Tabiiy vanil siropi va iliq sut bilan boyitilgan xushbo‘y va mayin latte.' },
  { id: 'hc9', block: 'hot_coffee', catKey: 'latte', name: 'Caramel Latte', size: '300 ml', price: 34000, img: u('1485808191679-5f86510681a2'), desc: 'Oltinrang karamel sousi va sutli espresso uyg‘unligidagi shirin lazzat.' },
  { id: 'hc10', block: 'hot_coffee', catKey: 'latte', name: 'Spanish Latte', size: '280 ml', price: 35000, img: u('1541167760496-1628856ab772'), desc: 'Quyultirilgan sut va espresso asosidagi ipakdek mayin va to‘yimli ichimlik.' },
  { id: 'hc11', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Mocha', size: '280 ml', price: 35000, img: u('1578314675249-a6910f80cc4e'), desc: 'Tabiiy quyuq shokolad, espresso va issiq sut birlashgan desert-qahva.' },
  { id: 'hc12', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Flat White', size: '200 ml', price: 31000, img: u('1577968897966-3d4325b36b61'), desc: 'Qo‘shaloq espresso ustiga yupqa mikro-ko‘pikli sut quyilgan boy ta’mli qahva.' },
  { id: 'hc13', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Macchiato', size: '90 ml', price: 23000, img: u('1517701604599-bb29b565090c'), desc: 'Yorqin espresso ustiga bir qoshiq mayin sut ko‘pigi qo‘shilgan nafis ichimlik.' },
  { id: 'hc14', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Raf Coffee', size: '280 ml', price: 36000, img: u('1495474472287-4d71bcdd2085'), desc: 'Qaymoq, vanil shakari va espresso birgalikda ko‘pirtirilgan qaymoqsimon qahva.' },
  { id: 'hc15', block: 'hot_coffee', catKey: 'hot_coffee', name: 'Hot Chocolate', size: '260 ml', price: 32000, img: u('1542990253-0d0f5be5f0ed'), desc: 'Haqiqiy Belgiya shokoladi va iliq sutdan tayyorlangan quyuq issiq ichimlik.' },

  // B. COLD DRINKS (10)
  { id: 'cd1', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Iced Americano', size: '330 ml', price: 24000, img: u('1517959105821-eaf2591984ca'), desc: 'Muz kubiklari va salqin suv bilan tetiklantiruvchi klassik sovuq amerikano.' },
  { id: 'cd2', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Iced Latte', size: '350 ml', price: 32000, img: u('1553909489-cd47e0907980'), desc: 'Muzdek sut va yangi espresso qatlamlaridan iborat yengil salqin ichimlik.' },
  { id: 'cd3', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Iced Spanish Latte', size: '350 ml', price: 36000, img: u('1461023058943-07fcbe16d735'), desc: 'Sovuq sut, quyultirilgan sut va muz ustidagi aromatik espresso.' },
  { id: 'cd4', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Iced Mocha', size: '350 ml', price: 36000, img: u('1592663527359-cf6642f54cff'), desc: 'Muzdek shokoladli sut va espresso uyg‘unligidagi salqin lazzat.' },
  { id: 'cd5', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Frappuccino', size: '380 ml', price: 38000, img: u('1572490122747-3968b75cc699'), desc: 'Muz, sut va espresso maydalab ko‘pirtirilgan qaymoqli salqin ichimlik.' },
  { id: 'cd6', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Caramel Frappuccino', size: '380 ml', price: 40000, img: u('1586195831800-24f14c992cea'), desc: 'Karamel sousi va mayin ko‘pik bilan bezatilgan salqin frappuchino.' },
  { id: 'cd7', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Vanilla Milkshake', size: '360 ml', price: 35000, img: u('1579954115545-a95591f28bfc'), desc: 'Tabiiy vanil muzqaymog‘i va salqin sutdan tayyorlangan mayin kokteyl.' },
  { id: 'cd8', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Chocolate Milkshake', size: '360 ml', price: 36000, img: u('1541658016709-82535e94bc69'), desc: 'Quyuq shokoladli muzqaymoq asosidagi to‘yimli va salqin milkshеyk.' },
  { id: 'cd9', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Strawberry Milkshake', size: '360 ml', price: 37000, img: u('1553177595-4de2bb0842b9'), desc: 'Yangi qulupnay ta’mi va qaymoqli muzqaymoq uyg‘unligidagi pushti kokteyl.' },
  { id: 'cd10', block: 'cold_drinks', catKey: 'cold_drinks', name: 'Cold Brew', size: '300 ml', price: 33000, img: u('1525385133512-2f3bdd039054'), desc: '16 soat davomida sovuq suvda damlangan, yumshoq va nordonligi past maxsus qahva.' },

  // C. TEA (6)
  { id: 't1', block: 'tea', catKey: 'tea', name: 'Qora choy', size: '500 ml', price: 16000, img: u('1576092768241-dec231879fc3'), desc: 'Saralangan yirik bargli klassik qora choy, choynakda issiq holda tortiladi.' },
  { id: 't2', block: 'tea', catKey: 'tea', name: 'Ko‘k choy', size: '500 ml', price: 16000, img: u('1627435601361-ec25f5b1d0e5'), desc: 'Yengil va tetiklantiruvchi tabiiy ko‘k choy — sokin mutolaa uchun ayni muddao.' },
  { id: 't3', block: 'tea', catKey: 'tea', name: 'Limonli choy', size: '500 ml', price: 20000, img: u('1556679343-c7306c1976bc'), desc: 'Yangi limon bo‘laklari va tabiiy asal bilan boyitilgan xushbo‘y choy.' },
  { id: 't4', block: 'tea', catKey: 'tea', name: 'Mevali choy', size: '500 ml', price: 26000, img: u('1597318181409-cf64d0b5d8a2'), desc: 'O‘rmon mevalari, malina va yalpiz barglari qo‘shilgan vitaminli mevali choy.' },
  { id: 't5', block: 'tea', catKey: 'tea', name: 'Zanjabilli choy', size: '500 ml', price: 25000, img: u('1544787219-7f47ccb76574'), desc: 'Yangi zanjabil ildizi, limon va asal bilan tayyorlangan isituvchi choy.' },
  { id: 't6', block: 'tea', catKey: 'tea', name: 'Moychechak choyi', size: '500 ml', price: 22000, img: u('1563822249548-9a72b6353cd1'), desc: 'Tinchlantiruvchi tabiiy moychechak gullaridan damlangan nafis giyohli choy.' },

  // D. CROISSANTS (10)
  { id: 'cr1', block: 'croissants', catKey: 'croissants', name: 'Klassik kruassan', size: '85 g', price: 22000, img: u('1555507036-ab1f4038808a'), desc: 'Yangi pishirilgan, tashqi qismi qarsildoq, ichi esa yumshoq va xushbo‘y sariyog‘li kruassan.' },
  { id: 'cr2', block: 'croissants', catKey: 'croissants', name: 'Shokoladli kruassan', size: '105 g', price: 27000, img: u('1623334044303-241021148842'), desc: 'Mayin qatlamli xamir ichidagi shokoladli krem bilan tayyorlangan, shirinlikni sevuvchilar uchun ajoyib tanlov.' },
  { id: 'cr3', block: 'croissants', catKey: 'croissants', name: 'Pistali kruassan', size: '110 g', price: 34000, img: u('1509440159596-0249088772ff'), desc: 'Xushbo‘y pista kremi va ustidagi pista bo‘laklari bilan tayyorlangan nafis kruassan.' },
  { id: 'cr4', block: 'croissants', catKey: 'croissants', name: 'Bodomli kruassan', size: '110 g', price: 32000, img: u('1587241321921-91a834d6d191'), desc: 'Franjipan bodom kremi va qovurilgan bodom yaproqlari bilan pishirilgan kruassan.' },
  { id: 'cr5', block: 'croissants', catKey: 'croissants', name: 'Vanilli kruassan', size: '100 g', price: 26000, img: u('1530610476181-d83430b64dcd'), desc: 'Ichi mayin Madagaskar vanilli krem bilan to‘ldirilgan oltinrang kruassan.' },
  { id: 'cr6', block: 'croissants', catKey: 'croissants', name: 'Karamelli kruassan', size: '105 g', price: 28000, img: u('1612203985729-70726954388c'), desc: 'Tuzlangan karamel kremi va qarsildoq qatlamlar uyg‘unligidagi xushbo‘y pishiriq.' },
  { id: 'cr7', block: 'croissants', catKey: 'croissants', name: 'Qulupnayli kruassan', size: '110 g', price: 29000, img: u('1483695028939-5bb13f8648b0'), desc: 'Yangi qulupnay konfityuri va yengil qaymoqli krem bilan bezatilgan kruassan.' },
  { id: 'cr8', block: 'croissants', catKey: 'croissants', name: 'Kremli kruassan', size: '105 g', price: 27000, img: u('1550617931-e17a7b70dce2'), desc: 'Havodor sutli pishiriq kremi bilan to‘ldirilgan yumshoq va nozik kruassan.' },
  { id: 'cr9', block: 'croissants', catKey: 'croissants', name: 'Pishloqli kruassan', size: '100 g', price: 28000, img: u('1549931319-a545dcf3bc73'), desc: 'Eritilgan mozzarella va chedder pishloqlari bilan pishirilgan mazali kruassan.' },
  { id: 'cr10', block: 'croissants', catKey: 'croissants', name: 'Mini kruassan', size: '120 g (3 dona)', price: 24000, img: u('1568254183919-78a4f43a2877'), desc: 'Qahva yonida yengil tamaddi qilish uchun 3 dona kichik sariyog‘li kruassanlar.' },

  // E. CAKES & DESSERTS (10)
  { id: 'ds1', block: 'desserts', catKey: 'cakes', name: 'Cheesecake', size: '140 g', price: 36000, img: u('1533134242443-d4fd215305ad'), desc: 'Klassik Nyu-York uslubidagi qaymoqli pishloqli tort, qarsildoq pechenye asosida.' },
  { id: 'ds2', block: 'desserts', catKey: 'cakes', name: 'Tiramisu', size: '150 g', price: 38000, img: u('1571877227200-a0d98ea607e9'), desc: 'Espresso shimdirilgan savoyardi pechenyesi va maskarpone kremidan tayyorlangan italyan deserti.' },
  { id: 'ds3', block: 'desserts', catKey: 'desserts', name: 'Brownie', size: '130 g', price: 32000, img: u('1606313564200-e75d5e30476c'), desc: 'Quyuq shokoladli, ichi nam va yong‘oqli issiq shokoladli brauni.' },
  { id: 'ds4', block: 'desserts', catKey: 'cakes', name: 'Chocolate Cake', size: '150 g', price: 36000, img: u('1578985545062-69928b1d9587'), desc: 'Ko‘p qavatli shokoladli biskvit va ganash kremi bilan qoplangan boy tort.' },
  { id: 'ds5', block: 'desserts', catKey: 'cakes', name: 'Red Velvet', size: '150 g', price: 37000, img: u('1586788680434-30d324b2d46f'), desc: 'Baxmaldek qizil biskvit va krem-chiz qatlamlaridan iborat mashhur desert.' },
  { id: 'ds6', block: 'desserts', catKey: 'cakes', name: 'Napoleon', size: '145 g', price: 34000, img: u('1464349095431-e9a21285b5f3'), desc: 'Yupqa qatlamli xamir va vanilli qaynatma krem bilan tayyorlangan klassik tort.' },
  { id: 'ds7', block: 'desserts', catKey: 'desserts', name: 'Macaron', size: '75 g (3 dona)', price: 28000, img: u('1569864358642-9d1684040f43'), desc: 'Bodom unidan tayyorlangan pista, malina va shokolad ta’mli fransuz makaronlari.' },
  { id: 'ds8', block: 'desserts', catKey: 'desserts', name: 'Donut', size: '95 g', price: 20000, img: u('1551024601-bec78aea704b'), desc: 'Shokoladli glazur bilan qoplangan yumshoq va shirin ponchik.' },
  { id: 'ds9', block: 'desserts', catKey: 'desserts', name: 'Muffin', size: '110 g', price: 22000, img: u('1607958996333-41aef7caefaa'), desc: 'Shokolad bo‘lakchalari qo‘shilgan yumshoq va xushbo‘y uy maffini.' },
  { id: 'ds10', block: 'desserts', catKey: 'desserts', name: 'Cinnamon Roll', size: '130 g', price: 29000, img: u('1509365465985-25d11c17e812'), desc: 'Dolchin (koritsa) va oq qaymoqli glazur bilan pishirilgan iliq bulochka.' }
];

// 30 Distinct Books with unique cover images, authors, genres, buy & rent prices
const BOOKS = [
  { id: 'bk1', title: 'O‘tkan kunlar', author: 'Abdulla Qodiriy', genre: 'Badiiy adabiyot', pages: 384, buyPrice: 55000, hourlyRent: 5000, available: true, img: u('1544947950-fa07a98d237f', 700), summary: 'O‘zbek romanchiligining durdonasi — Otabek va Kumushbibining sevgi va sadoqat qissasi.' },
  { id: 'bk2', title: 'Mehrobdan chayon', author: 'Abdulla Qodiriy', genre: 'Badiiy adabiyot', pages: 320, buyPrice: 50000, hourlyRent: 4500, available: true, img: u('1512820790803-83ca734da794', 700), summary: 'Anvar va Ra’noning mardlik, adolat va pok muhabbat yo‘lidagi kurashi.' },
  { id: 'bk3', title: 'Ikki eshik orasi', author: 'O‘tkir Hoshimov', genre: 'Romanlar', pages: 544, buyPrice: 68000, hourlyRent: 5500, available: true, img: u('1543002588-bfa74002ed7e', 700), summary: 'Inson taqdiri, urush davri sinovlari va hayot mazmuni haqidagi ta’sirli roman.' },
  { id: 'bk4', title: 'Dunyoning ishlari', author: 'O‘tkir Hoshimov', genre: 'Badiiy adabiyot', pages: 272, buyPrice: 46000, hourlyRent: 4000, available: true, img: u('1495446815901-a7297e633e8d', 700), summary: 'Ona mehrining cheksizligi va bolalik xotiralariga bag‘ishlangan samimiy qissalar.' },
  { id: 'bk5', title: 'Usta va Margarita', author: 'Mixail Bulgakov', genre: 'Romanlar', pages: 480, buyPrice: 72000, hourlyRent: 6000, available: true, img: u('1524995997946-a1c2e315a42f', 700), summary: 'Falsafa, satira va abadiy sevgi uyg‘unlashgan XX asrning eng mashhur romani.' },
  { id: 'bk6', title: 'Alkimyogar', author: 'Paulo Koelo', genre: 'Romanlar', pages: 208, buyPrice: 48000, hourlyRent: 4500, available: true, img: u('1476275466078-4007374efbbe', 700), summary: 'O‘z taqdirini izlab yo‘lga chiqqan cho‘pon Santyagoning hikmatli sayohati.' },
  { id: 'bk7', title: '1984', author: 'Jorj Oruell', genre: 'Fantastika', pages: 328, buyPrice: 58000, hourlyRent: 5000, available: true, img: u('1532012197267-da84d127e765', 700), summary: 'Erkin fikr va insoniyat kelajagi haqida ogohlantiruvchi antiutopik asar.' },
  { id: 'bk8', title: 'Kichkina shahzoda', author: 'Antuan de Sent-Ekzyuperi', genre: 'Bolalar adabiyoti', pages: 128, buyPrice: 38000, hourlyRent: 3500, available: true, img: u('1516979187457-637abb4f9353', 700), summary: 'Do‘stlik, mas’uliyat va qalb ko‘zi bilan ko‘rish haqida barcha yoshdagilar uchun ertak.' },
  { id: 'bk9', title: 'Atom odatlar', author: 'Jeyms Klir', genre: 'Shaxsiy rivojlanish', pages: 320, buyPrice: 75000, hourlyRent: 6000, available: true, img: u('1589829085413-56de8ae18c73', 700), summary: 'Har kuni 1% yaxshilanish orqali katta natijalarga erishishning amaliy tizimi.' },
  { id: 'bk10', title: 'Boy ota, kambag‘al ota', author: 'Robert Kiyosaki', genre: 'Biznes', pages: 336, buyPrice: 65000, hourlyRent: 5500, available: true, img: u('1554774853-aae0a22c8aa4', 700), summary: 'Moliyaviy savodxonlik, investitsiya va aktivlar qurish asoslari.' },
  { id: 'bk11', title: 'Noldan birga (Zero to One)', author: 'Piter Til', genre: 'Biznes', pages: 224, buyPrice: 70000, hourlyRent: 5500, available: true, img: u('1507842217343-583bb7270b66', 700), summary: 'Startaplar qurish va kelajak texnologiyalarini yaratish bo‘yicha qo‘llanma.' },
  { id: 'bk12', title: 'Ta’sir o‘tkazish psixologiyasi', author: 'Robert Chaldini', genre: 'Psixologiya', pages: 368, buyPrice: 74000, hourlyRent: 6000, available: true, img: u('1519682337058-a94d519337bc', 700), summary: 'Insonlar qaror qabul qilishiga ta’sir etuvchi 6 ta asosiy psixologik tamoyil.' },
  { id: 'bk13', title: 'Sekin va tez fikrlash', author: 'Daniel Kaneman', genre: 'Psixologiya', pages: 512, buyPrice: 88000, hourlyRent: 7000, available: true, img: u('1456513080510-7bf3a84b82f8', 700), summary: 'Nobel mukofoti sovrindoridan inson tafakkurining ikki tizimi tahlili.' },
  { id: 'bk14', title: 'Muvaffaqiyatli insonlarning 7 ko‘nikmasi', author: 'Stiven Kovi', genre: 'Shaxsiy rivojlanish', pages: 432, buyPrice: 78000, hourlyRent: 6000, available: true, img: u('1491841550275-ad7854e35ca6', 700), summary: 'Shaxsiy va kasbiy samaradorlikni oshirishning abadiy tamoyillari.' },
  { id: 'bk15', title: 'Sapiens: Insoniyatning qisqacha tarixi', author: 'Yuval Noy Xarari', genre: 'Tarix', pages: 496, buyPrice: 92000, hourlyRent: 7500, available: true, img: u('1461360370896-922624d12aa1', 700), summary: 'Insoniyatning tosh davridan raqamli asrgacha bo‘lgan rivojlanish yo‘li.' },
  { id: 'bk16', title: 'Temur tuzuklari', author: 'Amir Temur', genre: 'Tarix', pages: 240, buyPrice: 64000, hourlyRent: 5000, available: true, img: u('1535905557558-afc4877a26fc', 700), summary: 'Davlat boshqaruvi, adolat va harbiy strategiyaga oid tarixiy meros.' },
  { id: 'bk17', title: 'Sofi dunyosi', author: 'Yosteyn Gorder', genre: 'Falsafa', pages: 528, buyPrice: 79000, hourlyRent: 6500, available: true, img: u('1513001900722-370f803f498d', 700), summary: 'Falsafa tarixini qiziqarli sirli maktublar orqali ochib beruvchi roman.' },
  { id: 'bk18', title: 'O‘z-o‘zimga maktublar', author: 'Mark Avreliy', genre: 'Falsafa', pages: 192, buyPrice: 52000, hourlyRent: 4500, available: true, img: u('1529148482759-b35b25c5f217', 700), summary: 'Stoitsizm falsafasi va ichki xotirjamlik haqidagi hikmatlar to‘plami.' },
  { id: 'bk19', title: 'Sherlok Xolms sarguzashtlari', author: 'Artur Konan Doyl', genre: 'Detektiv', pages: 360, buyPrice: 60000, hourlyRent: 5000, available: true, img: u('1481627834876-b7833e8f5570', 700), summary: 'Mantiqiy deduksiya va murakkab jinoyatlarni fosh etish hikoyalari.' },
  { id: 'bk20', title: 'Sharq ekspressidagi qotillik', author: 'Agata Kristi', genre: 'Detektiv', pages: 288, buyPrice: 56000, hourlyRent: 4500, available: true, img: u('1521587760476-6c12a4b040da', 700), summary: 'Erkyul Puaroning qor bo‘ronida to‘xtab qolgan poyezddagi eng mashhur tergovi.' },
  { id: 'bk21', title: 'Dyuna (Dune)', author: 'Frenk Gerbert', genre: 'Fantastika', pages: 688, buyPrice: 95000, hourlyRent: 7500, available: true, img: u('1518709268805-4e9042af9f23', 700), summary: 'Arrakis sayyorasi va koinot taqdiri haqidagi epik ilmiy-fantastik doston.' },
  { id: 'bk22', title: 'Garri Potter va hikmatlar toshi', author: 'Joanna Rouling', genre: 'Bolalar adabiyoti', pages: 352, buyPrice: 66000, hourlyRent: 5500, available: true, img: u('1618666012174-83b441c0bc76', 700), summary: 'Xogvarts sehrgarlik maktabidagi do‘stlik va sarguzashtlarning boshlanishi.' },
  { id: 'bk23', title: 'Jinoyat va jazo', author: 'Fyodor Dostoyevskiy', genre: 'Romanlar', pages: 608, buyPrice: 76000, hourlyRent: 6000, available: true, img: u('1544716278-ca5e3f4abd8c', 700), summary: 'Vijdon azobi, axloq va inson ruhiyatining eng chuqur qatlamlari tahlili.' },
  { id: 'bk24', title: 'Martin Iden', author: 'Jek London', genre: 'Romanlar', pages: 416, buyPrice: 62000, hourlyRent: 5000, available: true, img: u('1519791883288-dc8bd696e667', 700), summary: 'Oddiy dengizchining buyuk yozuvchi bo‘lish yo‘lidagi matonati va kurashi.' },
  { id: 'bk25', title: 'Chuqur ish (Deep Work)', author: 'Kel Nyuport', genre: 'Shaxsiy rivojlanish', pages: 296, buyPrice: 69000, hourlyRent: 5500, available: true, img: u('1434030216411-0b793f4b4173', 700), summary: 'Chalg‘ituvchi dunyoda diqqatni jamlash va yuqori qiymatli natija yaratish sirlari.' },
  { id: 'bk26', title: 'Yaxshidan buyuklik sari', author: 'Jim Kollinz', genre: 'Biznes', pages: 384, buyPrice: 82000, hourlyRent: 6500, available: true, img: u('1553729459-efe14ef6055d', 700), summary: 'Oddiy kompaniyalarning qanday qilib uzoq muddatli yetakchilarga aylanishi tadqiqoti.' },
  { id: 'bk27', title: 'Inson tabiati qonunlari', author: 'Robert Grin', genre: 'Psixologiya', pages: 624, buyPrice: 94000, hourlyRent: 7500, available: false, img: u('1506880018603-83d5b814b5a6', 700), summary: 'Inson xulq-atvori va motivlarini tushunish bo‘yicha keng qamrovli qo‘llanma.' },
  { id: 'bk28', title: 'Boburnoma', author: 'Zahiriddin Muhammad Bobur', genre: 'Tarix', pages: 448, buyPrice: 74000, hourlyRent: 6000, available: true, img: u('1471107340929-a87cd0f5b5f3', 700), summary: 'Markaziy Osiyo va Hindiston tarixi, tabiati hamda madaniyatining noyob yilnomasi.' },
  { id: 'bk29', title: 'Da Vinchi siri', author: 'Den Braun', genre: 'Detektiv', pages: 480, buyPrice: 67000, hourlyRent: 5500, available: true, img: u('1526243741027-444d633d7365', 700), summary: 'Luvr muzeyidan boshlanuvchi sirli ramzlar va tarixiy jumboqlar zanjiri.' },
  { id: 'bk30', title: 'Farengeyt bo‘yicha 451 daraja', author: 'Rey Bredberi', genre: 'Fantastika', pages: 256, buyPrice: 54000, hourlyRent: 4500, available: true, img: u('1531988042231-d39a9cc12a9a', 700), summary: 'Kitoblar taqiqlangan jamiyatda bilim va erkinlikni saqlab qolish kurashi.' }
];

// 8 Distinct Café Atmosphere Scenes
const ATMOSPHERE_SCENES = [
  { title: 'Katta kitob javonlari', desc: 'Shiftgacha cho‘zilgan yog‘och javonlarda 30 dan ortiq janrdagi asarlar.', img: u('1507842217343-583bb7270b66', 900) },
  { title: 'Yumshoq kreslolar', desc: 'Uzoq mutolaa uchun mo‘ljallangan baxmal va charmli qulay o‘rindiqlar.', img: u('1554118811-1e0d58224f24', 900) },
  { title: 'Deraza yonidagi o‘qish joylari', desc: 'Tabiiy tonggi quyosh nuri ostida qahva ichish va sahifa varaqlash burchagi.', img: u('1445116572660-236099ec97a0', 900) },
  { title: 'Qahva tayyorlash zonasi', desc: 'Baristalarimiz har bir espressoni aniqlik va mehr bilan tayyorlaydigan bar.', img: u('1495474472287-4d71bcdd2085', 900) },
  { title: 'Yog‘och stollar', desc: 'Tabiiy eman yog‘ochidan ishlangan keng va iliq fakturali stollar.', img: u('1559925393-8be0ec4767c8', 900) },
  { title: 'Iliq chiroqlar', desc: 'Ko‘zni charchatmaydigan yumshoq amber rangli kechki yoritish tizimi.', img: u('1501339847302-ac426a4a7cbb', 900) },
  { title: 'Ikki kishilik stol', desc: 'Suhbatlar, kitob muhokamasi va sokin uchrashuvlar uchun shinam joy.', img: u('1521017432531-fbd92d768814', 900) },
  { title: 'Tinch ishlash va o‘qish burchagi', desc: 'Sokin musiqa va yuqori tezlikdagi Wi-Fi bilan ijodiy ish hududi.', img: u('1497366216548-37526070297c', 900) }
];

// 6 Gallery Carousel Slides
const GALLERY_SLIDES = [
  { title: 'Yangi qovurilgan arabika va latte san’ati', img: u('1511920170033-f8396924c348', 1400) },
  { title: 'Tonggi qarsildoq kruassanlar', img: u('1555507036-ab1f4038808a', 1400) },
  { title: 'Saralangan kitoblar javoni', img: u('1524995997946-a1c2e315a42f', 1400) },
  { title: 'BOOK CAFFÈ iliq interyeri', img: u('1554118811-1e0d58224f24', 1400) },
  { title: 'Barista qahva tayyorlash jarayoni', img: u('1442512595331-e89e73853f31', 1400) },
  { title: 'Qahva ustida sokin mutolaa lahzalari', img: u('1513475382585-d06e58bcb0e0', 1400) }
];

// Categories Carousel Definition
const CAROUSEL_CATEGORIES = [
  { key: 'all', icon: '✨', labelKey: 'cat_all', defaultLabel: 'Barcha mahsulotlar' },
  { key: 'hot_coffee', icon: '☕', labelKey: 'cat_hot', defaultLabel: 'Issiq qahvalar' },
  { key: 'cold_drinks', icon: '🧊', labelKey: 'cat_cold', defaultLabel: 'Sovuq qahvalar' },
  { key: 'latte', icon: '🥛', labelKey: 'cat_latte', defaultLabel: 'Latte' },
  { key: 'cappuccino', icon: '🤎', labelKey: 'cat_cap', defaultLabel: 'Cappuccino' },
  { key: 'americano', icon: '🖤', labelKey: 'cat_amer', defaultLabel: 'Americano' },
  { key: 'tea', icon: '🍵', labelKey: 'cat_tea', defaultLabel: 'Choylar' },
  { key: 'croissants', icon: '🥐', labelKey: 'cat_crois', defaultLabel: 'Kruassanlar' },
  { key: 'cakes', icon: '🍰', labelKey: 'cat_cakes', defaultLabel: 'Tortlar' },
  { key: 'desserts', icon: '🍫', labelKey: 'cat_desserts', defaultLabel: 'Shirinliklar' },
  { key: 'books', icon: '📚', labelKey: 'nav_books', defaultLabel: 'Kitoblar' }
];

// 4-Language Translations (UZ default, RU, EN, AR)
const TRANSLATIONS = {
  uz: {
    slogan_short: 'A cup of coffee, a world of stories',
    slogan_full: '“Bir finjon qahva, minglab hikoyalar.”',
    nav_home: 'Bosh sahifa',
    nav_menu: 'MENYU',
    nav_books: 'Kitoblar',
    nav_atmosphere: 'Café muhiti',
    nav_about: 'Biz haqimizda',
    nav_contact: 'Aloqa',
    search_placeholder: 'Qahva, kruassan, shirinlik yoki kitob nomini yozing...',
    btn_clear: 'Tozalash',
    hero_title: 'Qahva hidida kitoblar, kitoblar orasida yangi dunyolar.',
    hero_desc: 'Sevimli qahvangizni tanlang, yangi kitoblar bilan tanishing va o‘zingiz uchun unutilmas sokin lahzalarni kashf eting.',
    hero_btn_menu: 'Menyuni ko‘rish',
    hero_btn_books: 'Kitoblarni ko‘rish',
    hero_btn_table: 'Stol band qilish',
    hero_badge_note: 'Ochiq kitob • Yog‘och stollar • Iliq chiroqlar',
    cat_carousel_title: 'Kategoriyalar bo‘ylab sayohat',
    cat_all: 'Barcha mahsulotlar',
    cat_hot: 'Issiq qahvalar',
    cat_cold: 'Sovuq qahvalar',
    cat_latte: 'Latte',
    cat_cap: 'Cappuccino',
    cat_amer: 'Americano',
    cat_tea: 'Choylar',
    cat_crois: 'Kruassanlar',
    cat_cakes: 'Tortlar',
    cat_desserts: 'Shirinliklar',
    menu_kicker: 'QAHVA VA SHIRINLIKLAR UYG‘UNLIGI',
    menu_title: 'UMUMIY MENYU',
    menu_subtitle: 'Har bir finjon va har bir pishiriq yangi sahifani ochish uchun mehr bilan tayyorlanadi.',
    block_hot: 'A. HOT COFFEE — Issiq qahvalar',
    block_cold: 'B. COLD DRINKS — Sovuq ichimliklar',
    block_tea: 'C. TEA — Choylar',
    block_croissants: 'D. CROISSANTS — Kruassanlar',
    block_desserts: 'E. CAKES & DESSERTS — Tortlar va shirinliklar',
    books_kicker: 'BOOK CAFFÈ KUTUBXONASI',
    books_title: 'Kitoblar bo‘limi — O‘qing, ijaraga oling yoki xarid qiling',
    books_subtitle: '30 ta saralangan asar: qahva ustida o‘qish, uyga ijaraga olish yoki sotib olish imkoniyati.',
    atm_kicker: 'ICHKI DIZAYN VA KAYFIYAT',
    atm_title: 'Café muhiti',
    atm_subtitle: 'Yog‘och stollar, shiftgacha yetgan kitob javonlari va yumshoq iliq chiroqlar og‘ushidagi 8 xil maskan.',
    gal_kicker: 'LAHZALAR GALEREYASI',
    gal_title: 'Qahva, kruassanlar va kitobxonlik lahzalari',
    res_kicker: 'OLDINDAN JOY BAND QILISH',
    res_title: 'Stol band qilish',
    res_desc: 'Deraza yonidagi yorug‘ burchakni, kitob javoni oldidagi kresloni yoki sokin ishlash stolini band qiling.',
    btn_book_table: 'Stolni band qilish',
    about_kicker: 'BIZNING HIKOYAMIZ',
    about_title: 'Biz haqimizda',
    about_quote: '“BOOK CAFFÈ — bu qahva va kitoblar uchrashadigan maskan. Bu yerda har bir finjon qahva yangi taassurot, har bir kitob esa yangi dunyo eshigini ochadi.”',
    add_to_cart: 'Savatchaga qo‘shish',
    rent_book_btn: 'Ijaraga olish',
    buy_book_btn: 'Sotib olish',
    available_txt: 'Mavjud',
    busy_txt: 'Band',
    cart_title: 'Savatcha va buyurtma',
    fav_title: 'Sevimlilar ro‘yxati'
  },
  ru: {
    slogan_short: 'A cup of coffee, a world of stories',
    slogan_full: '«Чашка кофе — целый мир историй.»',
    nav_home: 'Главная',
    nav_menu: 'МЕНЮ',
    nav_books: 'Книги',
    nav_atmosphere: 'Атмосфера кафе',
    nav_about: 'О нас',
    nav_contact: 'Контакты',
    search_placeholder: 'Поиск кофе, круассанов, десертов или книг...',
    btn_clear: 'Очистить',
    hero_title: 'Книги в аромате кофе, новые миры среди страниц.',
    hero_desc: 'Выберите любимый кофе, откройте для себя новые книги и подарите себе незабываемые спокойные мгновения.',
    hero_btn_menu: 'Смотреть меню',
    hero_btn_books: 'Смотреть книги',
    hero_btn_table: 'Забронировать стол',
    hero_badge_note: 'Открытая книга • Деревянные столы • Тёплый свет',
    cat_carousel_title: 'Путешествие по категориям',
    cat_all: 'Все позиции',
    cat_hot: 'Горячий кофе',
    cat_cold: 'Холодный кофе',
    cat_latte: 'Латте',
    cat_cap: 'Капучино',
    cat_amer: 'Американо',
    cat_tea: 'Чаи',
    cat_crois: 'Круассаны',
    cat_cakes: 'Торты',
    cat_desserts: 'Десерты',
    menu_kicker: 'ГАРМОНИЯ КОФЕ И ДЕСЕРТОВ',
    menu_title: 'ОБЩЕЕ МЕНЮ',
    menu_subtitle: 'Каждая чашка и каждый десерт готовятся с любовью для вдохновляющего чтения.',
    block_hot: 'A. HOT COFFEE — Горячий кофе',
    block_cold: 'B. COLD DRINKS — Холодные напитки',
    block_tea: 'C. TEA — Чаи',
    block_croissants: 'D. CROISSANTS — Круассаны',
    block_desserts: 'E. CAKES & DESSERTS — Торты и десерты',
    books_kicker: 'БИБЛИОТЕКА BOOK CAFFÈ',
    books_title: 'Книги — Читайте, арендуйте или покупайте',
    books_subtitle: '30 отобранных произведений: почасовая аренда за чашкой кофе, аренда на дом или покупка.',
    atm_kicker: 'ИНТЕРЬЕР И НАСТРОЕНИЕ',
    atm_title: 'Атмосфера кафе',
    atm_subtitle: '8 уютных зон с деревянными столами, высокими книжными стеллажами и мягким тёплым светом.',
    gal_kicker: 'ГАЛЕРЕЯ МОМЕНТОВ',
    gal_title: 'Кофе, круассаны и мгновения чтения',
    res_kicker: 'ПРЕДВАРИТЕЛЬНАЯ БРОНЬ',
    res_title: 'Бронирование стола',
    res_desc: 'Забронируйте столик у окна, кресло у книжной полки или тихий уголок для работы.',
    btn_book_table: 'Забронировать стол',
    about_kicker: 'НАША ИСТОРИЯ',
    about_title: 'О нас',
    about_quote: '«BOOK CAFFÈ — место, где встречаются кофе и книги. Здесь каждая чашка кофе дарит новое впечатление, а каждая книга открывает дверь в новый мир.»',
    add_to_cart: 'В корзину',
    rent_book_btn: 'Арендовать',
    buy_book_btn: 'Купить',
    available_txt: 'В наличии',
    busy_txt: 'Занята',
    cart_title: 'Корзина и оформление заказа',
    fav_title: 'Избранное'
  },
  en: {
    slogan_short: 'A cup of coffee, a world of stories',
    slogan_full: '“A cup of coffee, a world of stories.”',
    nav_home: 'Home',
    nav_menu: 'MENU',
    nav_books: 'Books',
    nav_atmosphere: 'Café Atmosphere',
    nav_about: 'About Us',
    nav_contact: 'Contact',
    search_placeholder: 'Search coffee, croissants, desserts, or books...',
    btn_clear: 'Clear',
    hero_title: 'Books in the scent of coffee, new worlds between the pages.',
    hero_desc: 'Choose your favorite brew, explore curated books, and discover unforgettable quiet moments crafted for you.',
    hero_btn_menu: 'Explore Menu',
    hero_btn_books: 'Browse Books',
    hero_btn_table: 'Reserve a Table',
    hero_badge_note: 'Open book • Wooden tables • Warm lamps',
    cat_carousel_title: 'Browse by Category',
    cat_all: 'All Items',
    cat_hot: 'Hot Coffee',
    cat_cold: 'Cold Coffee',
    cat_latte: 'Latte',
    cat_cap: 'Cappuccino',
    cat_amer: 'Americano',
    cat_tea: 'Teas',
    cat_crois: 'Croissants',
    cat_cakes: 'Cakes',
    cat_desserts: 'Desserts',
    menu_kicker: 'COFFEE & PASTRY HARMONY',
    menu_title: 'OUR MENU',
    menu_subtitle: 'Every cup and pastry is crafted with care to accompany your next chapter.',
    block_hot: 'A. HOT COFFEE',
    block_cold: 'B. COLD DRINKS',
    block_tea: 'C. TEA SELECTION',
    block_croissants: 'D. CROISSANTS',
    block_desserts: 'E. CAKES & DESSERTS',
    books_kicker: 'BOOK CAFFÈ LIBRARY',
    books_title: 'Book Shop — Read, Rent, or Own',
    books_subtitle: '30 curated titles: rent by the hour while sipping coffee, take home for days, or buy forever.',
    atm_kicker: 'INTERIOR & AMBIANCE',
    atm_title: 'Café Atmosphere',
    atm_subtitle: '8 distinct cozy spaces featuring wooden tables, floor-to-ceiling bookshelves, and warm ambient lighting.',
    gal_kicker: 'MOMENTS GALLERY',
    gal_title: 'Coffee, Croissants & Reading Moments',
    res_kicker: 'TABLE RESERVATION',
    res_title: 'Reserve Your Table',
    res_desc: 'Book a sunlit window table, a plush armchair beside the bookshelves, or a quiet study corner.',
    btn_book_table: 'Confirm Reservation',
    about_kicker: 'OUR STORY',
    about_title: 'About Us',
    about_quote: '“BOOK CAFFÈ is where coffee and books meet. Here, every cup of coffee sparks a new impression, and every book opens the door to a new world.”',
    add_to_cart: 'Add to Cart',
    rent_book_btn: 'Rent Book',
    buy_book_btn: 'Buy Book',
    available_txt: 'Available',
    busy_txt: 'Checked Out',
    cart_title: 'Shopping Cart & Checkout',
    fav_title: 'Saved Favorites'
  },
  ar: {
    slogan_short: 'فنجان قهوة، وعالم من الحكايات',
    slogan_full: '«فنجان قهوة، وعالم من الحكايات.»',
    nav_home: 'الرئيسية',
    nav_menu: 'القائمة',
    nav_books: 'الكتب',
    nav_atmosphere: 'أجواء المقهى',
    nav_about: 'من نحن',
    nav_contact: 'تواصل معنا',
    search_placeholder: 'ابحث عن القهوة، الكرواسون، الحلويات أو الكتب...',
    btn_clear: 'مسح',
    hero_title: 'كتبٌ في عبير القهوة، وعوالم جديدة بين الصفحات.',
    hero_desc: 'اختر قهوتك المفضلة، وتعرّف على كتب جديدة، واكتشف لحظات هادئة لا تُنسى صُممت لأجلك.',
    hero_btn_menu: 'تصفح القائمة',
    hero_btn_books: 'تصفح الكتب',
    hero_btn_table: 'احجز طاولة',
    hero_badge_note: 'كتاب مفتوح • طاولات خشبية • إضاءة دافئة',
    cat_carousel_title: 'تصفح حسب الفئة',
    cat_all: 'جميع المنتجات',
    cat_hot: 'القهوة الساخنة',
    cat_cold: 'المشروبات الباردة',
    cat_latte: 'لاتيه',
    cat_cap: 'كابتشينو',
    cat_amer: 'أمريكانو',
    cat_tea: 'الشاي',
    cat_crois: 'الكرواسون',
    cat_cakes: 'الكيك',
    cat_desserts: 'الحلويات',
    menu_kicker: 'تناغم القهوة والحلويات',
    menu_title: 'القائمة الشاملة',
    menu_subtitle: 'كل فنجان وكل قطعة حلوى تُحضّر بشغف لترافق رحلتك في القراءة.',
    block_hot: 'أولاً: القهوة الساخنة',
    block_cold: 'ثانياً: المشروبات الباردة',
    block_tea: 'ثالثاً: تشكيلة الشاي',
    block_croissants: 'رابعاً: الكرواسون الطازج',
    block_desserts: 'خامساً: الكيك والحلويات',
    books_kicker: 'مكتبة BOOK CAFFÈ',
    books_title: 'قسم الكتب — اقرأ، استأجر، أو امتلك',
    books_subtitle: '30 كتاباً مختاراً: استأجر بالساعة أو بالأيام، أو اشترِ نسختك الخاصة.',
    atm_kicker: 'التصميم الداخلي والأجواء',
    atm_title: 'أجواء المقهى',
    atm_subtitle: '8 زوايا دافئة تجمع بين الطاولات الخشبية، رفوف الكتب، والإضاءة الهادئة.',
    gal_kicker: 'معرض اللحظات',
    gal_title: 'القهوة والكرواسون ولحظات القراءة',
    res_kicker: 'حجز مسبق',
    res_title: 'حجز طاولة',
    res_desc: 'احجز طاولة بجانب النافذة، أو مقعداً مريحاً قرب رفوف الكتب، أو زاوية هادئة للعمل.',
    btn_book_table: 'تأكيد الحجز',
    about_kicker: 'قصتنا',
    about_title: 'من نحن',
    about_quote: '«BOOK CAFFÈ هو المكان الذي تلتقي فيه القهوة بالكتب. هنا يفتح كل فنجان قهوة انطباعاً جديداً، ويفتح كل كتاب باباً لعالم جديد.»',
    add_to_cart: 'أضف إلى السلة',
    rent_book_btn: 'استئجار',
    buy_book_btn: 'شراء',
    available_txt: 'متاح',
    busy_txt: 'مُعار حالياً',
    cart_title: 'سلة المشتريات والطلب',
    fav_title: 'المفضلة'
  }
};

// Rental duration pricing rules
const RENTAL_MULTIPLIERS = {
  '1h': { label: '1 soat', factor: 1.0 },
  '2h': { label: '2 soat', factor: 1.8 },
  '3h': { label: '3 soat', factor: 2.5 },
  '4h': { label: '4 soat', factor: 3.1 },
  '1d': { label: '1 kun', factor: 4.5 },
  '3d': { label: '3 kun', factor: 9.0 },
  '7d': { label: '7 kun', factor: 15.0 }
};

// Persistent Application State
let state = loadState();
let currentRentBookId = null;
let galleryIndex = 0;
let galleryTimer = null;

function loadState() {
  const defaults = {
    lang: 'uz',
    theme: 'light',
    activeCarouselCat: 'all',
    activeMenuBlock: 'all',
    menuQuery: '',
    menuSort: 'default',
    activeBookGenre: 'all',
    bookQuery: '',
    bookSort: 'default',
    cart: [],
    favorites: []
  };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch {
    return defaults;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatUZS(amount) {
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

function t(key) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.uz;
  return dict[key] || TRANSLATIONS.uz[key] || key;
}

function showToast(text) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = text;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ==========================================================================
   LANGUAGE (UZ / RU / EN / AR + RTL) & THEME (LIGHT / DARK)
   ========================================================================== */
function applyLanguage() {
  const html = document.documentElement;
  html.lang = state.lang;
  html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key));
  });

  renderCategoryCarousel();
  renderUnifiedMenu();
  renderBooks();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
}

/* ==========================================================================
   CATEGORIES CAROUSEL (DRAG, SWIPE, AUTO-ROTATE & FILTER)
   ========================================================================== */
let catAutoInterval = null;

function renderCategoryCarousel() {
  const track = document.getElementById('categoryCarouselTrack');
  if (!track) return;

  track.innerHTML = CAROUSEL_CATEGORIES.map(cat => `
    <div class="cat-pill-card ${state.activeCarouselCat === cat.key ? 'active' : ''}" data-cat="${cat.key}">
      <span class="cat-pill-icon">${cat.icon}</span>
      <span class="cat-pill-title">${t(cat.labelKey)}</span>
    </div>
  `).join('');

  track.querySelectorAll('.cat-pill-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.cat;
      state.activeCarouselCat = cat;
      saveState();
      renderCategoryCarousel();

      if (cat === 'books') {
        document.getElementById('books')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        state.activeMenuBlock = ['all', 'hot_coffee', 'cold_drinks', 'tea', 'croissants', 'desserts'].includes(cat)
          ? cat
          : 'all';
        syncMenuSubtabs();
        renderUnifiedMenu();
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function initCategoryCarouselControls() {
  const track = document.getElementById('categoryCarouselTrack');
  if (!track) return;

  document.getElementById('catPrevBtn')?.addEventListener('click', () => {
    track.scrollBy({ left: -260, behavior: 'smooth' });
  });
  document.getElementById('catNextBtn')?.addEventListener('click', () => {
    track.scrollBy({ left: 260, behavior: 'smooth' });
  });

  // Mouse drag support
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });
  track.addEventListener('mouseleave', () => { isDown = false; });
  track.addEventListener('mouseup', () => { isDown = false; });
  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    track.scrollLeft = scrollLeft - (x - startX) * 1.4;
  });

  // Gentle auto-scroll
  clearInterval(catAutoInterval);
  catAutoInterval = setInterval(() => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: 190, behavior: 'smooth' });
    }
  }, 4500);
}

/* ==========================================================================
   UNIFIED MENU RENDERING (ALL 5 BLOCKS IN ONE SECTION)
   ========================================================================== */
const MENU_BLOCKS_META = [
  { id: 'hot_coffee', titleKey: 'block_hot' },
  { id: 'cold_drinks', titleKey: 'block_cold' },
  { id: 'tea', titleKey: 'block_tea' },
  { id: 'croissants', titleKey: 'block_croissants' },
  { id: 'desserts', titleKey: 'block_desserts' }
];

function syncMenuSubtabs() {
  document.querySelectorAll('#menuBlockTabs .subtab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.block === state.activeMenuBlock);
  });
}

function renderUnifiedMenu() {
  const container = document.getElementById('unifiedMenuContainer');
  if (!container) return;

  const query = state.menuQuery.trim().toLowerCase();
  const specificSubCat = ['latte', 'cappuccino', 'americano', 'cakes'].includes(state.activeCarouselCat)
    ? state.activeCarouselCat
    : null;

  let filtered = MENU_ITEMS.filter(item => {
    const matchBlock = state.activeMenuBlock === 'all' || item.block === state.activeMenuBlock;
    const matchSub = !specificSubCat || item.catKey === specificSubCat;
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query);
    return matchBlock && matchSub && matchQuery;
  });

  if (state.menuSort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
  if (state.menuSort === 'price_desc') filtered.sort((a, b) => b.price - a.price);

  const blocksToRender =
    state.activeMenuBlock === 'all'
      ? MENU_BLOCKS_META
      : MENU_BLOCKS_META.filter(b => b.id === state.activeMenuBlock);

  container.innerHTML = blocksToRender
    .map(block => {
      const items = filtered.filter(i => i.block === block.id);
      if (!items.length) return '';
      return `
        <div class="menu-block-group">
          <div class="menu-block-title">
            <span>${t(block.titleKey)}</span>
            <span class="menu-block-count">${items.length} ta</span>
          </div>
          <div class="products-grid">
            ${items.map(renderMenuCardHTML).join('')}
          </div>
        </div>
      `;
    })
    .join('') || `<p style="text-align:center;color:var(--text-muted)">Mos mahsulot topilmadi.</p>`;
}

function renderMenuCardHTML(item) {
  const isFav = state.favorites.includes(item.id);
  return `
    <article class="product-card">
      <div class="card-media">
        <img src="${item.img}" alt="${item.name}" loading="lazy" onerror="this.src='${FALLBACK_SVG}'" onclick="openItemDetail('${item.id}', 'menu')" />
        <button type="button" class="fav-float-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite('${item.id}')" aria-label="Favorite">
          ${isFav ? '♥' : '♡'}
        </button>
        <span class="size-badge">${item.size}</span>
      </div>
      <div class="card-content">
        <div class="card-title-row">
          <h4>${item.name}</h4>
          <span class="price-tag">${formatUZS(item.price)}</span>
        </div>
        <p class="card-desc">${item.desc}</p>
        <button type="button" class="btn-caramel btn-full" onclick="addToCart('${item.id}', 'menu')">
          ${t('add_to_cart')}
        </button>
      </div>
    </article>
  `;
}

/* ==========================================================================
   BOOKS SECTION (30 BOOKS, GENRE FILTER, RENT & BUY)
   ========================================================================== */
function initBookGenreTabs() {
  const wrap = document.getElementById('bookGenreTabs');
  if (!wrap) return;
  const genres = ['all', ...new Set(BOOKS.map(b => b.genre))];
  wrap.innerHTML = genres
    .map(
      g => `
      <button type="button" class="subtab ${state.activeBookGenre === g ? 'active' : ''}" data-genre="${g}">
        ${g === 'all' ? 'Barcha janrlar (30)' : g}
      </button>
    `
    )
    .join('');

  wrap.querySelectorAll('.subtab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeBookGenre = btn.dataset.genre;
      saveState();
      initBookGenreTabs();
      renderBooks();
    });
  });
}

function renderBooks() {
  const grid = document.getElementById('booksGrid');
  if (!grid) return;

  const q = state.bookQuery.trim().toLowerCase();
  let list = BOOKS.filter(b => {
    const matchGenre = state.activeBookGenre === 'all' || b.genre === state.activeBookGenre;
    const matchQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genre.toLowerCase().includes(q);
    return matchGenre && matchQ;
  });

  if (state.bookSort === 'buy_asc') list.sort((a, b) => a.buyPrice - b.buyPrice);
  if (state.bookSort === 'rent_asc') list.sort((a, b) => a.hourlyRent - b.hourlyRent);

  grid.innerHTML = list
    .map(book => {
      const isFav = state.favorites.includes(book.id);
      return `
        <article class="book-card">
          <div class="book-cover-wrap">
            <img src="${book.img}" alt="${book.title}" loading="lazy" onerror="this.src='${FALLBACK_SVG}'" onclick="openItemDetail('${book.id}', 'book')" />
            <span class="status-pill ${book.available ? 'status-available' : 'status-busy'}">
              ${book.available ? t('available_txt') : t('busy_txt')}
            </span>
            <button type="button" class="fav-float-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite('${book.id}')" aria-label="Favorite">
              ${isFav ? '♥' : '♡'}
            </button>
          </div>
          <div class="book-body">
            <div class="book-genre-line">
              <span>${book.genre}</span>
              <span>${book.pages} sahifa</span>
            </div>
            <h4>${book.title}</h4>
            <div class="book-author">${book.author}</div>
            <p class="book-summary">${book.summary}</p>
            <div class="book-prices-box">
              <span>Ijara: <strong>${formatUZS(book.hourlyRent)}/soat</strong></span>
              <span>Sotib olish: <strong>${formatUZS(book.buyPrice)}</strong></span>
            </div>
            <div class="book-actions">
              <button type="button" class="btn-olive" onclick="openRentModal('${book.id}')" ${!book.available ? 'disabled style="opacity:0.55;cursor:not-allowed"' : ''}>
                ${t('rent_book_btn')}
              </button>
              <button type="button" class="btn-caramel" onclick="addToCart('${book.id}', 'book')">
                ${t('buy_book_btn')}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   BOOK RENTAL WORKFLOW (SEPARATE FROM BUYING)
   ========================================================================== */
window.openRentModal = function (bookId) {
  const book = BOOKS.find(b => b.id === bookId);
  if (!book || !book.available) return;
  currentRentBookId = bookId;

  document.getElementById('rentBookPreview').innerHTML = `
    <img src="${book.img}" alt="${book.title}" onerror="this.src='${FALLBACK_SVG}'" />
    <div>
      <h4>${book.title}</h4>
      <div>${book.author} • ${book.genre}</div>
      <small>Boshlang‘ich ijara stavkasi: ${formatUZS(book.hourlyRent)} / soat</small>
    </div>
  `;

  document.getElementById('rentReceiptBox').style.display = 'none';
  updateRentalPrice();
  document.getElementById('rentModal').classList.add('open');
};

function updateRentalPrice() {
  const book = BOOKS.find(b => b.id === currentRentBookId);
  if (!book) return;
  const durKey = document.getElementById('rentDurationSelect').value;
  const mult = RENTAL_MULTIPLIERS[durKey]?.factor || 1;
  document.getElementById('rentCalculatedPrice').textContent = formatUZS(book.hourlyRent * mult);
}

/* ==========================================================================
   CART, FAVORITES & DETAIL MODAL
   ========================================================================== */
window.addToCart = function (id, kind) {
  const source = kind === 'book' ? BOOKS.find(b => b.id === id) : MENU_ITEMS.find(m => m.id === id);
  if (!source) return;

  const cartId = `${kind}_${id}`;
  const existing = state.cart.find(c => c.cartId === cartId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      cartId,
      id: source.id,
      kind,
      name: kind === 'book' ? `${source.title} (Kitob xaridi)` : source.name,
      price: kind === 'book' ? source.buyPrice : source.price,
      img: source.img,
      qty: 1
    });
  }
  saveState();
  updateBadges();
  showToast(`Savatchaga qo‘shildi: ${kind === 'book' ? source.title : source.name}`);
};

window.toggleFavorite = function (id) {
  const idx = state.favorites.indexOf(id);
  if (idx === -1) {
    state.favorites.push(id);
    showToast('Sevimlilarga qo‘shildi ♡');
  } else {
    state.favorites.splice(idx, 1);
    showToast('Sevimlilardan olib tashlandi');
  }
  saveState();
  updateBadges();
  renderUnifiedMenu();
  renderBooks();
};

function updateBadges() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCountBadge').textContent = totalQty;
  document.getElementById('favCountBadge').textContent = state.favorites.length;
}

function renderCartModal() {
  const listEl = document.getElementById('cartItemsList');
  const totalEl = document.getElementById('cartTotalAmount');

  if (!state.cart.length) {
    listEl.innerHTML = '<p style="text-align:center;color:var(--text-muted)">Savatchangiz hozircha bo‘sh.</p>';
    totalEl.textContent = '0 so‘m';
    return;
  }

  let total = 0;
  listEl.innerHTML = state.cart
    .map(item => {
      total += item.price * item.qty;
      return `
        <div class="cart-item-row">
          <div class="cart-item-left">
            <img src="${item.img}" alt="${item.name}" onerror="this.src='${FALLBACK_SVG}'" />
            <div>
              <strong>${item.name}</strong>
              <div>${formatUZS(item.price)}</div>
            </div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" onclick="changeCartQty('${item.cartId}', -1)">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" onclick="changeCartQty('${item.cartId}', 1)">+</button>
            <button type="button" class="qty-btn" onclick="removeCartItem('${item.cartId}')">✕</button>
          </div>
        </div>
      `;
    })
    .join('');

  totalEl.textContent = formatUZS(total);
}

window.changeCartQty = function (cartId, delta) {
  const item = state.cart.find(c => c.cartId === cartId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(c => c.cartId !== cartId);
  }
  saveState();
  updateBadges();
  renderCartModal();
};

window.removeCartItem = function (cartId) {
  state.cart = state.cart.filter(c => c.cartId !== cartId);
  saveState();
  updateBadges();
  renderCartModal();
};

function renderFavoritesModal() {
  const body = document.getElementById('favModalBody');
  if (!state.favorites.length) {
    body.innerHTML = '<p style="text-align:center;color:var(--text-muted)">Sevimlilar ro‘yxati bo‘sh.</p>';
    return;
  }

  body.innerHTML = state.favorites
    .map(id => {
      const m = MENU_ITEMS.find(x => x.id === id);
      const b = BOOKS.find(x => x.id === id);
      const item = m || b;
      if (!item) return '';
      const title = m ? m.name : b.title;
      const price = m ? m.price : b.buyPrice;
      const kind = m ? 'menu' : 'book';
      return `
        <div class="cart-item-row">
          <div class="cart-item-left">
            <img src="${item.img}" alt="${title}" onerror="this.src='${FALLBACK_SVG}'" />
            <div>
              <strong>${title}</strong>
              <div>${formatUZS(price)}</div>
            </div>
          </div>
          <div class="qty-controls">
            <button type="button" class="btn-caramel" onclick="addToCart('${item.id}', '${kind}')">+</button>
            <button type="button" class="qty-btn" onclick="toggleFavorite('${item.id}'); renderFavoritesModal();">✕</button>
          </div>
        </div>
      `;
    })
    .join('');
}

window.openItemDetail = function (id, kind) {
  const item = kind === 'book' ? BOOKS.find(b => b.id === id) : MENU_ITEMS.find(m => m.id === id);
  if (!item) return;

  document.getElementById('detailModalTitle').textContent = kind === 'book' ? item.title : item.name;
  document.getElementById('detailModalBody').innerHTML = `
    <img src="${item.img}" alt="${kind === 'book' ? item.title : item.name}" style="width:100%;height:260px;object-fit:cover;border-radius:14px;margin-bottom:16px" onerror="this.src='${FALLBACK_SVG}'" />
    ${
      kind === 'book'
        ? `<p><strong>Muallif:</strong> ${item.author} • <strong>Janr:</strong> ${item.genre} (${item.pages} sahifa)</p>
           <p style="margin:10px 0">${item.summary}</p>
           <p><strong>Ijara:</strong> ${formatUZS(item.hourlyRent)}/soat • <strong>Sotib olish:</strong> ${formatUZS(item.buyPrice)}</p>`
        : `<p><strong>Hajmi:</strong> ${item.size} • <strong>Narxi:</strong> ${formatUZS(item.price)}</p>
           <p style="margin:10px 0">${item.desc}</p>`
    }
    <button type="button" class="btn-caramel btn-full" style="margin-top:14px" onclick="addToCart('${item.id}', '${kind}'); document.getElementById('detailModal').classList.remove('open');">
      ${t('add_to_cart')}
    </button>
  `;
  document.getElementById('detailModal').classList.add('open');
};

/* ==========================================================================
   ATMOSPHERE & GALLERY CAROUSEL
   ========================================================================== */
function renderAtmosphere() {
  const grid = document.getElementById('atmosphereGrid');
  if (!grid) return;
  grid.innerHTML = ATMOSPHERE_SCENES.map(
    s => `
    <div class="atm-card">
      <img src="${s.img}" alt="${s.title}" loading="lazy" onerror="this.src='${FALLBACK_SVG}'" />
      <div class="atm-caption">
        <h4>${s.title}</h4>
        <p>${s.desc}</p>
      </div>
    </div>
  `
  ).join('');
}

function initGalleryCarousel() {
  const track = document.getElementById('galleryTrack');
  const dots = document.getElementById('galDots');
  if (!track || !dots) return;

  track.innerHTML = GALLERY_SLIDES.map(
    (g, i) => `
    <div class="gal-slide ${i === 0 ? 'active' : ''}">
      <img src="${g.img}" alt="${g.title}" loading="lazy" onerror="this.src='${FALLBACK_SVG}'" />
      <div class="gal-overlay"><h4>${g.title}</h4></div>
    </div>
  `
  ).join('');

  dots.innerHTML = GALLERY_SLIDES.map(
    (_, i) => `<button type="button" class="gal-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></button>`
  ).join('');

  dots.querySelectorAll('.gal-dot').forEach(btn => {
    btn.addEventListener('click', () => setGallerySlide(Number(btn.dataset.idx)));
  });

  document.getElementById('galPrevBtn')?.addEventListener('click', () => {
    setGallerySlide((galleryIndex - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length);
  });
  document.getElementById('galNextBtn')?.addEventListener('click', () => {
    setGallerySlide((galleryIndex + 1) % GALLERY_SLIDES.length);
  });

  startGalleryAuto();
}

function setGallerySlide(idx) {
  galleryIndex = idx;
  document.querySelectorAll('.gal-slide').forEach((s, i) => s.classList.toggle('active', i === idx));
  document.querySelectorAll('.gal-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  startGalleryAuto();
}

function startGalleryAuto() {
  clearInterval(galleryTimer);
  galleryTimer = setInterval(() => {
    setGallerySlide((galleryIndex + 1) % GALLERY_SLIDES.length);
  }, 5000);
}

/* ==========================================================================
   EVENT LISTENERS & INITIALIZATION
   ========================================================================== */
function bindEvents() {
  // Language switch
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      saveState();
      applyLanguage();
    });
  });

  // Theme toggle
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  // Mobile drawer & Search bar
  document.getElementById('hamburgerBtn')?.addEventListener('click', () => {
    document.getElementById('mobileDrawer')?.classList.toggle('open');
  });
  document.querySelectorAll('#mobileDrawer a').forEach(a => {
    a.addEventListener('click', () => document.getElementById('mobileDrawer')?.classList.remove('open'));
  });

  document.getElementById('openSearchBtn')?.addEventListener('click', () => {
    const bar = document.getElementById('navSearchBar');
    bar?.classList.toggle('open');
    if (bar?.classList.contains('open')) document.getElementById('globalSearchInput')?.focus();
  });

  document.getElementById('globalSearchInput')?.addEventListener('input', (e) => {
    const val = e.target.value;
    state.menuQuery = val;
    state.bookQuery = val;
    renderUnifiedMenu();
    renderBooks();
  });

  document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
    document.getElementById('globalSearchInput').value = '';
    state.menuQuery = '';
    state.bookQuery = '';
    renderUnifiedMenu();
    renderBooks();
  });

  // Menu block subtabs, search & sort
  document.querySelectorAll('#menuBlockTabs .subtab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeMenuBlock = btn.dataset.block;
      state.activeCarouselCat = btn.dataset.block;
      saveState();
      syncMenuSubtabs();
      renderCategoryCarousel();
      renderUnifiedMenu();
    });
  });

  document.getElementById('menuSearchInput')?.addEventListener('input', (e) => {
    state.menuQuery = e.target.value;
    renderUnifiedMenu();
  });
  document.getElementById('menuSortSelect')?.addEventListener('change', (e) => {
    state.menuSort = e.target.value;
    renderUnifiedMenu();
  });

  // Book search & sort
  document.getElementById('bookSearchInput')?.addEventListener('input', (e) => {
    state.bookQuery = e.target.value;
    renderBooks();
  });
  document.getElementById('bookSortSelect')?.addEventListener('change', (e) => {
    state.bookSort = e.target.value;
    renderBooks();
  });

  // Rental modal form
  document.getElementById('rentDurationSelect')?.addEventListener('change', updateRentalPrice);
  document.getElementById('rentForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const book = BOOKS.find(b => b.id === currentRentBookId);
    if (!book) return;
    const durKey = document.getElementById('rentDurationSelect').value;
    const durLabel = RENTAL_MULTIPLIERS[durKey]?.label || durKey;
    const total = formatUZS(book.hourlyRent * (RENTAL_MULTIPLIERS[durKey]?.factor || 1));
    const userName = document.getElementById('rentUserName').value.trim();
    const userPhone = document.getElementById('rentUserPhone').value.trim();

    book.available = false;
    renderBooks();

    const receipt = document.getElementById('rentReceiptBox');
    receipt.style.display = 'block';
    receipt.innerHTML = `
      <strong>Ijara tasdiqlandi! (Demo)</strong>
      <p>Kitob: <em>${book.title}</em> • Muddat: <strong>${durLabel}</strong> • Summa: <strong>${total}</strong></p>
      <p>Mijoz: ${userName} (${userPhone})</p>
    `;
    showToast(`“${book.title}” kitobi ijaraga rasmiylashtirildi`);
  });

  // Cart & Favorites modals
  document.getElementById('openCartBtn')?.addEventListener('click', () => {
    renderCartModal();
    document.getElementById('orderSuccessBox').style.display = 'none';
    document.getElementById('cartModal').classList.add('open');
  });

  document.getElementById('openFavBtn')?.addEventListener('click', () => {
    renderFavoritesModal();
    document.getElementById('favModal').classList.add('open');
  });

  document.getElementById('ordType')?.addEventListener('change', (e) => {
    document.getElementById('ordAddressWrap').style.display = e.target.value === 'delivery' ? 'block' : 'none';
  });

  document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.cart.length) {
      showToast('Savatcha bo‘sh!');
      return;
    }
    const name = document.getElementById('ordName').value.trim();
    const total = document.getElementById('cartTotalAmount').textContent;
    state.cart = [];
    saveState();
    updateBadges();
    renderCartModal();

    const box = document.getElementById('orderSuccessBox');
    box.style.display = 'block';
    box.innerHTML = `
      <strong>Buyurtmangiz qabul qilindi, ${name}!</strong>
      <p>Umumiy summa: <strong>${total}</strong>. Tez orada operatorimiz bog‘lanadi. (Demo rejim)</p>
    `;
    showToast('Buyurtma muvaffaqiyatli tasdiqlandi!');
  });

  // Table booking form
  document.getElementById('tableBookingForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('resName').value.trim();
    const date = document.getElementById('resDate').value;
    const time = document.getElementById('resTime').value;
    const tableType = document.getElementById('resTableType').value;

    const resBox = document.getElementById('tableBookingResult');
    resBox.style.display = 'block';
    resBox.innerHTML = `
      <strong>Stol band qilindi! (Frontend Demo)</strong>
      <p>Hurmatli ${name}, <strong>${date}</strong> kuni soat <strong>${time}</strong> ga <strong>${tableType}</strong> siz uchun qayd etildi.</p>
    `;
    showToast('Stol band qilish so‘rovi qabul qilindi!');
  });

  // Close modal buttons & backdrop click
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close)?.classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Back to top
  const backBtn = document.getElementById('backToTopBtn');
  window.addEventListener('scroll', () => {
    backBtn?.classList.toggle('show', window.scrollY > 450);
  });
  backBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  initBookGenreTabs();
  renderAtmosphere();
  initGalleryCarousel();
  applyLanguage();
  initCategoryCarouselControls();
  updateBadges();
  bindEvents();
});