# طلبات الـ API لميزة متابعة الشركات (Follow Companies)

الميزة مربوطة بالـ endpoints دي:

- `POST user/companies/{id}/toggle-follow`
- `GET user/following-companies`
- `GET company/followers`

أي قيمة مش راجعة من الـ API بتظهر في الواجهة كـ `#`. الكود كله في `src/features/company-follow`.

آخر مراجعة على الـ test backend: 2026-12-08.

## 1. بروفايل الشركة العام: `GET user/companies/{id}` (مكتمل)

- الـ endpoint بيرجّع `is_followed` و `followers_count`، والفرونت مربوط بيهم.

## 2. الشركات اللي المرشح بيتابعها: `GET user/following-companies`

- الملفات: `src/features/company-follow/services/company-follow-service.ts` (`mapFollowedCompany`) و `src/features/company-follow/components/FollowingCompanyCard.tsx`
- اتربط: `open_jobs_count` و `followed_at`. والـ param `search` شغال.

| المطلوب | ليه |
|---|---|
| `domain` يرجع `{ id, title }` | نوع الشركة تحت الاسم (Hospital، Healthcare Group). الفرونت بيقرا `domain.title`، بس الحقل راجع `null` لشركة CarePlus مع إن عندها `domain_id: 11`، فالسطر بيظهر `#`. |

## 3. متابعين الشركة: `GET company/followers`

- الملفات: `src/features/company-follow/services/company-follow-service.ts` (`mapCompanyFollower`) و `src/features/company-follow/components/CompanyFollowersTable.tsx`
- اتربط: `country` و `city` (عمود Location، مثلًا "Cairo, Egypt")، و `followed_at` (عمود Followed on). والـ param `country_id` شغال.

| المطلوب | ليه |
|---|---|
| `job_title` يرجع `{ id, title }` | عمود Job Title. حاليًا بيرجع `job_title_id` بس، و `title` بيرجع `null`، فالعمود بيظهر `#`. |

## 4. صلاحيات `company/followers` (اتحسمت)

- كل أدوار الشركة تشوف المتابعين **ماعدا `hiring_manager`**. المطلوب من الباك إند يرجّع 403 للـ `hiring_manager` على `company/followers`.
- الفرونت: صفحة المتابعين وكارد العدد جوه `/company/company-profile`، والـ `hiring_manager` أصلًا مالوش صلاحية على الـ route ده (`src/features/company/constants/company-role-access.ts`).
- زرار View Profile بيظهر بس للأدوار اللي ليها صلاحية على `/company/candidate-profile`. الـ `admin` والـ `branding_specialist` بيشوفوا الجدول من غير العمود ده.

## 5. أسئلة محتاجة إجابة

- **`id` في `company/followers`**: هو `user_id` بتاع المرشح؟ الفرونت بيستخدمه في رابط View Profile (`/company/candidate-profile?candidateId=...`).
- **`toggle-follow` لحساب employer**: المفروض يرجّع 403. الفرونت بيخبّي الزرار للـ employer، لكن لازم الباك إند يتحقق هو كمان.

## ملاحظة على التواريخ

`followed_at` بيرجع نص متنسق حسب `Accept-Language` ("8 December 2026" و "٨ ديسمبر ٢٠٢٦")، والفرونت بيعرضه زي ما هو.

## الأولوية

1. `job_title` في المتابعين.
2. `domain` في `following-companies`.
3. الإجابة على الأسئلة المفتوحة.
