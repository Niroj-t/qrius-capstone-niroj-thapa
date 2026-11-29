import { test as apiTest, expect, json, type RegisteredUser, type SeedRole } from './api';
import type { UserDto } from './types';

export { expect };

export type Actor = SeedRole | Pick<RegisteredUser, 'token'>;

interface UiFixtures {
  signIn: (actor: Actor) => Promise<void>;
}

export const test = apiTest.extend<UiFixtures>({
  signIn: async ({ api, page }, use) => {
    await use(async (actor) => {
      const auth = typeof actor === 'string' ? { role: actor } : { token: actor.token };
      const token = typeof actor === 'string' ? api.seedToken(actor) : actor.token;
      const res = await api.get('/auth/me', auth);
      expect(res.status(), 'profile used for browser sign-in').toBe(200);
      const user = await json<UserDto>(res);
      await page.addInitScript(
        (session: string) => window.localStorage.setItem('dhm_session', session),
        JSON.stringify({ user, token }),
      );
    });
  },
});