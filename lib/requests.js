/**
 * The deploy test, measured in the Yoddit repo (docs/analysis/phase4-capacity.md, Analysis B).
 * The same load test ran before and after the fix. Only the counts are real data: the positions of the dots are not.
 */
export const RUNS = {
  before: { total: 3146, failed: 12 },
  after: { total: 3111, failed: 0 },
};
