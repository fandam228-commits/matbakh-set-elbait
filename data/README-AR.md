# دليل تعديل وإضافة الوصفات والصور والفيديوهات — مطبخ ست البيت

تقدري تضيفي وصفات جديدة أو تبدّلي الصور وروابط الفيديوهات بنفسك من غير أي تعديل في الكود:

## 1. مكان الصور (لتبديلها بصور مطبخك)
- صورة الغلاف الرئيسية (الهيرو): `public/images/hero/hero-table.jpg`
- صور الوصفات والتصنيفات: `public/images/recipes/`
  - بس حطّي صورتك الجديدة بنفس الاسم (أو باسم جديد زي `fatta-masriya.jpg`) واكتبي المسار `/images/recipes/fatta-masriya.jpg` في ملف الوصفات.

## 2. إضافة وصفة جديدة (`data/recipes.json`)
افتحي ملف `data/recipes.json` وانسخي أي وصفة من الوصفات الموجودة وعدّلي بياناتها:
- `slug`: اسم إنجليزي بسيط من غير مسافات لرابط الوصفة (مثال: `fatta-bil-lahma`).
- `title`: اسم الوصفة بالعربي.
- `category`: اسم التصنيف الرئيسي (`egyptian-dishes`، `oriental-dishes`، `desserts`، `drinks`، `breakfast`، `dinner`، `pastries`، `soups`).
- `subcategories`: الفلاتر الفرعية اللي الوصفة تظهر تحتها.
- `image`: مسار الصورة داخل `public/images/recipes/...`.
- `ingredients`: قائمة المقادير (`item` و `amount`).
- `steps`: الخطوات المرقمة بالترتيب.
- `video.embedUrl`: حطّي رابط ريل إنستجرام (`https://www.instagram.com/reel/XXXX/`) أو رابط يوتيوب (`https://www.youtube.com/watch?v=XXXX`) وهيتضمّن تلقائيًا في مشغّل الفيديو!

## 3. تعديل الفيديوهات (`data/videos.json`)
افتحي `data/videos.json` وبدّلي `embedUrl` و `instagramUrl` برابط الريل أو فيديو اليوتيوب الخاص بكل وصفة.

## 4. تعديل النصوص الرئيسية ورابط الإنستجرام (`data/site.json`)
كل نصوص الصفحة الرئيسية، صفحة «عن المطبخ»، واسم حساب الإنستجرام موجودة في `data/site.json`.