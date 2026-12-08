# طلبات الـ API لميزة متابعة الشركات (Follow Companies)

الميزة مربوطة بالـ endpoints دي:

- `POST user/companies/{id}/toggle-follow`
- `GET user/following-companies`
- `GET company/followers`

أي قيمة مش راجعة من الـ API بتظهر في الواجهة كـ `#`. الكود كله في `src/features/company-follow`.

## 1. بروفايل الشركة العام: `GET user/companies/{id}`

- الملفات: `src/features/shared-company-profile/components/HeaderSection.tsx` و `src/features/shared-company-profile/company-profile.type.ts`

| الحقل | النوع | ليه |
|---|---|---|
| `is_following` | boolean | يحدد حالة الزرار (Follow أو Following) أول ما الصفحة تفتح للمرشح اللي عامل login. |
| `followers_count` | number | عدد المتابعين اللي جنب الزرار. |

- الوضع: الزرار بيبدأ دايمًا Follow حتى لو المرشح متابع الشركة، والعدد بيظهر `#`.
- **أولوية عالية:** من غير `is_following` الزرار ممكن يعرض حالة غلط. الفرونت جاهز يقرا الحقلين أول ما يرجعوا.

## 2. الشركات اللي المرشح بيتابعها: `GET user/following-companies`

- الملفات: `src/features/company-follow/services/company-follow-service.ts` (`mapFollowedCompany`) و `src/features/company-follow/components/FollowingCompanyCard.tsx`

| الحقل أو الـ param | النوع | ليه |
|---|---|---|
| `followed_at` | تاريخ ISO، مثلًا `2026-11-12T10:00:00Z` | سطر "Following since". الـ `created_at` الحالي هو تاريخ إنشاء الشركة، وبيرجع نص عربي متنسق مينفعش نعمله format. |
| `open_jobs_count` | number | سطر "8 open jobs". |
| `employer_type` | object `{ id, title }` أو `employer_type_title` | نوع الشركة (Hospital، Healthcare Group). حاليًا بيرجع `employer_type_id` بس. |
| `search` (query param) | string | البحث باسم الشركة. الفرونت بيبعته، ومحتاجين تأكيد إنه شغال. |

## 3. متابعين الشركة: `GET company/followers`

- الملفات: `src/features/company-follow/services/company-follow-service.ts` (`mapCompanyFollower`) و `src/features/company-follow/components/CompanyFollowersTable.tsx`

| الحقل أو الـ param | النوع | ليه |
|---|---|---|
| `job_title` | string | عمود Job Title. |
| `location` | string أو `country` و `city` كـ objects | عمود Location، مثلًا "Cairo, Egypt". |
| `followed_at` | تاريخ ISO | عمود Followed on. |
| `country_id` (query param) | number | فلتر الدولة. الفرونت بيبعته، ومحتاجين تأكيد إنه شغال. |

## 4. صلاحيات `company/followers` (اتحسمت)

- كل أدوار الشركة تشوف المتابعين **ماعدا `hiring_manager`**. المطلوب من الباك إند يرجّع 403 للـ `hiring_manager` على `company/followers`.
- الفرونت: صفحة المتابعين وكارد العدد جوه `/company/company-profile`، والـ `hiring_manager` أصلًا مالوش صلاحية على الـ route ده (`src/features/company/constants/company-role-access.ts`).
- زرار View Profile بيظهر بس للأدوار اللي ليها صلاحية على `/company/candidate-profile`. الـ `admin` والـ `branding_specialist` بيشوفوا الجدول من غير العمود ده.

## 5. أسئلة محتاجة إجابة

- **`is_pinned`** في الـ response بتاع `company/followers`: معناه إيه؟ الديزين مفيهوش حاجة تقابله.
- **`id` في `company/followers`**: هو `user_id` بتاع المرشح؟ الفرونت بيستخدمه في رابط View Profile (`/company/candidate-profile?candidateId=...`).
- **`toggle-follow` لحساب employer**: المفروض يرجّع 403. الفرونت بيخبّي الزرار للـ employer، لكن لازم الباك إند يتحقق هو كمان.

## ملاحظة على التواريخ

أي تاريخ جديد يرجع بصيغة ISO، والفرونت هيعمله format حسب لغة المستخدم.

## الأولوية

1. `is_following` في البروفايل العام.
2. `followed_at` (في القائمتين) و `followers_count`.
3. باقي الحقول، وتأكيد `search` و `country_id`.
