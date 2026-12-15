import React, { useState, useEffect } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import {
  FolderGit2,
  Users,
  Star,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Code2,
  Sparkles,
  Clock,
} from 'lucide-react';

// Base URL comes from Vite env variable with safe fallback
const GITHUB_API_BASE = (
  import.meta.env.VITE_GITHUB_API || 'https://api.github.com'
).replace(/\/+$/, '');

// Prefix for sessionStorage cache keys per username
const CACHE_PREFIX = 'career_os_github_';

/**
 * Extracts a valid GitHub username from a saved profile URL.
 * Returns an empty string if the URL is blank, invalid, or has no username path.
 */
export function extractGitHubUsername(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  try {
    // Add https:// if user saved URL without protocol
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(normalized);

    if (!parsed.hostname.toLowerCase().includes('github.com')) {
      return '';
    }

    // Take the first path segment as the GitHub username
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate = segments[0] || '';

    // Validate against GitHub's username rules (1-39 chars, alphanumeric or single hyphens)
    const isValid = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/i.test(candidate);
    return isValid ? candidate : '';
  } catch {
    return '';
  }
}

/**
 * Reads cached GitHub insights for a username from sessionStorage.
 */
export function getCachedGitHubInsights(username) {
  if (!username) return null;
  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${username.toLowerCase()}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveCachedGitHubInsights(username, data) {
  if (!username) return;
  try {
    sessionStorage.setItem(`${CACHE_PREFIX}${username.toLowerCase()}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function clearCachedGitHubInsights(username) {
  if (!username) return;
  try {
    sessionStorage.removeItem(`${CACHE_PREFIX}${username.toLowerCase()}`);
  } catch {
    // Ignore storage errors cleanly
  }
}

/**
 * Summarizes raw GitHub user and repos API payloads into UI-ready metrics.
 */
function buildGitHubSummary(userData, reposData, fallbackUsername) {
  const safeRepos = Array.isArray(reposData) ? reposData : [];

  // Sum stargazers_count across all fetched repos
  const totalStars = safeRepos.reduce(
    (sum, repo) => sum + (Number(repo.stargazers_count) || 0),
    0
  );

  // Count how many repos use each programming language
  const langCounts = {};
  let taggedRepoCount = 0;
  safeRepos.forEach((repo) => {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
      taggedRepoCount += 1;
    }
  });

  // Pick top 5 languages sorted by repo count descending
  const topLanguages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      percentage: taggedRepoCount > 0 ? Math.round((count / taggedRepoCount) * 100) : 0,
    }));

  // Pick the 3 most recently updated repositories
  const recentRepos = [...safeRepos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 3)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      htmlUrl: repo.html_url,
      description: repo.description || '',
      language: repo.language || '',
      stars: repo.stargazers_count || 0,
      updatedAt: repo.updated_at,
    }));

  return {
    username: userData.login || fallbackUsername,
    profileUrl: userData.html_url || `https://github.com/${fallbackUsername}`,
    publicRepos: userData.public_repos ?? safeRepos.length,
    followers: userData.followers ?? 0,
    totalStars,
    topLanguages,
    recentRepos,
    hasRepos: safeRepos.length > 0,
  };
}

function formatUpdatedDate(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * GitHub Insights Card
 * Fetches public GitHub stats and repositories for the saved githubUrl,
 * caches results per username in sessionStorage, and handles all UI states.
 */
export default function GitHubInsightsCard({ savedGithubUrl, hasUnsavedChange = false }) {
  const { addToast } = useNotifications();
  const username = extractGitHubUsername(savedGithubUrl);

  const [insights, setInsights] = useState(() => getCachedGitHubInsights(username));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    // Reset card state if no valid username is saved
    if (!username) {
      setInsights(null);
      setLoading(false);
      setError('');
      return;
    }

    // Use sessionStorage cache if already fetched in this browser session
    const cached = getCachedGitHubInsights(username);
    if (cached) {
      setInsights(cached);
      setLoading(false);
      setError('');
      return;
    }

    // AbortController cancels pending fetch calls on unmount or username change
    const controller = new AbortController();

    async function loadGitHubData() {
      setLoading(true);
      setError('');

      try {
        const encodedUser = encodeURIComponent(username);

        // 1. Fetch GitHub user profile
        const userRes = await fetch(`${GITHUB_API_BASE}/users/${encodedUser}`, {
          signal: controller.signal,
        });

        if (userRes.status === 404) {
          throw new Error('User not found. Please check your saved GitHub URL.');
        }
        if (userRes.status === 403 || userRes.status === 429) {
          throw new Error('Rate limit reached, try later.');
        }
        if (!userRes.ok) {
          throw new Error(`Could not load GitHub profile (HTTP ${userRes.status}).`);
        }

        // 2. Fetch up to 100 recently updated public repositories
        const reposRes = await fetch(
          `${GITHUB_API_BASE}/users/${encodedUser}/repos?per_page=100&sort=updated`,
          { signal: controller.signal }
        );

        if (reposRes.status === 404) {
          throw new Error('User not found. Please check your saved GitHub URL.');
        }
        if (reposRes.status === 403 || reposRes.status === 429) {
          throw new Error('Rate limit reached, try later.');
        }
        if (!reposRes.ok) {
          throw new Error(`Could not load GitHub repositories (HTTP ${reposRes.status}).`);
        }

        const userData = await userRes.json();
        const reposData = await reposRes.json();

        const summary = buildGitHubSummary(userData, reposData, username);
        saveCachedGitHubInsights(username, summary);

        if (!controller.signal.aborted) {
          setInsights(summary);
          // Notify user once fresh GitHub data finishes loading
          addToast(`GitHub insights loaded for @${summary.username}.`, 'info');
        }
      } catch (err) {
        // Skip state updates when request was intentionally aborted
        if (err.name === 'AbortError') return;

        // fetch() throws TypeError on network failures (offline, DNS, etc.)
        const message =
          err instanceof TypeError
            ? 'Network error. Please check your connection and try again.'
            : err.message || 'Failed to fetch GitHub insights.';

        if (!controller.signal.aborted) {
          setInsights(null);
          setError(message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadGitHubData();

    return () => {
      controller.abort();
    };
  }, [username, retryTick, addToast]);

  // Clear any stale cache for this user and re-run useEffect fetch
  const handleRetry = () => {
    clearCachedGitHubInsights(username);
    setRetryTick((prev) => prev + 1);
  };

  return (
    <div className="profile-card github-insights-card">
      <div className="card-section-header flex-between github-card-header">
        <div className="flex-align">
          <FolderGit2 size={22} className="section-header-icon" />
          <div>
            <h2 className="card-section-title">GitHub Insights</h2>
            <p className="card-section-desc">
              Live repository stats, top languages, and recent activity from your saved GitHub profile
            </p>
          </div>
        </div>

        {insights && !loading && !error && (
          <span className="github-bonus-badge" title="Added to your Dashboard Readiness Score">
            <Sparkles size={14} />
            <span>+5 Readiness Bonus</span>
          </span>
        )}
      </div>

      {/* Gentle reminder if user typed a new GitHub URL but hasn't clicked Save yet */}
      {hasUnsavedChange && (
        <div className="github-unsaved-note">
          You edited your GitHub URL. Click <strong>Save Profile</strong> to load insights for the new username.
        </div>
      )}

      {/* State 1: No saved valid username */}
      {!username && (
        <div className="github-empty-state">
          <Code2 size={28} className="github-empty-icon" />
          <p className="github-empty-title">No GitHub username connected</p>
          <p className="github-empty-desc">
            Enter a valid GitHub profile URL (like <code>https://github.com/octocat</code>) above and save your profile to see your live GitHub Insights.
          </p>
        </div>
      )}

      {/* State 2: Loading Skeleton */}
      {username && loading && (
        <div className="github-skeleton" aria-busy="true" aria-label="Loading GitHub insights">
          <div className="github-stats-grid">
            <div className="skeleton-box skeleton-stat" />
            <div className="skeleton-box skeleton-stat" />
            <div className="skeleton-box skeleton-stat" />
          </div>
          <div className="skeleton-section">
            <div className="skeleton-box skeleton-line-sm" />
            <div className="skeleton-box skeleton-bar" />
            <div className="skeleton-box skeleton-bar" />
            <div className="skeleton-box skeleton-bar" />
          </div>
          <div className="skeleton-section">
            <div className="skeleton-box skeleton-line-sm" />
            <div className="skeleton-box skeleton-repo" />
            <div className="skeleton-box skeleton-repo" />
          </div>
        </div>
      )}

      {/* State 3: Error with Retry button */}
      {username && !loading && error && (
        <div className="github-error-box" role="alert">
          <div className="github-error-content">
            <AlertCircle size={22} className="github-error-icon" />
            <div>
              <p className="github-error-title">Unable to load GitHub Insights for @{username}</p>
              <p className="github-error-msg">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="btn-github-retry"
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* State 4: Success */}
      {username && !loading && !error && insights && (
        <div className="github-insights-body">
          {/* Profile bar */}
          <div className="github-profile-bar">
            <a
              href={insights.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="github-username-link"
            >
              <span>@{insights.username}</span>
              <ExternalLink size={14} />
            </a>
          </div>

          {/* 3 Summary Stat Boxes */}
          <div className="github-stats-grid">
            <div className="github-stat-box">
              <div className="github-stat-icon">
                <FolderGit2 size={18} />
              </div>
              <div>
                <div className="github-stat-value">{insights.publicRepos}</div>
                <div className="github-stat-label">Public Repos</div>
              </div>
            </div>

            <div className="github-stat-box">
              <div className="github-stat-icon">
                <Users size={18} />
              </div>
              <div>
                <div className="github-stat-value">{insights.followers}</div>
                <div className="github-stat-label">Followers</div>
              </div>
            </div>

            <div className="github-stat-box">
              <div className="github-stat-icon">
                <Star size={18} />
              </div>
              <div>
                <div className="github-stat-value">{insights.totalStars}</div>
                <div className="github-stat-label">Total Stars</div>
              </div>
            </div>
          </div>

          {/* Empty state when user has 0 public repos */}
          {!insights.hasRepos ? (
            <div className="github-empty-state">
              <FolderGit2 size={26} className="github-empty-icon" />
              <p className="github-empty-title">No repositories yet</p>
              <p className="github-empty-desc">
                @{insights.username} does not have any public repositories to analyze yet.
              </p>
            </div>
          ) : (
            <div className="github-details-grid">
              {/* Top 5 Languages Bar List */}
              <div className="github-subsection">
                <h3 className="github-subsection-title">Top Languages</h3>
                {insights.topLanguages.length === 0 ? (
                  <p className="github-muted-note">
                    No primary languages detected across public repositories.
                  </p>
                ) : (
                  <div className="github-lang-list">
                    {insights.topLanguages.map((lang) => (
                      <div key={lang.name} className="github-lang-row">
                        <div className="github-lang-meta">
                          <span className="github-lang-name">{lang.name}</span>
                          <span className="github-lang-count">
                            {lang.count} {lang.count === 1 ? 'repo' : 'repos'} ({lang.percentage}%)
                          </span>
                        </div>
                        <div className="github-lang-track">
                          <div
                            className="github-lang-fill"
                            style={{ width: `${lang.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3 Most Recently Updated Repos */}
              <div className="github-subsection">
                <h3 className="github-subsection-title">Recently Updated Repositories</h3>
                <div className="github-repo-list">
                  {insights.recentRepos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="github-repo-item"
                    >
                      <div className="github-repo-top">
                        <span className="github-repo-name">{repo.name}</span>
                        <ExternalLink size={14} className="github-repo-ext" />
                      </div>
                      {repo.description && (
                        <p className="github-repo-desc">{repo.description}</p>
                      )}
                      <div className="github-repo-meta">
                        {repo.language && (
                          <span className="github-repo-lang">{repo.language}</span>
                        )}
                        <span className="github-repo-stat">
                          <Star size={12} />
                          {repo.stars}
                        </span>
                        <span className="github-repo-stat">
                          <Clock size={12} />
                          {formatUpdatedDate(repo.updatedAt)}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
