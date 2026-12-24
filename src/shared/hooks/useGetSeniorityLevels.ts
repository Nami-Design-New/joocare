import { useInfiniteLookup } from './useInfiniteLookup';

type SeniorityLevelsOptions = {
  /** Load every level when no role category is given, instead of none. */
  allWhenNoCategory?: boolean;
};

export default function useGetSeniorityLevels(
  search = '',
  roleCategoryIds: number[] = [],
  { allWhenNoCategory = false }: SeniorityLevelsOptions = {},
) {
  const normalizedRoleCategoryIds = roleCategoryIds.filter((id) => id > 0);

  const query = useInfiniteLookup({
    endpoint: 'seniority-levels',
    queryKey: 'seniority-levels',
    search,
    limitPerPage: 100,
    extraParams: {
      'role_category_ids[]': normalizedRoleCategoryIds,
    },
    enabled: allWhenNoCategory || normalizedRoleCategoryIds.length > 0,
  });

  return {
    ...query,
    seniorityLevels: query.data?.pages.flatMap((page) => page.data) ?? [],
  };
}
