# النقاط اللي لسه متربطتش بالـ API

آخر تحديث: 8 ديسمبر 2026. الأجزاء دي لسه شغالة على بيانات وهمية (mock) أو بيانات محلية في الـ frontend. القائمة الكاملة بالتفاصيل في [api-gaps-audit.md](api-gaps-audit.md).

اتربط وتشال من القائمة: AI Talent Match، وAI JD Builder (الشات)، ورفع PDF الحقيقي في CV Builder، وقسم Commitment في صفحة About، وبروفايل المرشح من Talent Database (كان فرع ميت واتمسح، والبروفايل كله على `GET C/users/{id}/profile`).

اتصلح: `JobMatchBadge` بقى مش بيعرض نسبة لما `match_score` مرجعش، بدل `90%` الثابتة.

## 1. إجابات المرشح على أسئلة الـ Screening في الـ Pipeline
- الملف: `src/features/jobs/components/pipeline/PipelineCandidatesTab.tsx`
- الوضع: بيعرض نفس الإجابات الوهمية (`CANDIDATE_ANSWERS_PREVIEW`) لكل المرشحين.
- المطلوب: إجابات المرشح الحقيقية على أسئلة الوظيفة (مستني الباك، بند 2.1 في `hiring-management-backend-pending.md`).

## 2. CV Match with ATS
- الملفات: `src/features/candidate-cv-match-ats/hooks/useAtsMatch.ts` و `src/features/candidate-cv-match-ats/components/AtsMatchPage.tsx`
- الوضع: التحليل وهمي (timer مدته 2.5 ثانية وبعدين نتيجة ثابتة `ATS_PREVIEW_RESULT`). الـ mode حاليًا `live` في `constants/index.ts`.
- المطلوب: endpoint لتحليل الـ CV ومقارنته بالـ ATS. ولحد ما يجهز ممكن نخلي `CV_MATCH_ATS_MODE = 'coming-soon'`.

## 3. CV Builder: اقتراحات الـ Summary وبروفايل الخريج
- الأولوية: منخفضة.
- الملفات: `src/features/candidate-cv-builder/components/steps/ProfessionalSummaryStep.tsx` و `src/features/candidate-cv-builder/components/steps/experience/WorkExperienceStep.tsx`
- الوضع: نصوص ثابتة (`SUGGESTED_SUMMARIES` و `FRESH_GRADUATE_PROFILE`) بدل اقتراحات من الـ AI.
- المطلوب: قرار: تفضل ثابتة ولا تيجي من endpoint.
