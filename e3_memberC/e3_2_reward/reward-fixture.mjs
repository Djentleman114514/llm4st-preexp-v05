import { test as base, expect } from '../../shared/fixture.mjs';
import { applyAnnouncementBodyObservation } from '../bug_patches/ainong-announcement-body.mjs';
import { applyAnnouncementCategoryReward } from '../bug_patches/ainong-announcement-category.mjs';
import { applyAnnouncementWithdrawObservation } from '../bug_patches/ainong-announcement-withdraw.mjs';
import { benchmarkCommentVariant } from '../bug_patches/bookstack-comment.mjs';

const ainong = {
  'AN-E06': applyAnnouncementCategoryReward,
  'AN-E08': applyAnnouncementWithdrawObservation,
  'AN-E12': applyAnnouncementBodyObservation,
};

export const test = base.extend({
  openSession: async ({ app, openSession }, use) => {
    const task = process.env.LLM4ST_E3_REWARD_TASK;
    await use(async (role, route) => {
      if (task === 'BS-E01' && app === 'bookstack') {
        return openSession(role, route, benchmarkCommentVariant(process.env.LLM4ST_BOOKSTACK_ENV_DIR));
      }
      if (app !== 'ainong' || !Object.hasOwn(ainong, task)) throw new Error('Unknown local reward fixture');
      const page = await openSession(role, route);
      await ainong[task](page);
      return page;
    });
  },
});
export { expect };
