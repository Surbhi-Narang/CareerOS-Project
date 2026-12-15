/**
 * Pure utility functions for calculating student profile completeness
 * and weighted Placement Readiness Score (0 - 100).
 */

export function calculateProfileCompleteness(profileData) {
  if (!profileData) return 35; // Default initial score before saving profile

  let filledFields = 0;
  const totalFields = 8; // fullName, phone, avatarUrl, college, branch, currentYear, location, careerGoal

  if (profileData.fullName) filledFields++;
  if (profileData.phone) filledFields++;
  if (profileData.avatarUrl) filledFields++;
  if (profileData.college) filledFields++;
  if (profileData.branch) filledFields++;
  if (profileData.currentYear) filledFields++;
  if (profileData.location) filledFields++;
  if (profileData.careerGoal) filledFields++;

  return Math.round((filledFields / totalFields) * 100);
}

/**
 * Calculates weighted Placement Readiness Score (0 - 100).
 * - Profile Completeness: up to 30 pts
 * - Skills Added: 6 pts per skill up to 30 pts
 * - External Links: 10 pts per link (GitHub, LeetCode, LinkedIn) up to 30 pts
 * - Applications Tracked: 10 pts if apps > 0
 * - GitHub Insights Bonus: +5 pts when GitHub data is loaded
 */
export function calculateReadinessScore({
  completenessPercentage = 0,
  skillsCount = 0,
  hasGithub = false,
  hasLeetcode = false,
  hasLinkedin = false,
  applicationsCount = 0,
  hasGitHubBonus = false,
} = {}) {
  let score = 0;

  // 1. Profile Completeness (max 30)
  const clampedCompleteness = Math.max(0, Math.min(100, completenessPercentage));
  score += Math.round((clampedCompleteness / 100) * 30);

  // 2. Skills (max 30)
  const skillsPts = Math.min(Math.max(0, skillsCount) * 6, 30);
  score += skillsPts;

  // 3. External Links (max 30)
  let linksPts = 0;
  if (hasGithub) linksPts += 10;
  if (hasLeetcode) linksPts += 10;
  if (hasLinkedin) linksPts += 10;
  score += linksPts;

  // 4. Applications Tracked (max 10)
  if (applicationsCount > 0) score += 10;

  // 5. Small bonus when GitHub data is loaded
  if (hasGitHubBonus) score += 5;

  return Math.min(score, 100);
}

/**
 * Returns badge text and color token name for a readiness score.
 */
export function getReadinessLabel(score, completeness) {
  if (completeness >= 100) {
    if (score >= 70) {
      return { text: 'On Track', color: 'success' };
    }
    return { text: 'Add More Skills', color: 'warning' };
  }

  if (score >= 70) {
    return { text: 'Great Progress', color: 'success' };
  }
  if (score >= 50) {
    return { text: 'Moderate Readiness', color: 'warning' };
  }
  return { text: 'Needs Profile Setup', color: 'error' };
}
