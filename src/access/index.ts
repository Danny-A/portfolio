import type { Access } from 'payload';

export const authenticated: Access = ({ req: { user } }) => Boolean(user);

export const anyone: Access = () => true;

// Visitors only ever see published documents
export const authenticatedOrPublished: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } };
