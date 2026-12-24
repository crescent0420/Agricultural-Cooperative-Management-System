import { useQuery } from '@tanstack/react-query'
import { listRoleRequests } from '../api/roleRequests'

/**
 * How many role requests wait for an administrator (0 while loading). Only for holders of USER_MANAGE. Read again
 * when the user comes back to the window, and not on a timer: that would keep the free hosting awake all day.
 */
export function useWaitingRoleRequests() {
  const waiting = useQuery({
    queryKey: ['role-requests', 'waiting'],
    queryFn: () => listRoleRequests({ status: 'PENDING', page: 0, size: 1 }),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })
  return waiting.data?.totalElements ?? 0
}
