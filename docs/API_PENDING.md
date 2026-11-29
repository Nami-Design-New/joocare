# النقاط اللي لسه متربطتش بالـ API

الأجزاء دي لسه شغالة على بيانات وهمية (mock) أو بيانات محلية في الـ frontend.

## 1. AI Talent Match (تاب جوه pipeline الوظيفة)
- الملف: `src/features/jobs/hooks/useAiTalentMatchPreview.ts`
- الوضع: بيفلتر بيانات وهمية (`talentPreviewCandidates`) في الـ frontend.
- المطلوب: endpoint يرجّع المرشحين المناسبين للوظيفة مع البحث والفلاتر (order, country, license) والـ pagination.

## 2. بروفايل المرشح لما يتفتح من Talent Database أو AI Talent Match
- الملفات: `src/app/[locale]/company/candidate-profile/page.tsx` و `src/features/company-talent-database/utils/candidate-profile.ts`
- الوضع: لما `source=talent-database` البروفايل بيتبني من بيانات وهمية (`candidateProfilePreview`). البحث في الـ Talent Database نفسه مربوط.
- المطلوب: نستخدم بروفايل المرشح الحقيقي (زي باقي المصادر) أو endpoint خاص بالـ Talent Database.

## 3. إجابات المرشح على أسئلة الـ Screening في الـ Pipeline
- الملف: `src/features/jobs/components/pipeline/PipelineCandidatesTab.tsx`
- الوضع: بيعرض نفس الإجابات الوهمية (`CANDIDATE_ANSWERS_PREVIEW`) لكل المرشحين.
- المطلوب: إجابات المرشح الحقيقية على أسئلة الوظيفة.

## 4. AI JD Builder (شات الـ AI في Post Job)
- الملفات: `src/features/jobs/hooks/useAiJdBuilder.ts` و `AI_JD_BUILDER_PREVIEW_MESSAGES` في `src/features/jobs/constants/index.ts`
- الوضع: محادثة وهمية والرسايل محلية بس.
- المطلوب: endpoint للشات مع الـ AI (رسالة ومرفقات، وبيرجّع اقتراحات للـ job description).

## 5. CV Match with ATS
- الملفات: `src/features/candidate-cv-match-ats/hooks/useAtsMatch.ts` و `src/features/candidate-cv-match-ats/components/AtsMatchPage.tsx`
- الوضع: التحليل وهمي (timer مدته 2.5 ثانية وبعدين نتيجة ثابتة `ATS_PREVIEW_RESULT`). الـ mode حاليًا `live` في `constants/index.ts`.
- المطلوب: endpoint لتحليل الـ CV ومقارنته بالـ ATS. ولحد ما يجهز ممكن نخلي `CV_MATCH_ATS_MODE = 'coming-soon'`.

## 6. CV Builder: رفع ملف الـ PDF النهائي
- الملف: `src/features/candidate-cv-builder/hooks/useUploadCvBuilderCv.ts`
- الوضع: عند الـ "Apply" بيرفع ملف CV نموذجي ثابت (`CV_BUILDER_SAMPLE_CV_URL`) مش الـ CV الحقيقي بتاع المستخدم.
- المطلوب: نولّد الـ PDF الحقيقي (من الـ frontend أو الـ backend) ونرفعه.
- **أولوية عالية:** الملف ده بيوصل لطلبات التقديم الحقيقية.

## 7. CV Builder: اقتراحات الـ Summary وبروفايل الخريج
- الملفات: `src/features/candidate-cv-builder/components/steps/ProfessionalSummaryStep.tsx` و `src/features/candidate-cv-builder/components/steps/experience/WorkExperienceStep.tsx`
- الوضع: نصوص ثابتة (`SUGGESTED_SUMMARIES` و `FRESH_GRADUATE_PROFILE`) بدل اقتراحات من الـ AI.
- المطلوب: endpoint يرجّع الاقتراحات.

## 8. صفحة About: قسم Commitment
- الملف: `src/features/about/constants/commitment-preview-data.ts`
- الوضع: المحتوى ثابت، وباقي الصفحة مربوط.
- المطلوب: نجيب القسم ده من نفس API صفحة About.
