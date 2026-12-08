# الناقص في ربط الـ APIs (مراجعة من الكود)

تاريخ المراجعة: 8 ديسمبر 2026. المراجعة بقراءة الكود فقط، من غير تشغيل التطبيق ولا `lint` ولا `tsc`.

القاعدة: لو الملف ده اختلف مع ملفات docs القديمة، الكود هو المرجع. اتقارن بـ `API_PENDING.md` و`hiring-management-*-pending.md`.

الأولوية: 🔴 يحجب شاشة كاملة، 🟠 بيانات ناقصة في شاشة شغالة، 🟡 تحسين.

## 1. لسه مش مربوط

### فرونت بس (الـ endpoint موجود)

| # | الأولوية | الجزء | الملف | الوضع الحالي | المطلوب |
| - | -------- | ----- | ----- | ------------ | ------- |
| 1.1 | 🟠 | بروفايل المرشح من Talent Database | `src/features/company-talent-database/utils/candidate-profile.ts` | بيتبني من `candidateProfilePreview` ويبدّل الاسم والإيميل والتليفون بس | استخدام `GET C/users/{id}/profile` زي باقي المصادر |
| 1.2 | 🟠 | نسبة المطابقة `90%` | `src/features/jobs/components/candidate/JobMatchBadge.tsx:27` | `score ?? 90` | إخفاء الـ badge أو حالة «غير متاح» لما `match_score` مرجعش |
| 1.3 | 🟡 | فلتر الدول في Talent Database | `src/features/company-talent-database/constants/talent-filters.ts` | `COUNTRIES` ثابتة (4 دول) | lookup الدول من الـ API، والتأكد إن الفلتر بيرجّع نتايج صح |
| 1.4 | 🟡 | اقتراحات الـ Summary وبروفايل الخريج في CV Builder | `ProfessionalSummaryStep.tsx` و`WorkExperienceStep.tsx` | `SUGGESTED_SUMMARIES` و`FRESH_GRADUATE_PROFILE` من `cv-builder-preview-data.ts` | قرار: تفضل ثابتة ولا تيجي من endpoint |

### محتاج قرار أو توضيح

| # | الأولوية | الجزء | الملف | الوضع الحالي | السؤال |
| - | -------- | ----- | ----- | ------------ | ------ |
| 2.1 | 🟠 | CV Match with ATS | `src/features/candidate-cv-match-ats/hooks/useAtsMatch.ts` | مفيش service. timer 2.5 ثانية وبعدها `ATS_PREVIEW_RESULT` ثابتة، و`CV_MATCH_ATS_MODE = 'live'` | الباك عنده endpoint؟ لو لأ، نخلي الـ mode `'coming-soon'` عشان المستخدم ما يشوفش نتيجة مزيفة |
| 2.2 | 🟡 | زرار «Notify me» في ATS والـ AI JD Builder | `AtsComingSoonModal.tsx` و`AiJdBuilderModal.tsx:47` | toast محلي بس | endpoint للاشتراك في الإشعار، أو شيل الزرار |
| 2.3 | 🟡 | صفحة `/company/shared-projects/[projectId]` | `app/[locale]/company/shared-projects/[projectId]/page.tsx` و`useSharedProjectReview.ts` | بتقرا `projectPreviewData`، والقرارات والمقابلات في state محلي | فيه feature `hiring-manager` بـ services حقيقية. الصفحة دي لسه مستخدمة ولا نسخة قديمة تتشال؟ |
| 2.4 | 🟡 | وضع `?preview` في Dashboard الشركة | `useCompanyDashboard.ts` و`useDashboardJobs.ts` و`useActiveJobsPage.ts` | الربط الحقيقي موجود، والـ preview بديل للديزاين | يتشال لما الصفحة تستقر |

### مستني الباك

أرقام البنود من `hiring-management-backend-pending.md`.

| # | الأولوية | المطلوب | بند الباك |
| - | -------- | ------- | --------- |
| 3.1 | 🔴 | إجابات أسئلة التقديم لكل متقدم في `GET C/applications/{jobId}`. دلوقتي `PipelineCandidatesTab.tsx:190` بيعرض `CANDIDATE_ANSWERS_PREVIEW` لكل المتقدمين | 2.1 |
| 3.2 | 🔴 | حالة التقييم و`result_id` لكل متقدم (عمود التقييم بيعرض «Not assigned») | 2.2 |
| 3.3 | 🔴 | تغيير حالة المرشح في المشروع والملاحظة | 6.4 |
| 3.4 | 🔴 | قرارات الـ Hiring Manager والمقابلات | 7.1 إلى 7.3 |
| 3.5 | 🔴 | تطبيق `is_external=1` في `assessment-results` | 4.1 |
| 3.6 | 🟠 | قفل المشروع وفتحه (محلي ومش بيتحفظ) | 6.8 |
| 3.7 | 🟠 | «Link to Job» من نتائج التقييم، وفلتر `project_id` | 5.3 و5.4 |
| 3.8 | 🟠 | `paused_at` وعدد اللي خلّصوا التقييم وعدد التقييمات في التصنيف (بتظهر `#` من `assessment-queries.ts`) | 3.1 و3.5 |
| 3.9 | 🟠 | عدد المرشحين في كارت المشروع، وسجل المشاركة (التاريخ ومين شارك) | 6.5 و6.6 |
| 3.10 | 🟠 | مشاركة مرشح واحد مع Hiring Manager | 6.12 |
| 3.11 | 🟠 | `score_percent` والمصفوفة `assessments` في `projects/{id}/users` | 6.2 و6.14 |
| 3.12 | 🟠 | `last_assessment: null` لمرشح عنده تقييمات | 6.13 |
| 3.13 | 🟠 | `assessment_id` و`expires_at` في `POST U/jobs` و`GET U/jobs/{id}` و`GET U/applications`، وقائمة تقييمات المرشح | 9.1 إلى 9.4 |
| 3.14 | 🟠 | بيانات العداد `attempt_expires_at` و`server_time` والتسليم لما الوقت يخلص | 9.5 و9.6 |

## 2. كود ميت: اتنفّذ (8 ديسمبر 2026)

- اتمسح `ai-job-match-preview-data.ts` و`candidate-assessment-preview-data.ts`.
- `assessment-data.ts` فضل فيه `CATEGORY_PREVIEW_SIZE` و`ASSESSMENT_PAGE_SIZE` بس، واتشال `categorySeeds` و`assessmentSeeds`.
- `npx tsc --noEmit` عدّى من غير أخطاء بعد المسح.

## 3. الـ docs: اتنفّذ (8 ديسمبر 2026)

- اتمسح `candidate-static-data-audit.md` (أغلب أجزاءه اتربطت)، واتشالت الإشارات ليه.
- اتحدّث `API_PENDING.md` وفضل فيه البنود المفتوحة بس.
- اتصلحت الإشارات لـ `assessmentSeeds` و`categorySeeds` في `hiring-management-frontend-pending.md` و`job-post-apply-assessment-api-audit.md`.
- `candidate-api-matching.md` لسه موجود لأن فيه أسئلة مفتوحة للباك، بس حالة بعض الأقسام فيه قديمة.

## 4. ترتيب مقترح للتنفيذ

1. 1.1: ربط بروفايل Talent Database بـ `GET C/users/{id}/profile`.
2. 1.2: إصلاح `JobMatchBadge`.
3. 2.1: قرار ATS (`coming-soon` أو انتظار الـ endpoint).
4. 2.3: تحديد مصير صفحة shared-projects القديمة.
5. متابعة الباك على البنود 🔴 في 1 (مستني الباك).
