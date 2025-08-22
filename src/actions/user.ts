import type { IUserItem } from 'src/types/user';

import axiosInstance, { endpoints } from 'src/lib/axios';


// Modified SWR options to enable automatic updates
// const swrOptions: SWRConfiguration = {
//   revalidateIfStale: false,
//   revalidateOnFocus: false,
//   revalidateOnReconnect: false,
// };





export async function createNewUser(userData: IUserItem) {
  const response = await axiosInstance.post(endpoints.user.add, userData);

  // Invalidate all paginated queries using a key matcher
  //   mutate(
  //     (key) => typeof key === 'string' && key.startsWith(endpoints.dashboard.apiKeyList),
  //     undefined,
  //     { revalidate: true }
  //   );
  return response.data;
}
