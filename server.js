import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';

const { Pool } = pg;
dotenv.config();

const app = express();

// 1. الـ Middlewares الأساسية
app.use(cors());
app.use(express.json());

// 2. إعداد قاعدة البيانات وتوصيلها (Neon PostgreSQL)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// اختبار الاتصال بقاعدة البيانات
pool.connect((err, client, release) => {
  if (err) return console.error('❌ فشل الاتصال بقاعدة البيانات:', err.stack);
  console.log('🎯 متصل بقاعدة بيانات PostgreSQL بنجاح!');
  release();
});

// 3. مسار اختبار أساسي للسيرفر (يوضع مرة واحدة فقط)
app.get('/', (req, res) => {
    console.log(`⏰ تم استقبال وخز التنبيه من Cron-Job في التوقيت: ${new Date().toISOString()}`);
    res.send('Sawa Travel Server is alive and working!');
});
//// رابط جلب بيانات النافبار المترجمة مباشرة (GET)
app.get('/api/navbar', async (req, res) => {
  const lang = req.query.lang || 'ar'; 

  try {
    // 1. جلب الإعدادات (اللوغو والتلميح) مباشرة من جدولها الموحد
    const settingsResult = await pool.query(`SELECT * FROM navbar_settings LIMIT 1;`);
    const settings = settingsResult.rows[0];

    // 2. جلب الروابط مرتبة تصاعدياً
    const linksResult = await pool.query(`SELECT * FROM navbar_links ORDER BY id ASC;`);

    // إرسال النتيجة بالشكل المتوقع تماماً في الفرونت آيند
    res.json({
      settings: settings ? {
        id: settings.id,
        logo: lang === 'ar' ? settings.logo_ar : settings.logo_en,
        admin_hint: lang === 'ar' ? settings.admin_hint_ar : settings.admin_hint_en
      } : { logo: lang === 'ar' ? "سوا ترافيل" : "Sawa Travel", admin_hint: "admin@orbit.com" },
      
      links: linksResult.rows.map(link => ({
        id: link.id,
        href: link.href,
        name: lang === 'ar' ? link.name_ar : link.name_en
      }))
    });
  } catch (err) {
    console.error("خطأ في جلب بيانات النافبار:", err);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب بيانات النافبار" });
  }
});

// ----------------------------------------------------------------------------------------------------


// 1. رابط جلب بيانات الـ Hero بالكامل للفرونت آيند (GET)
app.get('/api/hero', async (req, res) => {
  const lang = req.query.lang || 'ar'; 

  try {
    const result = await pool.query('SELECT * FROM hero_settings LIMIT 1');
    const hero = result.rows[0];

    if (!hero) {
      return res.status(404).json({ error: "لا توجد بيانات للهيرو" });
    }

    // إرسال المفاتيح باللغة المطلوبة للفرونت آيند (الهوم بيج)
    res.json({
      id: hero.id,
      seat_price: hero.seat_price, 
      headline_main: lang === 'ar' ? hero.headline_main_ar : hero.headline_main_en,
      headline_sub: lang === 'ar' ? hero.headline_sub_ar : hero.headline_sub_en,
      description: lang === 'ar' ? hero.description_ar : hero.description_en,
      btn_book: lang === 'ar' ? hero.btn_book_ar : hero.btn_book_en,
      btn_explore: lang === 'ar' ? hero.btn_explore_ar : hero.btn_explore_en,
      tour_title: lang === 'ar' ? hero.tour_title_ar : hero.tour_title_en,
      tour_time: lang === 'ar' ? hero.tour_time_ar : hero.tour_time_en,
      tour_status: lang === 'ar' ? hero.tour_status_ar : hero.tour_status_en,
      
      // نرسل الحقول الكاملة أيضاً لتستفيد منها لوحة التحكم عند القراءة
      headline_main_ar: hero.headline_main_ar, headline_main_en: hero.headline_main_en,
      headline_sub_ar: hero.headline_sub_ar, headline_sub_en: hero.headline_sub_en,
      description_ar: hero.description_ar, description_en: hero.description_en,
      btn_book_ar: hero.btn_book_ar, btn_book_en: hero.btn_book_en,
      btn_explore_ar: hero.btn_explore_ar, btn_explore_en: hero.btn_explore_en
    });

  } catch (err) {
    console.error("خطأ في جلب بيانات الـ Hero:", err);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب بيانات الـ Hero" });
  }
});

// ============================================================

// 2. رابط تحديث بيانات الـ Hero من لوحة التحكم باللغتين (PUT)
app.get('/api/hero', async (req, res) => {
  const lang = req.query.lang || 'ar'; 

  try {
    const result = await pool.query('SELECT * FROM hero_settings LIMIT 1');
    const hero = result.rows[0];

    if (!hero) {
      return res.status(404).json({ error: "لا توجد بيانات للهيرو" });
    }

    // إرسال المفاتيح باللغة المطلوبة للفرونت آيند (الهوم بيج)
    res.json({
      id: hero.id,
      seat_price: hero.seat_price, 
      headline_main: lang === 'ar' ? hero.headline_main_ar : hero.headline_main_en,
      headline_sub: lang === 'ar' ? hero.headline_sub_ar : hero.headline_sub_en,
      description: lang === 'ar' ? hero.description_ar : hero.description_en,
      btn_book: lang === 'ar' ? hero.btn_book_ar : hero.btn_book_en,
      btn_explore: lang === 'ar' ? hero.btn_explore_ar : hero.btn_explore_en,
      tour_title: lang === 'ar' ? hero.tour_title_ar : hero.tour_title_en,
      tour_time: lang === 'ar' ? hero.tour_time_ar : hero.tour_time_en,
      tour_status: lang === 'ar' ? hero.tour_status_ar : hero.tour_status_en,
      
      // نرسل الحقول الكاملة أيضاً لتستفيد منها لوحة التحكم عند القراءة
      headline_main_ar: hero.headline_main_ar, headline_main_en: hero.headline_main_en,
      headline_sub_ar: hero.headline_sub_ar, headline_sub_en: hero.headline_sub_en,
      description_ar: hero.description_ar, description_en: hero.description_en,
      btn_book_ar: hero.btn_book_ar, btn_book_en: hero.btn_book_en,
      btn_explore_ar: hero.btn_explore_ar, btn_explore_en: hero.btn_explore_en
    });

  } catch (err) {
    console.error("خطأ في جلب بيانات الـ Hero:", err);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب بيانات الـ Hero" });
  }
});

// ============================================================

// 2. رابط تحديث بيانات الـ Hero من لوحة التحكم باللغتين (PUT)
app.put('/api/hero', async (req, res) => {
  const { 
    headline_main_ar, headline_main_en, 
    headline_sub_ar, headline_sub_en, 
    description_ar, description_en, 
    btn_book_ar, btn_book_en, 
    btn_explore_ar, btn_explore_en 
  } = req.body;

  try {

    const result = await pool.query(`
      UPDATE hero_settings 
      SET 
        headline_main_ar = $1, headline_main_en = $2, 
        headline_sub_ar = $3, headline_sub_en = $4, 
        description_ar = $5, description_en = $6, 
        btn_book_ar = $7, btn_book_en = $8, 
        btn_explore_ar = $9, btn_explore_en = $10
      WHERE id = 1
      RETURNING *;
    `, [
      headline_main_ar, headline_main_en, 
      headline_sub_ar, headline_sub_en, 
      description_ar, description_en, 
      btn_book_ar, btn_book_en, 
      btn_explore_ar, btn_explore_en
    ]);

    if (result.rows.length === 0) {
      // حالة احتياطية إذا كانت قاعدة البيانات فارغة تماماً لإنشاء السطر الأول
      const insertResult = await pool.query(`
        INSERT INTO hero_settings (
          id, 
          headline_main_ar, headline_main_en, 
          headline_sub_ar, headline_sub_en, 
          description_ar, description_en, 
          btn_book_ar, btn_book_en, 
          btn_explore_ar, btn_explore_en, 
          seat_price, tour_title_ar, tour_title_en, tour_time_ar, tour_time_en, tour_status_ar, tour_status_en
        )
        VALUES (
          1, 
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          120000, 'جولة افتراضية', 'Virtual Tour', '07:30 ص', '07:30 AM', 'متاحة', 'Available'
        ) 
        RETURNING *;
      `, [
        headline_main_ar, headline_main_en, 
        headline_sub_ar, headline_sub_en, 
        description_ar, description_en, 
        btn_book_ar, btn_book_en, 
        btn_explore_ar, btn_explore_en
      ]);
      
      return res.json(insertResult.rows[0]);
    }

    res.json(result.rows[0]); 
  } catch (err) {
    console.error("Error updating hero data:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
});
// ------------------------------------------------------------------------------

// 3. رابط جلب معلومات وميزات قسم "من نحن" (GET) للموقع والداشبورد
app.get('/api/about-info', async (req, res) => {
  const lang = req.query.lang || 'ar'; // الافتراضي عربي

  try {
    const settingsResult = await pool.query('SELECT * FROM about_settings LIMIT 1');
    const featuresResult = await pool.query('SELECT * FROM about_features ORDER BY id ASC');

    const rawSettings = settingsResult.rows[0];

    // فلترة البيانات بناءً على اللغة المطلوبة للـ Front-End
    const info = rawSettings ? {
      badge: lang === 'en' ? rawSettings.badge_en : rawSettings.badge_ar,
      title: lang === 'en' ? rawSettings.title_en : rawSettings.title_ar
    } : { 
      badge: lang === 'en' ? "Our Features" : "ميزاتنا وخدماتنا", 
      title: lang === 'en' ? "Leaders in Tourism Transport" : "الريادة في النقل السياحي والرحلات" 
    };

    const features = featuresResult.rows.map(feat => ({
      id: feat.id,
      feat_id: feat.feat_id,
      icon: feat.icon,
      title: lang === 'en' ? feat.title_en : feat.title_ar,
      description: lang === 'en' ? feat.description_en : feat.description_ar
    }));

    // نرسل أيضاً البيانات الخام باللغتين للداشبورد إذا لزم الأمر
    res.json({
      info,
      features,
      raw: {
        settings: rawSettings,
        features: featuresResult.rows
      }
    });

  } catch (err) {
    console.error("خطأ في جلب بيانات قسم من نحن:", err);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب بيانات قسم من نحن" });
  }
});

// ============================================================

// ============================================================
app.put('/api/about-info', async (req, res) => {
  const { 
    badge_ar, badge_en, 
    title_ar, title_en, 
    features 
  } = req.body;

  try {
    // 1. تحديث العناوين الرئيسية باللغتين معاً في جدول about_settings
    await pool.query(`
      UPDATE about_settings 
      SET badge_ar = $1, badge_en = $2, title_ar = $3, title_en = $4
      WHERE id = 1;
    `, [badge_ar, badge_en, title_ar, title_en]);

    // 2. تحديث الميزات داخل التكرار باللغتين بناءً على الـ feat_id
    if (features && Array.isArray(features)) {
      for (const feat of features) {
        await pool.query(`
          UPDATE about_features 
          SET icon = $1, title_ar = $2, title_en = $3, description_ar = $4, description_en = $5
          WHERE feat_id = $6;
        `, [feat.icon, feat.title_ar, feat.title_en, feat.description_ar, feat.description_en, feat.feat_id]);
      }
    }

    res.json({ message: "🎉 تم تحديث قسم من نحن وميزاته باللغتين بنجاح!" });
  } catch (err) {
    console.error("خطأ في تحديث بيانات قسم من نحن اللغوية:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
});
// ------------------------------------------------------------------------------

// 4. جلب جميع العروض الخاصة لصفحة الفرونت (GET)
// لا يتطلب أي تغيير لأن كائن JSONB يعود تلقائياً ككائن JS مقروء للفرونت إند!
app.get('/api/special-offers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM special_offers ORDER BY id ASC');
    
    const formattedOffers = result.rows.map(row => ({
      id: row.offer_id,
      title: row.title,          // سيعود ككائن تلقائياً: { ar: "...", en: "..." }
      bookingName: row.booking_name, // { ar: "...", en: "..." }
      description: row.description, // { ar: "...", en: "..." }
      discount: row.discount,    // { ar: "...", en: "..." }
      price: row.price           // يبقى رقماً
    }));

    res.json(formattedOffers);
  } catch (err) {
    console.error("Error fetching special offers:", err.message);
    res.status(500).json({ error: "Server Error" });
  }
});


// 1. تحديث عرض خاص قائم (PUT)
// هنا نتوقع أن يرسل الفرونت إند الكائنات بالشكل: title: { ar: "...", en: "..." }
app.put('/api/special-offers/:offer_id', async (req, res) => {
  const { offer_id } = req.params;
  const { title, bookingName, description, discount, price } = req.body;

  try {
    const result = await pool.query(`
      UPDATE special_offers
      SET title = $1, booking_name = $2, description = $3, discount = $4, price = $5
      WHERE offer_id = $6 RETURNING *;
    `, [
      typeof title === 'object' ? JSON.stringify(title) : title,
      typeof bookingName === 'object' ? JSON.stringify(bookingName) : bookingName,
      typeof description === 'object' ? JSON.stringify(description) : description,
      typeof discount === 'object' ? JSON.stringify(discount) : discount,
      price,
      offer_id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "العرض غير موجود" });
    }

    res.json({ message: "🎉 تم تحديث العرض الخاص بنجاح!", offer: result.rows[0] });
  } catch (err) {
    console.error("خطأ في تحديث العرض:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
});

// 2. إضافة عرض خاص جديد (POST)
app.post('/api/special-offers', async (req, res) => {
  const { offer_id, title, bookingName, description, discount, price } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO special_offers (offer_id, title, booking_name, description, discount, price)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `, [
      offer_id, 
      typeof title === 'object' ? JSON.stringify(title) : title,
      typeof bookingName === 'object' ? JSON.stringify(bookingName) : bookingName,
      typeof description === 'object' ? JSON.stringify(description) : description,
      typeof discount === 'object' ? JSON.stringify(discount) : discount,
      price
    ]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("خطأ في إضافة العرض:", err.message);
    res.status(500).json({ error: "خطأ في إضافة العرض الجديد" });
  }
});

// 3. حذف عرض خاص (DELETE) - يبقى كما هو تماماً لأنه يعتمد على الـ offer_id
app.delete('/api/special-offers/:offer_id', async (req, res) => {
  const { offer_id } = req.params;
  try {
    const result = await pool.query('DELETE FROM special_offers WHERE offer_id = $1 RETURNING *', [offer_id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "العرض غير موجود بالفعل" });
    }
    res.json({ success: true, message: "تم حذف العرض الخاص بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "خطأ في حذف العرض" });
  }
});
// 1. رابط جلب آراء المسافرين لصفحة الفرونت (GET)
app.get('/api/testimonials', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM testimonials ORDER BY id ASC');
    
    // تحويل الأسماء لتتوافق تماماً مع حقول الفرونت آيند (avatar_url إلى avatar)
    const formattedReviews = result.rows.map(row => ({
      id: row.review_id,
      name: row.name,       // يعود ككائن تلقائياً: { ar: "...", en: "..." }
      role: row.role,       // { ar: "...", en: "..." }
      comment: row.comment,   // { ar: "...", en: "..." }
      rating: row.rating,
      avatar: row.avatar_url
    }));

    res.json(formattedReviews);
  } catch (err) {
    console.error("خطأ في جلب آراء المسافرين:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب الآراء" });
  }
});
// ---------------------------------------------------------------------------------
// 🔄 رابط جلب بيانات قسم الوجهات السياحية (GET) - يدعم العرض المصفى للفرونت والعرض الكامل للداشبورد
app.get('/api/destinations-section', async (req, res) => {
  const lang = req.query.lang; // قد يكون 'ar' أو 'en' أو undefined في الداشبورد
  try {
    const settingsResult = await pool.query('SELECT * FROM destination_section_settings LIMIT 1');
    const itemsResult = await pool.query('SELECT * FROM destinations ORDER BY id ASC');

    const settings = settingsResult.rows[0] || {};

    // إذا لم يتم تحديد لغة (طلب من لوحة التحكم لتعديل البيانات كاملة)
    if (!lang) {
      const formattedItems = itemsResult.rows.map(row => ({
        id: row.dest_id,
        title_ar: row.title_ar,
        title_en: row.title_en,
        description_ar: row.description_ar,
        description_en: row.description_en,
        alt_text_ar: row.alt_text_ar,
        alt_text_en: row.alt_text_en,
        image: row.image_url,
        featured: row.featured,
        gridClass: row.grid_class,
        titleClass: row.title_class,
        paddingClass: row.padding_class
      }));

      return res.json({
        title_ar: settings.title_ar,
        title_en: settings.title_en,
        description_ar: settings.description_ar,
        description_en: settings.description_en,
        viewAllText_ar: settings.view_all_text_ar,
        viewAllText_en: settings.view_all_text_en,
        items: formattedItems
      });
    }

    // إذا طلبت اللغة المحددة (لعرض الموقع للزوار)
    const formattedItems = itemsResult.rows.map(row => ({
      id: row.dest_id,
      title: lang === 'en' ? row.title_en : row.title_ar,
      description: lang === 'en' ? row.description_en : row.description_ar,
      alt: lang === 'en' ? row.alt_text_en : row.alt_text_ar,
      image: row.image_url,
      featured: row.featured,
      gridClass: row.grid_class,
      titleClass: row.title_class,
      paddingClass: row.padding_class
    }));

    res.json({
      title: lang === 'en' ? settings.title_en : settings.title_ar,
      description: lang === 'en' ? settings.description_en : settings.description_ar,
      viewAllText: lang === 'en' ? settings.view_all_text_en : settings.view_all_text_ar,
      items: formattedItems
    });

  } catch (err) {
    console.error("خطأ في جلب بيانات قسم الوجهات:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب البيانات" });
  }
});

// 1️⃣ تحديث العناوين والإعدادات العامة لقسم الكنوز (لوحة التحكم)
app.put('/api/destinations-section/settings', async (req, res) => {
  const { title_ar, title_en, description_ar, description_en, view_all_text_ar, view_all_text_en } = req.body;
  try {
    const result = await pool.query(`
      UPDATE destination_section_settings 
      SET title_ar = $1, title_en = $2, description_ar = $3, description_en = $4, view_all_text_ar = $5, view_all_text_en = $6
      WHERE id = 1 RETURNING *;
    `, [title_ar, title_en, description_ar, description_en, view_all_text_ar, view_all_text_en]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "خطأ في تحديث إعدادات القسم" });
  }
});

// 2️⃣ تحديث بيانات مدينة/محافظة معينة (لوحة التحكم)
app.put('/api/destinations/:dest_id', async (req, res) => {
  const { dest_id } = req.params;
  const { title_ar, title_en, description_ar, description_en, image_url } = req.body;
  try {
    const result = await pool.query(`
      UPDATE destinations 
      SET title_ar = $1, title_en = $2, description_ar = $3, description_en = $4, image_url = $5
      WHERE dest_id = $6 RETURNING *;
    `, [title_ar, title_en, description_ar, description_en, image_url, dest_id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "خطأ في تحديث بيانات المدينة" });
  }
});

// 3️⃣ جلب المعالم الأثرية التابعة لمدينة محددة (يدعم الفرز للفرونت أو العرض الكامل للداشبورد)
app.get('/api/monuments/:dest_id', async (req, res) => {
  const lang = req.query.lang;
  try {
    const result = await pool.query('SELECT * FROM monuments WHERE destination_id = $1 ORDER BY id ASC', [req.params.dest_id]);
    
    if (!lang) {
      return res.json(result.rows); // يرسل الحقول كاملة للوحة التحكم (_ar و _en)
    }

    // ينسق البيانات للفرونت إيند حسب لغة الزائر الحالية
    const formattedMonuments = result.rows.map(row => ({
      id: row.id,
      destinationId: row.destination_id,
      title: lang === 'en' ? row.title_en : row.title_ar,
      description: lang === 'en' ? row.description_en : row.description_ar,
      imageUrl: row.image_url,
      location: lang === 'en' ? row.location_en : row.location_ar,
      tags: lang === 'en' ? row.tags_en : row.tags_ar
    }));

    res.json(formattedMonuments);
  } catch (err) {
    res.status(500).json({ error: "خطأ في جلب المعالم" });
  }
});

// 4️⃣ إضافة معلم أثري جديد لمدينة (لوحة التحكم)
app.post('/api/monuments', async (req, res) => {
  const { destination_id, title_ar, title_en, description_ar, description_en, image_url, location_ar, location_en, tags_ar, tags_en } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO monuments (destination_id, title_ar, title_en, description_ar, description_en, image_url, location_ar, location_en, tags_ar, tags_en)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *;
    `, [destination_id, title_ar, title_en, description_ar, description_en, image_url, location_ar, location_en, tags_ar, tags_en]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطأ في إضافة المعلم" });
  }
});

// 5️⃣ حذف معلم أثري
app.delete('/api/monuments/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM monuments WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: "تم حذف المعلم بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "خطأ في حذف المعلم" });
  }
});
// -----------------------------------------------------------------------
// ==========================================
// قسم إعدادات وبيانات الاتصال وتعدد اللغات
// ==========================================

// أ) رابط جلب نصوص وبيانات قسم اتصل بنا الحية للفرونت والداشبورد (GET)
app.get('/api/contact-info', async (req, res) => {
  try {
    const settingsResult = await pool.query('SELECT * FROM contact_settings LIMIT 1');
    const phonesResult = await pool.query('SELECT id, phone_number FROM contact_phones ORDER BY id ASC');

    if (settingsResult.rows.length === 0) {
      return res.status(404).json({ error: "إعدادات التواصل غير موجودة بقاعدة البيانات" });
    }

    res.json({
      settings: settingsResult.rows[0], // يعود تلقائياً ككائنات JSON تحتوي على { ar, en }
      phones: phonesResult.rows
    });
  } catch (err) {
    console.error("خطأ في جلب بيانات قسم الاتصال:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب بيانات قسم الاتصال" });
  }
});

// ب) رابط تحديث الإعدادات العامة للاتصال (العنوان، الوصف، الموقع، الإيميل، الخريطة) (PUT)
app.put('/api/contact-info/settings', async (req, res) => {
  const { title, description, address, email, map_img_url } = req.body;
  try {
    // التحديث سيتم دائماً على السجل الرئيسي المتاح بقسم اتصل بنا
    const queryText = `
      UPDATE contact_settings
      SET title = $1, description = $2, address = $3, email = $4, map_img_url = $5
      WHERE id = (SELECT id FROM contact_settings LIMIT 1) RETURNING *;
    `;
    
    const values = [
      typeof title === 'object' ? JSON.stringify(title) : title,
      typeof description === 'object' ? JSON.stringify(description) : description,
      typeof address === 'object' ? JSON.stringify(address) : address,
      email,
      map_img_url
    ];
    
    const result = await pool.query(queryText, values);

    res.json({ 
      success: true, 
      message: "🎉 تم تحديث إعدادات وموقع الاتصال بنجاح!", 
      settings: result.rows[0] 
    });
  } catch (err) {
    console.error("خطأ في تحديث إعدادات الاتصال:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء تحديث البيانات" });
  }
});

// ج) رابط إضافة رقم هاتف جديد للشركة (POST)
app.post('/api/contact-info/phones', async (req, res) => {
  const { phone_number } = req.body;
  if (!phone_number) return res.status(400).json({ error: "رقم الهاتف مطلوب" });
  
  try {
    const result = await pool.query(
      'INSERT INTO contact_phones (phone_number) VALUES ($1) RETURNING *;',
      [phone_number]
    );
    res.json({ success: true, phone: result.rows[0] });
  } catch (err) {
    console.error("خطأ في إضافة رقم الهاتف:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء إضافة الرقم" });
  }
});

// د) رابط حذف رقم هاتف معين بالاعتماد على الـ ID لتجنب مشاكل الحذف النصي (DELETE)
app.delete('/api/contact-info/phones/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM contact_phones WHERE id = $1 RETURNING *;', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "رقم الهاتف غير موجود" });
    
    res.json({ success: true, message: "تم حذف رقم الهاتف بنجاح" });
  } catch (err) {
    console.error("خطأ في حذف رقم الهاتف:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء حذف الرقم" });
  }
});

// ==========================================
// رسائل اتصل بنا الموجهة للداشبورد
// ==========================================

// هـ) رابط استقبال رسائل "اتصل بنا" من فورم العميل وحفظها (POST)
app.post('/api/contact', async (req, res) => {
  try {
    const { fullName, phone, email, inquiryType, message } = req.body;

    // التحقق البسيط من ملء الحقول الإلزامية
    if (!fullName || !phone || !message) {
      return res.status(400).json({ success: false, error: "يرجى ملء الحقول الإلزامية" });
    }

    const queryText = `
      INSERT INTO contact_messages (full_name, phone, email, inquiry_type, message)
      VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `;
    
    const values = [fullName, phone, email, inquiryType || 'عام', message];
    const result = await pool.query(queryText, values);

    console.log("📥 تم استقبال رسالة جديدة بنجاح وحفظها للداشبورد:", result.rows[0]);
    res.status(201).json({ success: true, message: "تم حفظ رسالتك بنجاح!" });
  } catch (err) {
    console.error("خطأ في حفظ رسالة الاتصال في السيرفر:", err.message);
    res.status(500).json({ success: false, error: "حدث خطأ في السيرفر أثناء إرسال الرسالة" });
  }
});

// و) رابط جلب الرسائل الواردة للداشبورد (GET)
app.get('/api/contact-messages', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contact_messages ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error("خطأ في جلب الرسائل:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب الرسائل" });
  }
});

// ز) رابط حذف رسالة واردة من الداشبورد (DELETE)
app.delete('/api/contact-messages/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM contact_messages WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "الرسالة غير موجودة" });
    
    res.json({ success: true, message: "تم مسح رسالة التواصل بنجاح" });
  } catch (err) {
    console.error("خطأ في حذف الرسالة:", err.message);
    res.status(500).json({ error: "خطأ في السيرفر أثناء الحذف" });
  }
});
// ============================================================
// 🏛️ راوت جلب تفاصيل محافظة محددة مع كافة معالمها الأثرية
// ============================================================
app.get('/api/province/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 1. استعلام لجلب البيانات الأساسية للمحافظة
    const provinceQuery = await pool.query(
      'SELECT * FROM destinations WHERE dest_id = $1', 
      [id]
    );
    
    // إذا لم تكن المحافظة موجودة في قاعدة البيانات
    if (provinceQuery.rows.length === 0) {
      return res.status(404).json({ error: "المحافظة المطلوبة غير موجودة" });
    }

    const province = provinceQuery.rows[0];

    // 2. استعلام لجلب كافة المعالم الأثرية المرتبطة بهذه المحافظة
    const monumentsQuery = await pool.query(
      'SELECT * FROM monuments WHERE destination_id = $1 ORDER BY id ASC', 
      [id]
    );

    // 3. صياغة وتشكيل الـ JSON المسترجع ليطابق تماماً ما يتوقعه الفرونت آيند في صفحة ProvinceDetails
    res.json({
      provinceName: "استكشف الكنوز الأثرية",
      title: `معالم وآثار ${province.title}`,
      description: province.description,
      backText: "العودة للرئيسية",
      items: monumentsQuery.rows.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        image_url: row.image_url,
        location: row.location,
        tags: row.tags // مصفوفة الهاشتاغات المسترجعة من الـ PostgreSQL
      }))
    });

  } catch (err) {
    console.error("❌ خطأ في الباك آيند أثناء جلب معالم المحافظة:", err.message);
    res.status(500).json({ error: "حدث خطأ داخلي في السيرفر" });
  }
});
// ============================================================
// ============================================================
// 🗺️ راوت جلب الرحلات السياحية (touristDestinationsData)
// ============================================================
app.get('/api/featured-tours', async (req, res) => {
  try {
    // 1. جلب البيانات من جدول الـ PostgreSQL (الحقول الـ 12 الأصلية)
    const result = await pool.query('SELECT * FROM touristDestinationsData');
    
    // دالة مساعدة لعمل parse آمن للحقول النصية المخزن بداخلها كائنات لغات (JSON Strings)
    const safeParse = (data, defaultValue = {}) => {
      if (typeof data === 'string') {
        try {
          return JSON.parse(data);
        } catch (e) {
          return { ar: data, en: data }; // في حال وجود نصوص قديمة غير محولة، تعود كلغة افتراضية
        }
      }
      return data || defaultValue;
    };

    // 2. معالجة الصفوف لضمان تحويل كافة نصوص الـ JSON لكائنات صالحة للفرونت آيند دون تغيير الأسماء
    const items = result.rows.map(row => {
      return {
        id: row.id,
        province: safeParse(row.province),       // يعود كـ Object يحتوي { ar, en }
        title: safeParse(row.title),             // يعود كـ Object يحتوي { ar, en }
        bookingName: row.bookingname,             // حقل ثابت كما هو في قاعدة البيانات (PostgreSQL أحرف صغيرة)
        description: safeParse(row.description), // يعود كـ Object يحتوي { ar, en }
        price: safeParse(row.price),             // يعود كـ Object يحتوي { ar, en }
        image: row.image,
        alt: safeParse(row.alt),                 // يعود كـ Object يحتوي { ar, en }
        featured: row.featured,
        gridClass: row.gridclass || row.gridClass,
        titleClass: row.titleclass || row.titleClass,
        details: safeParse(row.details)          // يعود كـ Object يحتوي تفريعات اللغات الكاملة لـ { ar, en }
      };
    });

    // 3. إرسال الاستجابة بالهيكلية الشاملة المتوافقة مع الـ Component في الفرونت مع دعم اللغات للـ Headers أيضاً
    res.json({
      title: {
        ar: "جميع الرحلات السياحية للمحافظات السورية",
        en: "All Tourist Destinations in Syrian Governorates"
      },
      description: {
        ar: "استكشف الكنوز الأثرية والتاريخية الممتدة عبر كافة المحافظات من قلب البادية وحتى قمم الجبال الساحلية.",
        en: "Explore archaeological and historical treasures stretching across all governorates, from the heart of the desert to the coastal mountain peaks."
      },
      viewAllText: {
        ar: "عرض الكل",
        en: "View All"
      },
      items: items // المصفوفة الكاملة الـ 11 معلم بدون أي نقص ببياناتها
    });

  } catch (err) {
    console.error("Error fetching tourist destinations:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
});

// 1. تحديث بيانات رحلة سياحية معينة (PUT)
app.put('/api/featured-tours/:id', async (req, res) => {
  const { id } = req.params;
  const { province, title, bookingName, description, price, image, alt, featured, details } = req.body;

  try {
    // نقوم بحفظ الكائنات المترجمة القادمة من الفرونت بعد تحويلها لـ نصوص JSON بأمان لتناسب نوع أعمدة الجدول
    const result = await pool.query(`
      UPDATE touristDestinationsData
      SET province = $1, title = $2, bookingName = $3, description = $4, 
          price = $5, image = $6, alt = $7, featured = $8, details = $9
      WHERE id = $10 RETURNING *;
    `, [
      typeof province === 'object' ? JSON.stringify(province) : province,
      typeof title === 'object' ? JSON.stringify(title) : title,
      bookingName,
      typeof description === 'object' ? JSON.stringify(description) : description,
      typeof price === 'object' ? JSON.stringify(price) : price,
      image,
      typeof alt === 'object' ? JSON.stringify(alt) : alt,
      featured,
      typeof details === 'object' ? JSON.stringify(details) : details,
      id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "الرحلة غير موجودة" });
    }

    res.json({ message: "🎉 تم تحديث الرحلة بنجاح!", tour: result.rows[0] });
  } catch (err) {
    console.error("خطأ في تحديث الرحلة:", err.message);
    res.status(500).json({ error: "Server Error", message: err.message });
  }
});

// 2. إضافة رحلة سياحية جديدة بالكامل (POST)
app.post('/api/featured-tours', async (req, res) => {
  const { id, province, title, bookingName, description, price, image, alt, featured, details } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO touristDestinationsData (id, province, title, bookingName, description, price, image, alt, featured, details, gridClass, titleClass)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'col-span-12 md:col-span-4 h-[350px] p-6', 'font-headline-sm text-headline-sm font-bold mb-1')
      RETURNING *;
    `, [
      id, 
      typeof province === 'object' ? JSON.stringify(province) : province, 
      typeof title === 'object' ? JSON.stringify(title) : title, 
      bookingName, 
      typeof description === 'object' ? JSON.stringify(description) : description, 
      typeof price === 'object' ? JSON.stringify(price) : price, 
      image, 
      typeof alt === 'object' ? JSON.stringify(alt) : alt, 
      featured, 
      typeof details === 'object' ? JSON.stringify(details) : details
    ]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("خطأ في إضافة الرحلة:", err.message);
    res.status(500).json({ error: "خطأ في إضافة الرحلة" });
  }
});

// 3. حذف رحلة سياحية (DELETE)
app.delete('/api/featured-tours/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM touristDestinationsData WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: "تم حذف الرحلة بنجاح من النظام" });
  } catch (err) {
    res.status(500).json({ error: "خطأ في حذف الرحلة" });
  }
});
// 1. جلب جميع الحجوزات مرتبة من الأحدث للأقدم (GET)
app.get('/api/bookings', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bookings ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error("خطأ في جلب الحجوزات من قاعدة البيانات:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء جلب الحجوزات" });
  }
});

// 2. تحديث حالة الحجز والجدولة (confirmed, cancelled, pending) (PUT)
app.put('/api/bookings/:booking_code/status', async (req, res) => {
  const { booking_code } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(`
      UPDATE bookings 
      SET status = $1 
      WHERE booking_code = $2 RETURNING *;
    `, [status, booking_code]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "عذراً، هذا الحجز غير موجود" });
    }

    res.json({ success: true, message: "تم تحديث حالة الحجز في السيرفر بنجاح", booking: result.rows[0] });
  } catch (err) {
    console.error("خطأ في تحديث حقل الحالة:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء تعديل الحالة" });
  }
});

// 3. مسح أو إلغاء سجل حجز من النظام (DELETE)
app.delete('/api/bookings/:booking_code', async (req, res) => {
  const { booking_code } = req.params;
  try {
    const result = await pool.query('DELETE FROM bookings WHERE booking_code = $1 RETURNING *', [booking_code]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "الحجز غير موجود مسبقاً" });
    }
    res.json({ success: true, message: "تم مسح سجل الحجز نهائياً من النظام" });
  } catch (err) {
    console.error("خطأ أثناء حذف الحجز:", err.message);
    res.status(500).json({ error: "حدث خطأ في السيرفر أثناء حذف الحجز" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


