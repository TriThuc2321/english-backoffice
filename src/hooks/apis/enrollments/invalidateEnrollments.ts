import type { QueryClient } from '@tanstack/react-query';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';

// Enrollment changes move class counts, so the class queries go stale too.
const invalidateEnrollments = (queryClient: QueryClient) =>
  [
    REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS,
    REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT,
    REACT_QUERY_KEYS.CLASS.LIST,
    REACT_QUERY_KEYS.CLASS.BY_ID,
  ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

export default invalidateEnrollments;
