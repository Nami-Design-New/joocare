'use client';

import { useState } from 'react';
import useGetSkills from '@/shared/hooks/useGetSkills';
import type { Option } from '@/shared/components/SelectInputField';
import { RECOMMENDED_SKILLS_STEP } from '../constants';

// One option per skill id: the API pages can repeat a skill.
function uniqueOptions(options: Option[]) {
  return [...new Map(options.map((option) => [option.value, option])).values()];
}

// Recommendations are skills filtered by the title chosen in step one.
export function useRecommendedSkills(jobTitleId: string, selected: string[]) {
  const { skills, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useGetSkills('', jobTitleId, Boolean(jobTitleId));
  // Expanded count per title, so a new title starts collapsed again.
  const [expanded, setExpanded] = useState({
    jobTitleId,
    count: RECOMMENDED_SKILLS_STEP,
  });
  const visibleCount =
    expanded.jobTitleId === jobTitleId
      ? expanded.count
      : RECOMMENDED_SKILLS_STEP;

  const options = uniqueOptions(
    skills.map((skill) => ({
      label: skill.title,
      value: String(skill.id),
    })),
  );
  // Picked skills move to Selected Skills.
  const available = options.filter(
    (option) => !selected.includes(option.value),
  );
  const hasHidden = available.length > visibleCount;

  return {
    options,
    visible: available.slice(0, visibleCount),
    canShowMore: hasHidden || Boolean(hasNextPage),
    canShowLess: visibleCount > RECOMMENDED_SKILLS_STEP,
    isLoadingMore: isFetchingNextPage,
    showMore: () => {
      setExpanded({
        jobTitleId,
        count: visibleCount + RECOMMENDED_SKILLS_STEP,
      });
      if (!hasHidden && hasNextPage) void fetchNextPage();
    },
    showLess: () => setExpanded({ jobTitleId, count: RECOMMENDED_SKILLS_STEP }),
  };
}
