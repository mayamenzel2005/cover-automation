/** Test priority, as in the Priority column of TEST_PLAN.md. */
export type Priority = 'High' | 'Medium' | 'Low';

/** How each priority appears as "Severity" in the Allure report. */
const ALLURE_SEVERITY: Readonly<Record<Priority, string>> = {
  High: 'critical',
  Medium: 'normal',
  Low: 'minor',
};

/**
 * Marks a test with its priority. Returns a Playwright annotation that
 * allure-playwright turns into the test's severity, so the tests do not import Allure.
 *
 * @example test('TC-LOGIN-01: ...', { tag: '@smoke', annotation: priority('High') }, async () => {});
 */
export const priority = (level: Priority): { type: string; description: string } => ({
  type: 'allure.label.severity',
  description: ALLURE_SEVERITY[level],
});
