import { useQuery } from '@tanstack/react-query'
import { getDistrict } from '../../api/reference'
import { ROLE_LABELS } from '../../types/auth'

/** "Field Officer · Huye", or only the role for users without a district. */
export function useRoleLine(user) {
  const districtId = user?.districtId ?? null
  const district = useQuery({
    queryKey: ['district', districtId],
    queryFn: () => getDistrict(districtId),
    enabled: districtId !== null,
    staleTime: Infinity,
  })
  return [ROLE_LABELS[user?.role], district.data?.name].filter(Boolean).join(' · ')
}
