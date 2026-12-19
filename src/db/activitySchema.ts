/** One row per day the learner finished a lesson: the XP earned that day. Feeds the streak and XP total. */
export const ACTIVITY_SCHEMA = `
  CREATE TABLE IF NOT EXISTS activity_days (
    day TEXT PRIMARY KEY,
    xp INTEGER NOT NULL DEFAULT 0,
    lessons INTEGER NOT NULL DEFAULT 0,
    minutes INTEGER NOT NULL DEFAULT 0
  );
`;
export const ACTIVITY_TABLES: readonly string[] = ['activity_days'];
