import {
  calculateProfileCompleteness,
  calculateReadinessScore,
  getReadinessLabel,
} from '../utils/readiness';

describe('readiness score utilities', () => {
  test('calculates 0 when all readiness inputs are empty or zero', () => {
    const score = calculateReadinessScore({
      completenessPercentage: 0,
      skillsCount: 0,
      hasGithub: false,
      hasLeetcode: false,
      hasLinkedin: false,
      applicationsCount: 0,
      hasGitHubBonus: false,
    });

    expect(score).toBe(0);
  });

  test('calculates weighted score for partial profile, skills, links, and apps', () => {
    // 50% completeness = 15, 2 skills = 12, 1 link = 10, 0 apps = 0 => 37
    expect(
      calculateReadinessScore({
        completenessPercentage: 50,
        skillsCount: 2,
        hasGithub: true,
        hasLeetcode: false,
        hasLinkedin: false,
        applicationsCount: 0,
        hasGitHubBonus: false,
      })
    ).toBe(37);

    // 100% completeness = 30, 5 skills = 30, 3 links = 30, 2 apps = 10 => 100
    expect(
      calculateReadinessScore({
        completenessPercentage: 100,
        skillsCount: 5,
        hasGithub: true,
        hasLeetcode: true,
        hasLinkedin: true,
        applicationsCount: 2,
        hasGitHubBonus: false,
      })
    ).toBe(100);
  });

  test('adds +5 bonus when GitHub data is loaded and caps total at 100', () => {
    const baseScore = calculateReadinessScore({
      completenessPercentage: 50,
      skillsCount: 3,
      hasGithub: true,
      applicationsCount: 1,
      hasGitHubBonus: false,
    });

    const boostedScore = calculateReadinessScore({
      completenessPercentage: 50,
      skillsCount: 3,
      hasGithub: true,
      applicationsCount: 1,
      hasGitHubBonus: true,
    });

    expect(boostedScore).toBe(baseScore + 5);

    const cappedScore = calculateReadinessScore({
      completenessPercentage: 100,
      skillsCount: 8,
      hasGithub: true,
      hasLeetcode: true,
      hasLinkedin: true,
      applicationsCount: 3,
      hasGitHubBonus: true,
    });

    expect(cappedScore).toBe(100);
  });

  test('computes profile completeness and readiness label accurately', () => {
    expect(calculateProfileCompleteness(null)).toBe(35);
    expect(
      calculateProfileCompleteness({
        fullName: 'Aarav',
        phone: '9999999999',
        college: 'Chitkara',
        branch: 'CSE',
      })
    ).toBe(50);

    expect(getReadinessLabel(75, 100)).toEqual({
      text: 'On Track',
      color: 'success',
    });
    expect(getReadinessLabel(40, 40)).toEqual({
      text: 'Needs Profile Setup',
      color: 'error',
    });
  });
});
