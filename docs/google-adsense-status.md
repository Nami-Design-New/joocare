# حالة إعلانات Google AdSense

الخطة الكاملة في [google-adsense-plan.md](google-adsense-plan.md).

> **Publisher ID:** `ca-pub-7886270893927077`
>
> الكود جاهز. **مفيش إعلان هيظهر** لحد ما الـ ID يتحط على السيرفر، والـ Slot IDs تتحط في `AD_SLOTS`، والدومين يبقى Ready.
>
> **التيست:** `joocare.cloud` (إعلانات تجريبية) — **الـ production:** `joocare.com` (إعلانات حقيقية). الكود بيفرّق بينهم لوحده.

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
| أرقام الأماكن `AD_SLOTS` (فاضية لسه) | `src/shared/constants/index.ts` |
| الترجمة `common.ads.label` | `messages/en.json`، `messages/ar.json` |
| ملف `ads.txt` بالـ Publisher ID | `public/ads.txt` |
| وضع الاختبار `data-adtest="on"` على أي دومين غير `joocare.com` | `AdSlot.tsx`، و`ADSENSE_LIVE_HOSTS` في `src/shared/constants/index.ts` |
| تركيب الإعلانات في الـ 3 أماكن | `jobs/page.tsx`، `jobs/[slug]/page.tsx`، `(shared-layout)/page.tsx` |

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

**1. التجربة على `joocare.cloud`**
- [x] Request review (الحالة: Getting ready)
- [ ] الـ DevOps: إضافة `NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-7886270893927077"` على سيرفر التيست، وبعدين **build جديد** (مش restart بس)
- [ ] التأكد إن السكريبت ظاهر في الموقع
- [ ] إنشاء الـ 3 Ad units من Ads ← By ad unit ← Display ads، بالأسماء اللي في جدول الأماكن في [ملف الخطة](google-adsense-plan.md)
- [ ] حط الـ 3 Slot IDs في `AD_SLOTS` في `src/shared/constants/index.ts` (نفس الأرقام للدومينين)
- [ ] بعد ما الحالة تبقى Ready: الإعلانات بتظهر، والمكان بيختفي لو مفيش إعلان، وإعلان السايدبار مش بيظهر على الموبايل
- [ ] الفريق ما يضغطش على الإعلانات، حتى في وضع الاختبار

**2. النقل لـ `joocare.com`**
- [ ] الـ DevOps: نفس المتغير على سيرفر الـ production، وbuild جديد
- [ ] Deploy، والتأكد إن `https://joocare.com/ads.txt` بيفتح (حالته دلوقتي Not found)
- [ ] AdSense: Sites ← joocare.com ← Verify ← **Request review** (موافقة التيست مش بتغطيه)
- [ ] تفعيل رسالة الموافقة على الكوكيز (Privacy & messaging)
- [ ] حجب إعلانات مواقع التوظيف المنافسة (Brand safety ← Blocking controls)

**3. التنظيف بعد ما `joocare.com` يبقى Ready**
- [ ] مسح `joocare.cloud` من Sites
- [ ] الـ DevOps: شيل المتغير من سيرفر التيست، وbuild جديد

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
