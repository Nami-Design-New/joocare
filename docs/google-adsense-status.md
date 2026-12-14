# حالة إعلانات Google AdSense

الخطة الكاملة في [google-adsense-plan.md](google-adsense-plan.md).

> الكود جاهز ومقفول. **مفيش إعلان هيظهر** لحد ما الـ Publisher ID والـ Slot IDs يتحطوا.

---

## ✅ اللي خلص (فرونت)

| الحاجة | الملف |
|---|---|
| قراءة الـ Publisher ID من الـ env والتأكد من شكله | `src/shared/lib/adsense.ts` |
| تحميل سكريبت AdSense، ويتحمل بس لو الـ ID موجود | `src/shared/components/AdSenseScript.tsx` |
| إضافة السكريبت وmeta tag `google-adsense-account` للتحقق من الموقع | `src/app/[locale]/layout.tsx` |
| متغير `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | `.env.example` |
| component الإعلان `AdSlot`: ارتفاع ثابت، وlabel "إعلان"، ويختفي لو مفيش إعلان، وفيه خاصية `desktopOnly` | `src/shared/components/AdSlot.tsx` |
| hook لحجم الشاشة، عشان إعلانات الديسكتوب ما تترسمش على الموبايل | `src/shared/hooks/useMediaQuery.ts` |
| أرقام الأماكن `AD_SLOTS` (فاضية لسه)، ومسافة الإعلانات في القايمة | `src/shared/constants/index.ts` |
| الترجمة `common.ads.label` | `messages/en.json`، `messages/ar.json` |
| تركيب الإعلانات في الـ 5 أماكن | `JobsList.tsx`، `jobs/page.tsx`، `jobs/[slug]/page.tsx`، `(shared-layout)/page.tsx` |

---

## ⏳ اللي لسه

### الإدارة
- [ ] إنشاء حساب AdSense باسم الشركة
- [ ] إضافة الفرونت كمستخدم بصلاحية Standard
- [ ] إدخال الـ PIN، والتحقق من الهوية، والضرايب، والحساب البنكي
- [ ] تحديث صفحة سياسة الخصوصية
- [ ] **قرار:** هل الإعلانات تظهر جنب وظايف الشركات اللي بتدفع؟

### الفرونت (بعد ما الحساب يجهز)
- [ ] قبول دعوة AdSense
- [ ] إضافة `public/ads.txt` بالسطر اللي في الحساب
- [ ] حط `NEXT_PUBLIC_ADSENSE_CLIENT_ID` في `.env` على السيرفر، وبعدين **build جديد**
- [ ] Deploy على الـ production، وبعدها **Request review** في AdSense
- [ ] بعد الموافقة: إنشاء الـ 5 Ad units وحط الـ Slot IDs في `AD_SLOTS`
- [ ] تفعيل رسالة الموافقة على الكوكيز (Privacy & messaging)
- [ ] حجب إعلانات مواقع التوظيف المنافسة (Blocking controls)
- [ ] التجربة على الموقع الحقيقي: الإعلانات بتظهر، والمكان بيختفي لو مفيش إعلان، وإعلانات الديسكتوب مش بتظهر على الموبايل

### الباك
- لا شيء في المرحلة دي.

---

## معاينة أماكن الإعلانات

عشان تشوف أماكن الإعلانات من غير حساب AdSense:

1. حط `NEXT_PUBLIC_ADSENSE_PREVIEW="true"` في `.env.local`
2. شغّل `npm run dev`، هتلاقي مربع متقطع مكتوب فيه اسم المكان في كل مكان إعلان
3. عشان ترجع زي ما كنت: امسح السطر أو خليه `"false"` وأعد تشغيل الـ dev server

> المعاينة بتشتغل في الـ dev بس، ومستحيل تظهر في build الـ production.

---

## ملاحظات
- **الـ ad blocker:** لو الزائر عنده ad blocker، هيفضل مكان فاضي مكتوب عليه "إعلان". نعالجه بعدين لو ضايقكم.
- **أي إعلان الـ Slot ID بتاعه فاضي** في `AD_SLOTS` مش هيظهر. يعني ينفع تشغّل الأماكن واحد واحد.
