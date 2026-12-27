# حالة إعلانات Google AdSense

الخطة الكاملة في [google-adsense-plan.md](google-adsense-plan.md).

> **Publisher ID:** `ca-pub-7886270893927077`
>
> الكود جاهز. **مفيش إعلان هيظهر** لحد ما الـ ID يتحط على سيرفر الـ production والـ Slot IDs تتحط في `AD_SLOTS`.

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
| ملف `ads.txt` بالـ Publisher ID | `public/ads.txt` |
| تركيب الإعلانات في الـ 5 أماكن | `JobsList.tsx`، `jobs/page.tsx`، `jobs/[slug]/page.tsx`، `(shared-layout)/page.tsx` |

---

## ⏳ اللي لسه

### الإدارة
- [x] إنشاء حساب AdSense باسم الشركة
- [x] إضافة الفرونت كمستخدم
- [ ] إدخال الـ PIN، والتحقق من الهوية، والضرايب، والحساب البنكي
- [ ] تحديث صفحة سياسة الخصوصية بإن الموقع فيه إعلانات وكوكيز من جوجل (يفضّل قبل المراجعة أو أثناءها)
- [ ] **قرار:** هل الإعلانات تظهر جنب وظايف الشركات اللي بتدفع؟

### الفرونت
- [x] قبول دعوة AdSense
- [x] إضافة `public/ads.txt`
- [x] حط الـ ID في `.env.local` والتأكد محليًا إن الـ meta tag والسكريبت و`/ads.txt` شغالين
- [x] `joocare.cloud`: الملكية اتأكدت بطريقة ads.txt

**1. الـ DevOps**
- [ ] إضافة `NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-7886270893927077"` في env سيرفر الـ production، وبعدين **build جديد** (مش restart بس)
- [ ] سيرفر التيست: المتغير يفضل فاضي أو مش موجود

**2. التأكد بعد الـ deploy**
- [ ] السكريبت والـ meta tag ظاهرين في صفحات الموقع الحقيقي (`ads.txt` شغال خلاص)

**3. الدومين الصح** (لو `joocare.cloud` هو موقع التيست)
- [ ] تأكيد دومين الـ production
- [ ] AdSense: Sites ← Add site ← دومين الـ production ← Verify
- [ ] **ما نطلبش مراجعة لدومين التيست**: محتواه تجريبي، والضغط على الإعلانات من الفريق ممكن يوقف الحساب

**4. المراجعة**
- [ ] **Request review** على دومين الـ production، والمراجعة بتاخد من أيام لأسابيع

**5. بعد الموافقة (الحالة تبقى Ready)**
- [ ] إنشاء الـ 5 Ad units من Ads ← By ad unit ← Display ads، بالأسماء اللي في جدول الأماكن في [ملف الخطة](google-adsense-plan.md)
- [ ] حط الـ 5 Slot IDs في `AD_SLOTS` في `src/shared/constants/index.ts`
- [ ] تفعيل رسالة الموافقة على الكوكيز (Privacy & messaging)
- [ ] حجب إعلانات مواقع التوظيف المنافسة (Blocking controls)

**6. deploy أخير وتجربة على الموقع الحقيقي**
- [ ] الإعلانات بتظهر
- [ ] المكان بيختفي لو مفيش إعلان
- [ ] إعلانات الديسكتوب مش بتظهر على الموبايل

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
- **طرق التحقق بدائل لبعض:** جوجل محتاجة طريقة واحدة بس. التحقق خلص بالـ `ads.txt`، والـ meta tag مش ضروري، لكن **السكريبت ضروري** لأنه هو اللي بيعرض الإعلانات.
- **كل دومين لوحده في AdSense:** موافقة دومين مش بتغطي التاني، ومفيش redirect بين الدومينات.
- **متغيرات `NEXT_PUBLIC_`** بتتقري وقت الـ build، فأي تغيير فيها محتاج build جديد.
- **الـ ad blocker:** لو الزائر عنده ad blocker، هيفضل مكان فاضي مكتوب عليه "إعلان". نعالجه بعدين لو ضايقكم.
- **أي إعلان الـ Slot ID بتاعه فاضي** في `AD_SLOTS` مش هيظهر. يعني ينفع تشغّل الأماكن واحد واحد.
