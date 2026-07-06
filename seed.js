import pg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const createAndSeedDatabase = async () => {
  try {
    console.log("⏳ جاري تنظيف قاعدة البيانات السحابية وإعادة إنشاء الجداول للأقسام الأساسية...");
    
 // 1. تنظيف الجداول القديمة (تم إصلاح الفاصلة الزائدة والتخلص من جداول الترجمات المنفصلة)
await pool.query(`
  DROP TABLE IF EXISTS monuments CASCADE;
  DROP TABLE IF EXISTS destinations CASCADE;
  DROP TABLE IF EXISTS destination_section_settings CASCADE;
  DROP TABLE IF EXISTS navbar_links CASCADE;
  DROP TABLE IF EXISTS navbar_settings CASCADE;
  DROP TABLE IF EXISTS hero_settings CASCADE;
  DROP TABLE IF EXISTS program_types CASCADE;
  DROP TABLE IF EXISTS about_settings CASCADE;
  DROP TABLE IF EXISTS about_features CASCADE;
  DROP TABLE IF EXISTS special_offers CASCADE;
  DROP TABLE IF EXISTS testimonials CASCADE;
  DROP TABLE IF EXISTS contact_settings CASCADE;
  DROP TABLE IF EXISTS contact_phones CASCADE;
  DROP TABLE IF EXISTS bookings CASCADE;
  DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS touristDestinationsData CASCADE;
`);

// 2. إنشاء الجداول الهيكلية مع حقول اللغات مباشرة بنفس الجدول
await pool.query(`
  CREATE TABLE navbar_settings (
    id SERIAL PRIMARY KEY,
    logo_ar VARCHAR(100) NOT NULL,
    logo_en VARCHAR(100) NOT NULL,
    admin_hint_ar TEXT NOT NULL,
    admin_hint_en TEXT NOT NULL
  );

  CREATE TABLE navbar_links (
    id SERIAL PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    href VARCHAR(100) NOT NULL
  );

CREATE TABLE hero_settings (
    id SERIAL PRIMARY KEY,
    headline_main_ar VARCHAR(255) NOT NULL,
    headline_main_en VARCHAR(255) NOT NULL,
    headline_sub_ar VARCHAR(255) NOT NULL,
    headline_sub_en VARCHAR(255) NOT NULL,
    description_ar TEXT NOT NULL,
    description_en TEXT NOT NULL,
    btn_book_ar VARCHAR(100) NOT NULL,
    btn_book_en VARCHAR(100) NOT NULL,
    btn_explore_ar VARCHAR(100) NOT NULL,
    btn_explore_en VARCHAR(100) NOT NULL,
    seat_price INT NOT NULL,
    tour_title_ar VARCHAR(255) NOT NULL,
    tour_title_en VARCHAR(255) NOT NULL,
    tour_time_ar VARCHAR(255) NOT NULL,
    tour_time_en VARCHAR(255) NOT NULL,
    tour_status_ar VARCHAR(50) NOT NULL,
    tour_status_en VARCHAR(50) NOT NULL
  );

      CREATE TABLE program_types (
    id SERIAL PRIMARY KEY,
    type_id VARCHAR(50) NOT NULL UNIQUE,
    label_ar VARCHAR(100) NOT NULL, 
    label_en VARCHAR(100) NOT NULL, 
    icon VARCHAR(100) NOT NULL,
    is_default BOOLEAN DEFAULT false
);
-- 1. إعادة بناء جدول الإعدادات الرئيسية لقسم من نحن
DROP TABLE IF EXISTS about_settings CASCADE;
CREATE TABLE about_settings (
  id SERIAL PRIMARY KEY,
  badge_ar VARCHAR(100) NOT NULL,
  badge_en VARCHAR(100) NOT NULL,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL
);

-- 2. إعادة بناء جدول الميزات
DROP TABLE IF EXISTS about_features CASCADE;
CREATE TABLE about_features (
  id SERIAL PRIMARY KEY,
  feat_id VARCHAR(50) NOT NULL UNIQUE,
  icon VARCHAR(100) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL
);
-- 1. جدول إعدادات رأس القسم
DROP TABLE IF EXISTS destination_section_settings CASCADE;
CREATE TABLE destination_section_settings (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  view_all_text_ar VARCHAR(100) NOT NULL,
  view_all_text_en VARCHAR(100) NOT NULL
);

-- 2. جدول المحافظات / الوجهات
DROP TABLE IF EXISTS destinations CASCADE;
CREATE TABLE destinations (
  id SERIAL PRIMARY KEY,
  dest_id VARCHAR(100) UNIQUE NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  alt_text_ar TEXT NOT NULL,
  alt_text_en TEXT NOT NULL,
  image_url TEXT NOT NULL,
  featured BOOLEAN DEFAULT false,
  grid_class VARCHAR(255) DEFAULT '',
  title_class VARCHAR(255) DEFAULT '',
  padding_class VARCHAR(255) DEFAULT ''
);

-- 3. جدول المعالم الأثرية التفصيلية
DROP TABLE IF EXISTS monuments CASCADE;
CREATE TABLE monuments (
  id SERIAL PRIMARY KEY,
  destination_id VARCHAR(100) REFERENCES destinations(dest_id) ON DELETE CASCADE,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  image_url TEXT NOT NULL,
  location_ar VARCHAR(255) NOT NULL,
  location_en VARCHAR(255) NOT NULL,
  tags_ar TEXT[],
  tags_en TEXT[]
);


  CREATE TABLE IF NOT EXISTS touristDestinationsData (
    id VARCHAR(255) PRIMARY KEY,
    province VARCHAR(255),
    title VARCHAR(255),
    bookingName VARCHAR(255),
    description TEXT,
    price VARCHAR(255),
    image TEXT,
    alt VARCHAR(255),
    featured BOOLEAN,
    gridClass VARCHAR(255),
    titleClass VARCHAR(255),
    details TEXT
  );





CREATE TABLE special_offers (
    id SERIAL PRIMARY KEY,
    offer_id VARCHAR(50) NOT NULL UNIQUE,
    title JSONB NOT NULL,         
    booking_name JSONB NOT NULL,   
    description JSONB NOT NULL,    
    discount JSONB NOT NULL,      
    price INT NOT NULL            
);
   CREATE TABLE testimonials (
    id SERIAL PRIMARY KEY,
    review_id VARCHAR(50) NOT NULL UNIQUE,
    name JSONB NOT NULL,        
    role JSONB NOT NULL,       
    comment JSONB NOT NULL,    
    rating INT NOT NULL,
    avatar_url TEXT NOT NULL
);
  
CREATE TABLE contact_settings (
    id SERIAL PRIMARY KEY,
    title JSONB NOT NULL,      
    description JSONB NOT NULL, 
    address JSONB NOT NULL,      
    email VARCHAR(255) NOT NULL,
    map_img_url TEXT NOT NULL
);


CREATE TABLE contact_phones (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(50) NOT NULL
);
      CREATE TABLE bookings (
        id SERIAL PRIMARY KEY,
        booking_code VARCHAR(50) NOT NULL UNIQUE,
        customer_name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        destination TEXT NOT NULL,
        tourists_count INT NOT NULL,
        seats INT[], 
        total_price INT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        booking_date DATE DEFAULT CURRENT_DATE
      );

      CREATE TABLE contact_messages (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(255) NOT NULL,
        inquiry_type VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

     

      
    `);





console.log("✅ تم إنشاء الجداول وجداول الترجمات بنجاح. جاري حقن البيانات الحية بـ اللغتين...");
console.log("⏳ جاري حقن بيانات موقع 'سوا ترافيل' الجديدة لـ (الناف، الهيرو، من نحن، العروض، الداشبورد)...");
/* ////////////////////////////////////////////////////////////////////////////////////////////////////////////// */
   
// 4. حقن السجل الرئيسي لإعدادات النافبار بالحقول الجديدة مباشرة
await pool.query(`
  INSERT INTO navbar_settings (logo_ar, logo_en, admin_hint_ar, admin_hint_en) 
  VALUES ('سوا ترافيل', 'Sawa Travel', 'تلميح للأدمن: admin@orbit.com وباسوورد: admin123', 'Admin Hint: admin@orbit.com and password: admin123');
`);

// 5. حقن روابط الـ Navbar
const navLinks = [
  { href: "#", ar: "الرئيسية", en: "Home" },
  { href: "#AboutUs", ar: "من نحن", en: "About Us" },
  { href: "#destinations", ar: "كنوزنا الأثرية", en: "Our Monuments" },
  { href: "#turistdestinations", ar: "الرحلات", en: "Tours" },
  { href: "#offers", ar: "العروض", en: "Offers" },
  { href: "#contact", ar: "اتصل بنا", en: "Contact Us" },
];

for (const link of navLinks) {
  await pool.query(`
    INSERT INTO navbar_links (name_ar, name_en, href) 
    VALUES ($1, $2, $3);
  `, [link.ar, link.en, link.href]);
}

console.log("🎉 تم حقن بيانات الـ Navbar المبسطة بنجاح كامل!");

    

  // حقن إعدادات الـ Hero الرئيسية باللغتين
await pool.query(`
  INSERT INTO hero_settings (
    headline_main_ar, headline_main_en, 
    headline_sub_ar, headline_sub_en, 
    description_ar, description_en, 
    btn_book_ar, btn_book_en, 
    btn_explore_ar, btn_explore_en, 
    seat_price, 
    tour_title_ar, tour_title_en, 
    tour_time_ar, tour_time_en, 
    tour_status_ar, tour_status_en
  )
  VALUES (
    'سوا نسافر...', 'Let''s travel together...',
    'سوريا بكل تفاصيلها', 'Syria in all its details',
    'اكتشف جمال المدن السورية، من عراقة دمشق إلى سحر الساحل. نوفر لك رحلات آمنة، مريحة، وبأعلى معايير الجودة.', 'Discover the beauty of Syrian cities, from the antiquity of Damascus to the charm of the coast. We provide safe, comfortable trips with the highest quality standards.',
    'احجز رحلتك الآن', 'Book Your Trip Now', 
    'استكشف الوجهات', 'Explore Destinations', 
    120000,
    'جولة في مدينة تدمر التاريخية', 'A tour of the historic city of Palmyra', 
    'الانطلاق: 07:30 ص من دمشق', 'Departure: 07:30 AM from Damascus', 
    'متاحة', 'Available'
  );
`);
    // 4. حقن أنواع البرامج في الـ Hero
    await pool.query(`
INSERT INTO program_types (type_id, label_ar, label_en, icon, is_default) VALUES 
('type-1', 'آثار ومعالم', 'Antiquities & Landmarks', 'temple_hindu', true),
('type-2', 'طبيعة واسترخاء', 'Nature & Relaxation', 'landscape', false);
    `);

   // حقن إعدادات "من نحن" الأساسية باللغتين
await pool.query(`
  INSERT INTO about_settings (badge_ar, badge_en, title_ar, title_en) 
  VALUES (
    'لماذا سوريا السياحية؟', 
    'Why Touristic Syria?', 
    'الريادة في النقل السياحي في سوريا', 
    'The Leader in Tourism Transport in Syria'
  );
`);

// حقن ميزات "من نحن" باللغتين
const aboutFeatures = [
  {
    id: "feat-1",
    icon: "verified_user",
    title_ar: "أمان مطلق",
    title_en: "Absolute Safety",
    description_ar: "نعتمد أعلى معايير السلامة وصيانة دورية لأسطولنا لضمان وصولكم بسلام.",
    description_en: "We adopt the highest safety standards and regular fleet maintenance to ensure your safe arrival."
  },
  {
    id: "feat-2",
    icon: "airline_seat_recline_extra",
    title_ar: "راحة لا تضاهى",
    title_en: "Unmatched Comfort",
    description_ar: "مقاعد جلدية فاخرة، تكييف متطور، وخدمة إنترنت مجانية طوال الرحلة.",
    description_en: "Premium leather seats, advanced air conditioning, and free Wi-Fi throughout the journey."
  },
  {
    id: "feat-3",
    icon: "schedule",
    title_ar: "التزام بالمواعيد",
    title_en: "Punctuality",
    description_ar: "نقّدر وقتكم، لذا نلتزم بمواعيد الانطلاق والوصول بدقة متناهية.",
    description_en: "We value your time, so we strictly adhere to departure and arrival schedules."
  }
];

for (const feat of aboutFeatures) {
  await pool.query(
    `INSERT INTO about_features (feat_id, icon, title_ar, title_en, description_ar, description_en) 
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [feat.id, feat.icon, feat.title_ar, feat.title_en, feat.description_ar, feat.description_en]
  );
}

// -----------------------------------------------------------------------------------------
// 1. حقن إعدادات رأس القسم
await pool.query(`
  INSERT INTO destination_section_settings (title_ar, title_en, description_ar, description_en, view_all_text_ar, view_all_text_en)
  VALUES (
    'كنوزنا الأثرية', 'Our Archaeological Treasures',
    'اختر وجهتك القادمة لاكتشاف عمق الحضارة السورية', 'Choose your next destination to discover the depth of Syrian civilization',
    'عرض جميع الكنوز', 'View All Treasures'
  );
`);

// 2. حقن الوجهات (9 محافظات)
const destinationsItems = [
  {
    id: "dest-hamah",
    title_ar: "حماه", title_en: "Hama",
    description_ar: "رحلة في أزقة التاريخ المأهول منذ الأزل وثنائية النهر والنواعير الشهيرة.",
    description_en: "A journey through time in an ancient inhabited city, famous for the river and waterwheels.",
    alt_ar: "بانوراما مدينة حماة القديمة", alt_en: "Old City of Hama panorama",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834605/hamah_y6l68q.png",
    featured: true, gridClass: "md:col-span-2 md:row-span-2", titleClass: "font-headline-md text-headline-md mb-2", paddingClass: ""
  },
  {
    id: "dest-halab",
    title_ar: "حلب", title_en: "Aleppo",
    description_ar: "تجربة تسوق تراثية وتاريخية لا مثيل لها في عاصمة الطرب والأسواق التراثية القديمة.",
    description_en: "An unmatched heritage and historical shopping experience in the capital of traditional music and ancient souks.",
    alt_ar: "قلعة حلب الأثرية", alt_en: "Aleppo Citadel",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834605/halab_n6upc6.png",
    featured: true, gridClass: "md:col-span-2", titleClass: "font-headline-sm text-headline-sm mb-1", paddingClass: ""
  },
  {
    id: "dest-latakia",
    title_ar: "اللاذقية", title_en: "Latakia",
    description_ar: "سحر الطبيعة البحرية والغروب الساحر على شواطئ البحر الأبيض المتوسط.",
    description_en: "The charm of coastal nature and breathtaking sunsets on the shores of the Mediterranean Sea.",
    alt_ar: "شاطئ اللاذقية", alt_en: "Latakia coastline",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834608/latakia_erkfru.png",
    featured: true, gridClass: "", titleClass: "font-headline-sm text-headline-sm", paddingClass: ""
  },
  {
    id: "dest-homs",
    title_ar: "حمص", title_en: "Homs",
    description_ar: "عراقة المدينة الحمصية القديمة وأسواقها وعمق تدمر التاريخي الاستثنائي.",
    description_en: "The antiquity of the old city of Homs, its markets, and the extraordinary historical depth of Palmyra.",
    alt_ar: "تراث حمص وتدمر", alt_en: "Homs heritage",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834618/tadmour_zd5fuj.png",
    featured: true, gridClass: "", titleClass: "font-headline-sm text-headline-sm", paddingClass: ""
  },
  {
    id: "dest-tartous",
    title_ar: "طرطوس", title_en: "Tartous",
    description_ar: "من أجمل المدن السورية الساحلية الممتلئة بالجزر والقلاع الصليبية الفريدة.",
    description_en: "One of the most beautiful Syrian coastal cities, full of islands and unique Crusader castles.",
    alt_ar: "طرطوس", alt_en: "Tartous coastline",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834593/tartous_vmuy1z.png",
    featured: false, gridClass: "", titleClass: "", paddingClass: ""
  },
  {
    id: "dest-rackah",
    title_ar: "الرقة", title_en: "Raqqa",
    description_ar: "عروس الفرات الشامخة بقصر البنات والأسوار العباسية العتيقة المحاذية للنهر.",
    description_en: "The bride of the Euphrates, proud of the Ladies Palace and the ancient Abbasid walls next to the river.",
    alt_ar: "آثار الرقة", alt_en: "Raqqa historical sites",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834599/tadmur_10_fci59w.png",
    featured: false, gridClass: "", titleClass: "", paddingClass: ""
  },
  {
    id: "dest-deralzor",
    title_ar: "سحر صيدنايا", title_en: "The Magic of Saidnaya",
    description_ar: "أجواء روحانية وتاريخ مسيحي موغل في القدم في مرتفعات القلمون السورية.",
    description_en: "Spiritual ambiance and deep-rooted Christian history in the heights of Syrian Qalamoun.",
    alt_ar: "صيدنايا ومعلولا", alt_en: "Saidnaya and Maaloula heritage",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834609/malula_jpec5u.png",
    featured: false, gridClass: "", titleClass: "", paddingClass: ""
  },
  {
    id: "dest-alhasaka",
    title_ar: "الحسكة", title_en: "Al-Hasakah",
    description_ar: "بلدة الصخر والتاريخ والروائع الآشورية الممتدة عبر الجزيرة السورية الخصبة.",
    description_en: "A land of history and ancient Assyrian masterpieces spreading across the fertile Syrian الجزيرة.",
    alt_ar: "الحسكة تل حلف", alt_en: "Al-Hasakah historical reliefs",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834597/albasra_eo9vdl.png",
    featured: false, gridClass: "", titleClass: "", paddingClass: ""
  },
  {
    id: "dest-damas",
    title_ar: "دمشق", title_en: "Damascus",
    description_ar: "أقدم عاصمة مأهولة في التاريخ وياسمينها العتيق وحاراتها التي تفوح بالذكريات.",
    description_en: "The oldest continuously inhabited capital in history, its ancient jasmine, and alleys filled with memories.",
    alt_ar: "دمشق القديمة", alt_en: "Old Damascus",
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834601/damas_uojcxr.png",
    featured: false, gridClass: "", titleClass: "", paddingClass: ""
  }
];

for (const item of destinationsItems) {
  await pool.query(`
    INSERT INTO destinations (dest_id, title_ar, title_en, description_ar, description_en, alt_text_ar, alt_text_en, image_url, featured, grid_class, title_class, padding_class)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);
  `, [item.id, item.title_ar, item.title_en, item.description_ar, item.description_en, item.alt_ar, item.alt_en, item.image, item.featured, item.gridClass, item.titleClass, item.paddingClass]);
}

// 3. حقن المعالم الأثرية التفصيلية
const monumentsItems = [
  {
    destination_id: "dest-hamah",
    title_ar: "نواعير حماة الأثرية", title_en: "The Historical Waterwheels of Hama",
    description_ar: "أكبر وأقدم نواعير قائمة في العالم، تدور على ضفاف نهر العاصي لتروي قصة هندسة مائية فريدة تعود للعهود الآرامية والرومانية.",
    description_en: "The largest and oldest functioning waterwheels in the world, rotating on the Orontes River to tell the story of unique water engineering dating back to Aramaic and Roman eras.",
    image_url: "https://images.unsplash.com/photo-1547886596-4301be69e71c?w=800",
    location_ar: "وسط مدينة حماة - ضفاف نهر العاصي", location_en: "Hama City Center - Orontes River Banks",
    tags_ar: ["نواعير_حماة", "هندسة_آرامية"], tags_en: ["Hama_Waterwheels", "Aramaic_Engineering"]
  },
  {
    destination_id: "dest-halab",
    title_ar: "قلعة حلب الشهيرة", title_en: "The Famous Citadel of Aleppo",
    description_ar: "إحدى أقدم وأكبر القلاع في العالم، الشاهدة على عظمة العمارة العسكرية الإسلامية من العهد الأيوبي والمملوكي في قلب المدينة القديمة.",
    description_en: "One of the oldest and largest castles in the world, standing witness to the greatness of Islamic military architecture from the Ayyubid and Mamluk eras.",
    image_url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
    location_ar: "قلب حلب القديمة", location_en: "Heart of Old Aleppo",
    tags_ar: ["قلعة_حلب", "عمارة_إسلامية"], tags_en: ["Aleppo_Citadel", "Islamic_Architecture"]
  },
  {
    destination_id: "dest-damas",
    title_ar: "الجامع الأموي الكبير بدمشق", title_en: "The Umayyad Mosque of Damascus",
    description_ar: "شاهقة معمارية وإسلامية فريدة في قلب دمشق القديمة، يمزج بفخامة بين فسيفساء العهد الأموي الذهبي وعمارة الكنائس البيزنطية القديمة.",
    description_en: "A unique architectural masterpiece in the heart of Old Damascus, luxury blending the golden Umayyad mosaics with ancient Byzantine church architecture.",
    image_url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800",
    location_ar: "دمشق القديمة", location_en: "Old Damascus",
    tags_ar: ["الجامع_الأموي", "عمارة_أموية"], tags_en: ["Umayyad_Mosque", "Umayyad_Architecture"]
  }
];

for (const item of monumentsItems) {
  await pool.query(`
    INSERT INTO monuments (destination_id, title_ar, title_en, description_ar, description_en, image_url, location_ar, location_en, tags_ar, tags_en)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);
  `, [item.destination_id, item.title_ar, item.title_en, item.description_ar, item.description_en, item.image_url, item.location_ar, item.location_en, item.tags_ar, item.tags_en]);
}
// -----------------------------------------------------------------------------------------

   // 10. حقن العروض الافتراضية المترجمة
const offersData = [
  {
    offer_id: "offer-family-beach",
    title: {
      ar: "العرض العائلي الصيفي",
      en: "Summer Family Offer"
    },
    booking_name: {
      ar: "العرض العائلي الصيفي - بحر اللاذقية",
      en: "Summer Family Offer - Latakia Beach"
    },
    description: {
      ar: "رحلة متكاملة لـ 4 أشخاص إلى شواطئ اللاذقية الساحرة شاملة الإقامة الفندقية الفاخرة والنقل والوجبات.",
      en: "An all-inclusive trip for 4 people to the charming beaches of Latakia, including luxury hotel stay, transport, and meals."
    },
    discount: {
      ar: "خصم 25%",
      en: "25% OFF"
    },
    price: 450000
  },
  {
    offer_id: "offer-history-tour",
    title: {
      ar: "باقة الكنوز التاريخية",
      en: "Historical Treasures Package"
    },
    booking_name: {
      ar: "باقة الكنوز التاريخية - تدمر والحصن",
      en: "Historical Treasures - Palmyra & Al-Hosn"
    },
    description: {
      ar: "جولة ثقافية عائلية مميزة تشمل زيارة قلاع الحصن وحلب وآثار تدمر مع مرشد سياحي مخصص.",
      en: "A special family cultural tour including visits to Al-Hosn and Aleppo castles and the ruins of Palmyra with a dedicated tour guide."
    },
    discount: {
      ar: "خصم 20%",
      en: "20% OFF"
    },
    price: 600000
  },
  {
    offer_id: "offer-weekend-escape",
    title: {
      ar: "هروب عطلة نهاية الأسبوع",
      en: "Weekend Escape"
    },
    booking_name: {
      ar: "هروب عطلة نهاية الأسبوع - صيدنايا ومعلولا",
      en: "Weekend Escape - Saidnaya & Maaloula"
    },
    description: {
      ar: "استمتع بأجواء الطبيعة والسكينة الروحية في مرتفعات صيدنايا ومعلولا بأسعار مخفضة للمجموعات.",
      en: "Enjoy nature and spiritual serenity in the highlands of Saidnaya and Maaloula at discounted rates for groups."
    },
    discount: {
      ar: "خصم 15%",
      en: "15% OFF"
    },
    price: 320000
  }
];

for (const offer of offersData) {
  await pool.query(
    `INSERT INTO special_offers (offer_id, title, booking_name, description, discount, price)
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [
      offer.offer_id,
      JSON.stringify(offer.title),       
      JSON.stringify(offer.booking_name), 
      JSON.stringify(offer.description), 
      JSON.stringify(offer.discount), 
      offer.price
    ]
  );
}

console.log("📥 تم حقن العروض الخاصة المترجمة (Special Offers JSONB) بنجاح!");
// ---------------------------------------------------------------------------------
 // 11. حقن آراء المسافرين المترجمة
const reviews = [
  {
    id: "review-adam",
    name: { ar: "ادم ", en: "adam " },
    role: { ar: "مسافر دائم", en: "Frequent Flyer" },
    comment: { 
      ar: "تجربة السفر مع سوا كانت استثنائية. الحافلات نظيفة جداً والمواعيد دقيقة تماماً.", 
      en: "The travel experience with Sawa was exceptional. The buses are very clean and the schedule is perfectly punctual." 
    },
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed",
  },
  {
    id: "review-omar",
    name: { ar: "عمر ", en: "omar " },
    role: { ar: "مسافر دائم", en: "Frequent Flyer" },
    comment: { 
      ar: "تجربة السفر مع سوا كانت استثنائية. الحافلات نظيفة جداً والمواعيد دقيقة تماماً.", 
      en: "The travel experience with Sawa was exceptional. The buses are very clean and the schedule is perfectly punctual." 
    },
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed",
  },
  {
    id: "review-ahmed",
    name: { ar: "أحمد العلي", en: "Ahmed Al-Ali" },
    role: { ar: "مسافر دائم", en: "Frequent Flyer" },
    comment: { 
      ar: "تجربة السفر مع سوا كانت استثنائية. الحافلات نظيفة جداً والمواعيد دقيقة تماماً.", 
      en: "The travel experience with Sawa was exceptional. The buses are very clean and the schedule is perfectly punctual." 
    },
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed",
  },
  {
    id: "review-hadi",
    name: { ar: "هادي خوري", en: "Hadi Khoury" },
    role: { ar: "سياحة داخلية", en: "Domestic Tourism" },
    comment: { 
      ar: "الرحلة السياحية إلى تدمر كانت منظمة بشكل رائع. شكراً سوا ترافيل.", 
      en: "The cultural trip to Palmyra was wonderfully organized. Thank you Sawa Travel." 
    },
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Hadi",
  },
  {
    id: "review-nour",
    name: { ar: "نور الهدى", en: "Nour Al-Huda" },
    role: { ar: "رحلات عائلية", en: "Family Trips" },
    comment: { 
      ar: "العرض العائلي إلى اللاذقية كان رائعاً، والتعامل راقٍ ومحترف من قبل السائقين والمنظمين.", 
      en: "The family offer to Latakia was fantastic, and the drivers and organizers were very sophisticated and professional." 
    },
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Nour",
  },
];

for (const r of reviews) {
  await pool.query(
    `INSERT INTO testimonials (review_id, name, role, comment, rating, avatar_url) 
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [
      r.id, 
      JSON.stringify(r.name), 
      JSON.stringify(r.role), 
      JSON.stringify(r.comment), 
      r.rating, 
      r.avatar
    ]
  );
}
console.log("📥 تم حقن آراء المسافرين المترجمة (Testimonials JSONB) بنجاح!");
// --------------------------------------------------------------------------------
   
// =========================================================================
// 🏛️ مصفوفة بيانات الرحلات السياحية للمحافظات (touristDestinationsData) كاملة
// =========================================================================

const touristDestinationsData = [
  {
    id: "all-tour-homs",
    province: JSON.stringify({ ar: "حمص", en: "Homs" }),
    title: JSON.stringify({ ar: "جولة حمص الأثرية الكبرى", en: "Grand Historic Homs Tour" }),
    bookingName: "برنامج جولة محافظة حمص المتكامل", // ثابت كمعرف للربط والمودال
    description: JSON.stringify({
      ar: "رحلة شاملة تشمل زيارة قلاع حمص العريقة، أسواقها العتيقة، مزاراتها الدينية الكبرى لثلاثة أيام.",
      en: "A comprehensive 3-day journey covering ancient castles, historic souks, and major religious landmarks."
    }),
    price: JSON.stringify({ ar: "450,000 ل.س / للشخص", en: "450,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834618/tadmour_zd5fuj.png", 
    alt: JSON.stringify({ ar: "Homs Tour", en: "Homs Tour" }),
    featured: true,
    gridClass: "col-span-12 md:col-span-8 h-[400px] ",
    titleClass: "font-headline-lg text-headline-lg mb-2",
    details: {
      ar: {
        fullDescription: "جولة تاريخية عريضة تبدأ من ريف حمص الغربي صعوداً إلى القلاع المعمارية الفخمة، مرواً بوسط المدينة التاريخي وأحيائها القديمة ومزاراتها المقدسة.",
        landmarksToVisit: ["قلعة الحصن المعمارية الشهيرة", "جامع خالد بن الوليد التاريخي", "كنيسة أم الزنار الأثرية", "أسواق حمص القديمة والقيصريات"],
        duration: "3 أيام - ليلتان",
        hotelStay: "تتضمن إقامة فندقية (فندق السفير حمص)",
        bookingStart: "بدأ الحجز وينتهي قبل الرحلة بيومين",
        tourDate: "الخميس القادم الساعة 07:30 صباحاً"
      },
      en: {
        fullDescription: "A wide historical route starting from the western countryside of Homs up to magnificent castles, passing through the historic city center, ancient quarters, and sacred shrines.",
        landmarksToVisit: ["Krak des Chevaliers Castle", "Khalid ibn al-Walid Mosque", "Saint Mary Church of the Holy Belt", "Ancient Homs Souks & Qaysariyas"],
        duration: "3 Days - 2 Nights",
        hotelStay: "Includes hotel accommodation (Safir Homs Hotel)",
        bookingStart: "Booking is open and closes 2 days before the tour",
        tourDate: "Next Thursday at 07:30 AM"
      }
    }
  },
  {
    id: "all-tour-damascus",
    province: JSON.stringify({ ar: "دمشق وريفها", en: "Damascus & Countryside" }),
    title: JSON.stringify({ ar: "أصالة الشام وصيدنايا", en: "Authentic Damascus & Saidnaya" }),
    bookingName: "برنامج جولة دمشق وريفها الأثرية",
    description: JSON.stringify({
      ar: "جولة بين أقدم عاصمة مأهولة في التاريخ وأديرة جبال ريف دمشق الشامخة.",
      en: "A tour between the oldest continuously inhabited capital in history and the towering mountain monasteries of the Damascus countryside."
    }),
    price: JSON.stringify({ ar: "350,000 ل.س / للشخص", en: "350,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834601/damas_uojcxr.png",
    alt: JSON.stringify({ ar: "Damascus Tour", en: "Damascus Tour" }),
    featured: true,
    gridClass: "col-span-12 md:col-span-4 h-[400px]",
    titleClass: "font-headline-sm text-headline-sm font-bold mb-1",
    details: {
      ar: {
        fullDescription: "مسار سياحي مميز يربط الحارات الشامية القديمة داخل السور بجمال وروحانية الفجاج والأديرة الصخرية العتيقة في معلولا وصيدنايا.",
        landmarksToVisit: ["الجامع الأموي الكبير بدمشق", "سوق الحميدية والشارع المستقيم", "دير سيدة صيدنايا الجبلي", "أديرة وفج معلولا الأثرية"],
        duration: "يومين - ليلة واحدة",
        hotelStay: "تتضمن مبيت في بيت ضيافة شامي تراثي",
        bookingStart: "متاح للحجز الآن",
        tourDate: "الجمعة القادمة الساعة 08:00 صباحاً"
      },
      en: {
        fullDescription: "A special tourist track linking the old Damascene alleys inside the wall with the beauty and spirituality of the ancient rock monasteries in Maaloula and Saidnaya.",
        landmarksToVisit: ["The Umayyad Mosque", "Al-Hamidiyah Souk & Straight Street", "Our Lady of Saidnaya Monastery", "Ancient Monasteries & Canyon of Maaloula"],
        duration: "2 Days - 1 Night",
        hotelStay: "Includes an overnight stay in a traditional Damascene guesthouse",
        bookingStart: "Available for booking now",
        tourDate: "Next Friday at 08:00 AM"
      }
    }
  },
  {
    id: "all-tour-aleppo",
    province: JSON.stringify({ ar: "حلب", en: "Aleppo" }),
    title: JSON.stringify({ ar: "عاصمة الطرب والشهباء", en: "Capital of Tarab & Al-Shahba" }),
    bookingName: "جولة محافظة حلب التاريخية",
    description: JSON.stringify({
      ar: "رحلة وثائقية لأضخم القلاع وأعرق الأسواق المسقوفة في العالم.",
      en: "A documentary journey to the largest citadels and oldest covered markets in the world."
    }),
    price: JSON.stringify({ ar: "500,000 ل.س / للشخص", en: "500,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834605/halab_n6upc6.png",
    alt: JSON.stringify({ ar: "Aleppo Tour", en: "Aleppo Tour" }),
    featured: true,
    gridClass: "col-span-12 md:col-span-4 h-[300px] ",
    titleClass: "font-headline-sm text-headline-sm font-bold mb-1",
    details: {
      ar: {
        fullDescription: "جولة غنية في عاصمة الشمال السوري، تركز على العمارة العسكرية الإسلامية والأسواق التراثية المسقوفة التي تروي قصص طريق الحرير الممتد.",
        landmarksToVisit: ["قلعة حلب وأبراجها الضخمة", "الأسواق القديمة المستقيمة (المدينة)", "المدرسة الحلوية الأثرية", "خان الشونة والصاغة القديم"],
        duration: "4 أيام - 3 ليالي",
        hotelStay: "تتضمن إقامة فندقية (فندق شهباء حلب)",
        bookingStart: "مفتوح حالياً وحتى اكتمال المقاعد",
        tourDate: "الأحد القادم الساعة 06:00 صباحاً"
      },
      en: {
        fullDescription: "A rich tour in the capital of Northern Syria, focusing on Islamic military architecture and traditional covered souks that tell the stories of the ancient Silk Road.",
        landmarksToVisit: ["Citadel of Aleppo", "The Ancient Covered Souks (Al-Madina)", "Al-Halawiyah Historic School", "Khan al-Shouneh & Old Gold Souk"],
        duration: "4 Days - 3 Nights",
        hotelStay: "Includes hotel accommodation (Shahba Aleppo Hotel)",
        bookingStart: "Currently open until seats are full",
        tourDate: "Next Sunday at 06:00 AM"
      }
    }
  },
  {
    id: "all-tour-latakia",
    province: JSON.stringify({ ar: "اللاذقية", en: "Latakia" }),
    title: JSON.stringify({ ar: "عروس الساحل وأوغاريت", en: "Bride of the Coast & Ugarit" }),
    bookingName: "برنامج جولة محافظة اللاذقية",
    description: JSON.stringify({
      ar: "تاريخ ممتد من أول أبجدية في العالم وصولاً إلى الجبال الخضراء المطلة على البحر.",
      en: "A profound history stretching from the world's first alphabet to green mountains overlooking the Mediterranean."
    }),
    price: JSON.stringify({ ar: "400,000 ل.س / للشخص", en: "400,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834608/latakia_erkfru.png",
    alt: JSON.stringify({ ar: "Latakia Tour", en: "Latakia Tour" }),
    featured: true,
    gridClass: "col-span-12 md:col-span-8 h-[300px] ",
    titleClass: "font-headline-md text-headline-md font-bold mb-1",
    details: {
      ar: {
        fullDescription: "رحلة تجمع سحر البحر الأبيض المتوسط بعمق التاريخ الفينيقي، حيث نمر على قلاع الجبال وموقع اكتشاف الأبجدية الأولى وغابات كسب الخلابة.",
        landmarksToVisit: ["مملكة أوغاريت الأثرية برأس شمرا", "قلعة صلاح الدين الأيوبي بالجبال", "الآثار الرومانية في القنوات والمدينة القديمة", "غابات وقمم كسب الخضراء"],
        duration: "3 أيام - ليلتان",
        hotelStay: "تتضمن إقامة فندقية (فندق أفاميا الشام أو منتجع روتانا)",
        bookingStart: "متاح للتثبيت الفوري",
        tourDate: "الجمعة القادمة الساعة 07:00 صباحاً"
      },
      en: {
        fullDescription: "A trip combining the magic of the Mediterranean with Phoenician history. We visit mountain citalels, the site where the first alphabet was discovered, and the stunning forests of Kessab.",
        landmarksToVisit: ["Ancient Kingdom of Ugarit", "Salah Ed-Din Citadel", "Roman Ruins in the Old City", "Green Forests & Peaks of Kessab"],
        duration: "3 Days - 2 Nights",
        hotelStay: "Includes hotel accommodation (Afamia Cham Hotel or Rotana Resort)",
        bookingStart: "Available for instant confirmation",
        tourDate: "Next Friday at 07:00 AM"
      }
    }
  },
  {
    id: "all-tour-tartous",
    province: JSON.stringify({ ar: "طرطوس", en: "Tartous" }),
    title: JSON.stringify({ ar: "قلاع البحر والتاريخ الكنعاني", en: "Sea Castles & Canaanite History" }),
    bookingName: "برنامج جولة محافظة طرطوس",
    description: JSON.stringify({
      ar: "اكتشف معالم الجزيرة المأهولة الوحيدة في سوريا وقلاع طرطوس الشامخة.",
      en: "Discover the landmarks of Syria's only inhabited island and the proud castles of Tartous."
    }),
    price: JSON.stringify({ ar: "380,000 ل.س / للشخص", en: "380,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834593/tartous_vmuy1z.png", 
    alt: JSON.stringify({ ar: "Tartous Tour", en: "Tartous Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-6 h-[350px] ",
    titleClass: "font-headline-md text-headline-md font-bold mb-1",
    details: {
      ar: {
        fullDescription: "رحلة ساحلية فريدة مخصصة لاستكشاف المواقع الفينيقية البحرية، وزيارة الكاتدرائيات والقلاع الصليبية التاريخية المنتشرة في ريف المحافظة الجبلي.",
        landmarksToVisit: ["جزيرة أرواد البحرية التاريخية", "قلعة مرقب الضخمة بريف بانياس", "برج صافيتا الأثري الشامخ", "عمريت الأثرية (الملعب والمعبد الفينيقي)"],
        duration: "3 أيام - ليلتان",
        hotelStay: "تتضمن إقامة فندقية (فندق شاهين طرطوس)",
        bookingStart: "متاح للحجز",
        tourDate: "الأربعاء القادم الساعة 08:00 صباحاً"
      },
      en: {
        fullDescription: "A unique coastal journey dedicated to exploring Phoenician maritime sites, visiting cathedrals, and historic Crusader castles scattered throughout the mountainous countryside.",
        landmarksToVisit: ["Arwad Historical Island", "Margat (Marqab) Castle in Baniyas", "Safita Iconic Tower", "Amrit Archeological Site (Phoenician Stadium & Temple)"],
        duration: "3 Days - 2 Nights",
        hotelStay: "Includes hotel accommodation (Shaheen Tartous Hotel)",
        bookingStart: "Available for booking",
        tourDate: "Next Wednesday at 08:00 AM"
      }
    }
  },
  {
    id: "all-tour-hama",
    province: JSON.stringify({ ar: "حماة", en: "Hama" }),
    title: JSON.stringify({ ar: "أصالة النواعير ومملكة أفاميا", en: "Authentic Norias & Apamea Kingdom" }),
    bookingName: "برنامج جولة محافظة حماة الشاملة",
    description: JSON.stringify({
      ar: "رحلة عبق التاريخ لسماع صوت النواعير الأثرية واستكشاف أعمدة أفاميا العملاقة.",
      en: "A trip into history to listen to the echoes of ancient Norias and explore the gigantic columns of Apamea."
    }),
    price: JSON.stringify({ ar: "320,000 ل.س / للشخص", en: "320,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834605/hamah_y6l68q.png",
    alt: JSON.stringify({ ar: "Hama Tour", en: "Hama Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-6 h-[350px] ",
    titleClass: "font-headline-md text-headline-md font-bold mb-1",
    details: {
      ar: {
        fullDescription: "رحلة تجمع هدوء نهر العاصي في قلب حماة بعظمة المدرجات والأعمدة الرومانية والبيزنطية الشاهقة في ريفها الشمالي والغربي.",
        landmarksToVisit: ["نواعير حماة الأثرية الكبرى الكائنة على العاصي", "موقع أفاميا الأثري والشارع المستقيم الطويل", "قصر العظم الأثري (متحف التقاليد الشعبية)", "قلعة شيزر التاريخية المشرفة على النهر"],
        duration: "يومين - ليلة واحدة",
        hotelStay: "تتضمن مبيت في فندق أفاميا الشام حماة",
        bookingStart: "متاح الآن",
        tourDate: "الخميس القادم الساعة 07:30 صباحاً"
      },
      en: {
        fullDescription: "A journey blending the serenity of the Orontes River in the heart of Hama with the grandeur of the towering Roman and Byzantine colonnades and amphitheaters in its northern and western countryside.",
        landmarksToVisit: ["The Great Norias of Hama on the Orontes", "Apamea Archeological Site & The Colonnade Street", "Azem Palace (Museum of Popular Traditions)", "Shaizar Historic Castle overlooking the river"],
        duration: "2 Days - 1 Night",
        hotelStay: "Includes accommodation at Afamia Cham Hotel Hama",
        bookingStart: "Available now",
        tourDate: "Next Thursday at 07:30 AM"
      }
    }
  },
  {
    id: "all-tour-palmyra",
    province: JSON.stringify({ ar: "دير الزور والرقة (البادية السورية)", en: "Deir ez-Zor & Raqqa (Syrian Desert)" }),
    title: JSON.stringify({ ar: "لؤلؤة الفرات وآثار ماري", en: "Pearl of the Euphrates & Mari Ruins" }),
    bookingName: "برنامج جولة وادي الفرات والبادية",
    description: JSON.stringify({
      ar: "رحلة استكشافية عميقة لحواضر وادي الفرات وممالكها القديمة الممتدة.",
      en: "An deep exploratory journey into the capitals of the Euphrates valley and its ancient civilizations."
    }),
    price: JSON.stringify({ ar: "480,000 ل.س / للشخص", en: "480,000 SYP / Person" }),
    image: "https://res.cloudinary.com/dtlajuul2/image/upload/v1782834590/tadmur_9_dkzau1.png",
    alt: JSON.stringify({ ar: "Deir Ezzor Tour", en: "Deir Ezzor Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-6 h-[350px] ",
    titleClass: "font-headline-md text-headline-md font-bold mb-1",
    details: {
      ar: {
        fullDescription: "مسار استكشافي لعشاق الحضارات القديمة، يتتبع ضفاف نهر الفرات الخالد لزيارة القلاع المنيعة والممالك الطينية والحجرية الأولى في الشرق الأدنى.",
        landmarksToVisit: ["مملكة ماري (تل الحريري) التاريخية", "موقع دورا أوروبوس (صالحية الفرات)", "قلعة رحبة مالك بن طوق الأثرية", "قلعة جعفر الأثرية على بحيرة الأسد"],
        duration: "3 أيام - ليلتان",
        hotelStay: "تتضمن مبيت فندقي مجهز بالكامل لراحة السياح",
        bookingStart: "ينتهي الحجز قريباً لتنظيم الموافقات",
        tourDate: "الجمعة بعد القادمة الساعة 06:00 صباحاً"
      },
      en: {
        fullDescription: "An exploratory route designed for ancient civilization lovers, tracing the banks of the eternal Euphrates River to visit fortified citadels and the earliest clay and stone kingdoms of the Near East.",
        landmarksToVisit: ["Ancient Kingdom of Mari (Tell Hariri)", "Dura-Europos Archaeological Site", "Rahba Castle of Malik bin Tawk", "Ja'bar Castle on Lake Assad"],
        duration: "3 Days - 2 Nights",
        hotelStay: "Includes fully-equipped hotel accommodation for tourist comfort",
        bookingStart: "Booking closes soon for permit processing",
        tourDate: "Friday after next at 06:00 AM"
      }
    }
  },
  {
    id: "all-tour-idlib",
    province: JSON.stringify({ ar: "إدلب", en: "Idlib" }),
    title: JSON.stringify({ ar: "المدن الميتة ومملكة إيبلا", en: "Dead Cities & Ebla Kingdom" }),
    bookingName: "برنامج جولة محافظة إدلب الأثرية",
    description: JSON.stringify({
      ar: "رحلة استثنائية لاستكشاف القرى والمدن المنسية البيزنطية ومتحف إيبلا العريق.",
      en: "An extraordinary journey to explore forgotten Byzantine villages and the ancient museum of Ebla."
    }),
    price: JSON.stringify({ ar: "360,000 ل.س / للشخص", en: "360,000 SYP / Person" }),
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=800",
    alt: JSON.stringify({ ar: "Idlib Tour", en: "Idlib Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-6 h-[350px] ",
    titleClass: "font-headline-md text-headline-md font-bold mb-1",
    details: {
      ar: {
        fullDescription: "جولة تاريخية متخصصة في ريف المحافظة الغني بأكبر تجمع للمدن الأثرية المنسية (المدن الميتة) التي تعود للقرون الأولى، مع زيارة حاضرة إيبلا.",
        landmarksToVisit: ["موقع مملكة إيبلا الأثرية (تل مرديخ)", "القرى الأثرية المنسية في جبل الزاوية بارا وسيرجيلا", "كنيسة قلب لوزة البيزنطية الشهيرة", "متحف معرة النعمان للفسيفساء الأثرية"],
        duration: "يومين - ليلة واحدة",
        hotelStay: "تتضمن إقامة في بيت ضيافة محلي مجهز",
        bookingStart: "الحجز متاح",
        tourDate: "السبت القادم الساعة 08:00 صباحاً"
      },
      en: {
        fullDescription: "A specialized historical tour in the rich countryside containing the largest concentration of archaeological Forgotten Cities (Dead Cities) from the early centuries, along with a visit to the capital of Ebla.",
        landmarksToVisit: ["Ebla Archeological Site (Tell Mardikh)", "Forgotten Ancient Villages in Jabal al-Zawiya (Bara & Serjilla)", "Famous Byzantine Qalb Lozeh Church", "Ma'arrat al-Nu'man Mosaic Museum"],
        duration: "2 Days - 1 Night",
        hotelStay: "Includes stay at a well-equipped local guesthouse",
        bookingStart: "Booking is open",
        tourDate: "Next Saturday at 08:00 AM"
      }
    }
  },
  {
    id: "all-tour-sweida",
    province: JSON.stringify({ ar: "السويداء", en: "Sweida" }),
    title: JSON.stringify({ ar: "أعمدة البازلت الأسود بمملكة قنوات", en: "Black Basalt of Kanawat Kingdom" }),
    bookingName: "برنامج جولة محافظة السويداء",
    description: JSON.stringify({
      ar: "رحلة عبر العمارة البازلتية الفريدة لروما القديمة والأنباط بجنوب سوريا.",
      en: "A trip across the unique basalt architecture of ancient Rome and the Nabataeans in Southern Syria."
    }),
    price: JSON.stringify({ ar: "310,000 ل.س / للشخص", en: "310,000 SYP / Person" }),
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800",
    alt: JSON.stringify({ ar: "Sweida Tour", en: "Sweida Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-4 h-[350px] ",
    titleClass: "font-headline-sm text-headline-sm font-bold mb-1",
    details: {
      ar: {
        fullDescription: "جولة تاريخية ساحرة في جنوب سوريا لاستكشاف المدن المبنية بالكامل من الحجر البازلتي الأسود البركاني، والوقوف على بقايا المعابد النبطية والرومانية الشامخة.",
        landmarksToVisit: ["موقع قنوات الأثري معابد ومسارح (كاناثا)", "مدينة شهبا (فليبوبوليس) ومسرحها الإمبراطوري", "متحف السويداء للفسيفساء النادرة", "معبد مشنق النبطي الأثري"],
        duration: "يومين - ليلة واحدة",
        hotelStay: "تتضمن مبيت في نزل سياحي تراثي",
        bookingStart: "الحجز مفتوح",
        tourDate: "الجمعة القادمة الساعة 07:30 صباحاً"
      },
      en: {
        fullDescription: "A magical historical tour in Southern Syria to explore towns built entirely of black volcanic basalt stone, and stand among the remaining ruins of towering Roman and Nabataean temples.",
        landmarksToVisit: ["Kanawat Archaeological Site (Kanatha Temples & Theatres)", "Shahba City (Philippopolis) & Its Imperial Theatre", "Sweida Museum for Rare Mosaics", "Mishnaq Ancient Nabataean Temple"],
        duration: "2 Days - 1 Night",
        hotelStay: "Includes an overnight stay in a traditional tourist lodge",
        bookingStart: "Booking is open",
        tourDate: "Next Friday at 07:30 AM"
      }
    }
  },
  {
    id: "all-tour-daraa",
    province: JSON.stringify({ ar: "درعا", en: "Daraa" }),
    title: JSON.stringify({ ar: "مدرج بصرى الشام الدولي", en: "Bosra Cham International Theater" }),
    bookingName: "برنامج جولة محافظة درعا الأثرية",
    description: JSON.stringify({
      ar: "قف على خشبة أزهى وأكمل المدرجات الرومانية المحفوظة بالكامل في العالم.",
      en: "Stand on the stage of one of the finest and most perfectly preserved Roman amphitheaters in the world."
    }),
    price: JSON.stringify({ ar: "300,000 ل.س / للشخص", en: "300,000 SYP / Person" }),
    image: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=800",
    alt: JSON.stringify({ ar: "Daraa Tour", en: "Daraa Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-4 h-[350px] ",
    titleClass: "font-headline-sm text-headline-sm font-bold mb-1",
    details: {
      ar: {
        fullDescription: "رحلة مخصصة بالكامل لزيارة عاصمة حوران القديمة (بصرى الشام) والتجول داخل قلعتها الأيوبية المسورة التي تحمي بداخلها تحفة المعمار الروماني المدرج الدولي.",
        landmarksToVisit: ["مدرج بصرى الروماني الشهير وقلعته", "الجامع العمري التاريخي في بصرى", "السرير النبطي وباب الهوى الأثري", "الحمامات الرومانية القديمة والسوق الأثري"],
        duration: "يوم واحد كامل (بدون مبيت)",
        hotelStay: "لا تتضمن حجز فندقي",
        bookingStart: "متاح الآن",
        tourDate: "السبت القادم الساعة 07:00 صباحاً"
      },
      en: {
        fullDescription: "A trip fully dedicated to visiting the ancient capital of Hauran (Bosra al-Sham) and walking inside its fortified Ayyubid citadel, which protects the ultimate Roman architectural masterpiece, the International Theater.",
        landmarksToVisit: ["Famous Roman Theater & Citadel of Bosra", "Al-Omari Historic Mosque in Bosra", "The Nabataean Bed (Cradle) & Bab al-Hawa", "Ancient Roman Baths & Historic Souk"],
        duration: "Full 1 Day (No Overnight)",
        hotelStay: "Does not include hotel accommodation",
        bookingStart: "Available now",
        tourDate: "Next Saturday at 07:00 AM"
      }
    }
  },
  {
    id: "all-tour-hasakah",
    province: JSON.stringify({ ar: "الحسكة والقنيطرة", en: "Hasakah & Quneitra" }),
    title: JSON.stringify({ ar: "تلال الجزيرة السورية وتاريخ الجولان", en: "Mounds of Syrian Jezirah & Golan History" }),
    bookingName: "برنامج جولة الحواضر والمدن المنسية",
    description: JSON.stringify({
      ar: "رحلة فريدة تربط عراقة تلال الجزيرة السورية بملامح التاريخ في الجولان وقنيطرة المجد.",
      en: "A unique journey connecting the ancient mounds of the Syrian Jezirah with the features of history in Golan and liberated Quneitra."
    }),
    price: JSON.stringify({ ar: "420,000 ل.س / للشخص", en: "420,000 SYP / Person" }),
    image: "https://images.unsplash.com/photo-1500627869374-13cd993b1115?q=80&w=800",
    alt: JSON.stringify({ ar: "Hasakah and Quneitra Tour", en: "Hasakah and Quneitra Tour" }),
    featured: false,
    gridClass: "col-span-12 md:col-span-4 h-[350px] ",
    titleClass: "font-headline-sm text-headline-sm font-bold mb-1",
    details: {
      ar: {
        fullDescription: "جولة توثيقية مميزة صُممت لتغطية تلال الحضارات الأولى بالجزيرة السورية وتاريخ عواصم جنوب غرب سوريا وحصونها التاريخية المشرفة.",
        landmarksToVisit: ["تل حلف الأثري التاريخي برأس العين", "تل براك الأثري (مملكة ناغار القديمة)", "مدينة القنيطرة المحررة ومعالمها التاريخية", "بقايا الكنائس والمساجد الأثرية بالجولان"],
        duration: "3 أيام - ليلتان",
        hotelStay: "تتضمن إقامة فندقية مريحة ومؤمنة بالكامل للقروب السياحي",
        bookingStart: "يتطلب حجز مسبق قبل أسبوع",
        tourDate: "الخميس بعد القادم الساعة 05:30 صباحاً"
      },
      en: {
        fullDescription: "A special documentary tour designed to cover the earliest mounds of civilization in the Syrian Jezirah alongside the history of Southwestern Syrian capitals and their majestic historic forts.",
        landmarksToVisit: ["Tell Halaf Archaeological Site in Ras al-Ayn", "Tell Brak Historic Mound (Ancient Nagar Kingdom)", "The Liberated Quneitra City & Landmarks", "Ruins of Ancient Churches & Mosques in Golan"],
        duration: "3 Days - 2 Nights",
        hotelStay: "Includes comfortable and fully secured hotel accommodation for the tourist group",
        bookingStart: "Requires advanced booking one week prior",
        tourDate: "Thursday after next at 05:30 AM"
      }
    }
  }
];


// =========================================================================
// 🚀 دالة وحلقة الـ INSERT المتوافقة مع الـ PostgreSQL بحقولها الـ 12 الأصلية دون أي تعديل
// =========================================================================
for (const item of touristDestinationsData) {
  await pool.query(`
    INSERT INTO touristDestinationsData (
      id, province, title, bookingName, description, price, 
      image, alt, featured, gridClass, titleClass, details
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);
  `, [
    item.id, 
    item.province, // نص JSON يحتوي اللغتين
    item.title,    // نص JSON يحتوي اللغتين
    item.bookingName, 
    item.description, // نص JSON يحتوي اللغتين
    item.price,    // نص JSON يحتوي اللغتين
    item.image, 
    item.alt,      // نص JSON يحتوي اللغتين
    item.featured, 
    item.gridClass, 
    item.titleClass, 
    JSON.stringify(item.details) // كائن تفاصيل كامل يحتوي على تفريعات ar و en
  ]);
}

console.log("🏛️ تم حقن كافة المعالم والرحلات التفصيلية بالأسماء الأصلية للحقول وبكامل اللغات بنجاح!");

// ---------------------------------------------------------------------------

// =========================================================
// 12. حقن إعدادات التواصل المترجمة وأرقام الهواتف الافتراضية
// =========================================================

const localizedTitle = {
  ar: 'تواصل معنا',
  en: 'Contact Us'
};

const localizedDescription = {
  ar: 'نحن هنا للإجابة على استفساراتكم وتلقي ملاحظاتكم على مدار الساعة.',
  en: 'We are here to answer your inquiries and receive your feedback around the clock.'
};

const localizedAddress = {
  ar: 'دمشق، شارع البرامكة، بناء شركة سوا، سوريا.',
  en: 'Damascus, Baramkeh Street, Sawa Company Building, Syria.'
};

const mapImgUrl = 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800';
const email = 'info@sawa-travel.sy';

// إدراج الإعدادات العامة (تحويل الكائنات لنصوص JSONB متوافقة)
await pool.query(
  `INSERT INTO contact_settings (title, description, address, email, map_img_url)
   VALUES ($1, $2, $3, $4, $5);`,
  [
    JSON.stringify(localizedTitle),
    JSON.stringify(localizedDescription),
    JSON.stringify(localizedAddress),
    email,
    mapImgUrl
  ]
);

// إدراج أرقام الهواتف بشكل منفصل لسهولة التحكم بالحذف والإضافة
await pool.query(
  `INSERT INTO contact_phones (phone_number) VALUES ($1), ($2);`, 
  ['+963 11 222 3333', '+963 999 000 111']
);

console.log("🌱 تم إنشاء جداول وحقن بيانات قسم الاتصال المترجم (JSONB) بنجاح!");

// =========================================================
// 13. حقن سجل الحجوزات الأولي المحدث بدون علامات هروبية معقدة
// =========================================================
await pool.query(
  `INSERT INTO bookings (booking_code, customer_name, phone, destination, tourists_count, seats, total_price, status)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
  [
    'B-1001', 
    'رشا المحمد', 
    '0933111222', 
    'عرض رحلة الساحل الذهبي', // إزالة الـ \" لتكون القراءة نظيفة في قاعدة البيانات
    2, 
    [1, 2], 
    900000, 
    'pending'
  ]
);

console.log(
  "🌱 تم ضخ كامل مصفوفات وبيانات الموقع أونلاين بنجاح رائع! قاعدة بياناتك ممتلئة بالأقسام المحددة وجاهزة."
);
    process.exit(0);
  } catch (err) {
    console.error("❌ خطأ أثناء حقن البيانات:", err);
    process.exit(1);
  }
};


createAndSeedDatabase();