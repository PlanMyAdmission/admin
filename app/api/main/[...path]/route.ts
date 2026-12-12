import { createProxy } from '@/shared/api/proxy';

const handler = createProxy('main');

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
