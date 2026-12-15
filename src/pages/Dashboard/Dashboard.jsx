import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { selectApplications } from '../../store/applicationsSlice';
import { extractGitHubUsername, getCachedGitHubInsights } from '../Profile/GitHubInsightsCard';
import {
  calculateProfileCompleteness,
  calculateReadinessScore,
  getReadinessLabel,
} from '../../utils/readiness';
import { TrendingUp, Kanban, Target, Award, ArrowRight, UserCheck, Sparkles, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import './Dashboard.css';

/**
 * Dashboard Page Component (Teammate 2)
 * Profile greeting, weighted Readiness Score calculation (0-100), summary cards,
 * empty profile prompt banner, and quick action navigation cards to /jobs, /tracker, /interview-prep.
 */
export default function Dashboard() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const applications = useSelector(selectApplications);
  const applicationsCount = applications.length;

  useEffect(() => {
    // Read profile from localStorage
    const savedProfile = localStorage.getItem('career_os_profile');
    if (savedProfile) {
      try {
        setProfileData(JSON.parse(savedProfile));
      } catch (err) {
        console.error('Failed to parse career_os_profile', err);
      }
    }
  }, []);

  // Compute profile name fallback
  const studentName = profileData?.fullName || user?.name || 'Student';

  const completenessPercentage = calculateProfileCompleteness(profileData);
  const skillsCount = profileData?.skills?.length || (user?.skills?.length || 3);

  // Check if live GitHub insights have been loaded for the saved GitHub username
  const githubUsername = extractGitHubUsername(profileData?.githubUrl || user?.githubUrl || '');
  const hasGitHubBonus = Boolean(githubUsername && getCachedGitHubInsights(githubUsername));

  // Calculate Weighted Readiness Score (0 - 100) using shared pure utility
  const readinessScore = calculateReadinessScore({
    completenessPercentage,
    skillsCount,
    hasGithub: Boolean(profileData?.githubUrl || user?.githubUrl),
    hasLeetcode: Boolean(profileData?.leetcodeUrl || user?.leetcodeUrl),
    hasLinkedin: Boolean(profileData?.linkedinUrl || user?.linkedinUrl),
    applicationsCount,
    hasGitHubBonus,
  });

  const readinessTag = getReadinessLabel(readinessScore, completenessPercentage);

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">
        {/* Header Greeting */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              Welcome back, <span className="text-primary-gradient">{studentName}!</span>
            </h1>
            <p className="dashboard-subtitle">
              Here is your placement readiness overview and active progress.
            </p>
          </div>

          <Link to="/profile" className="btn btn-outline btn-edit-profile">
            <UserCheck size={18} />
            <span>Manage Profile</span>
          </Link>
        </div>

        {/* Empty State Banner (If profile is missing or < 50% complete) */}
        {completenessPercentage < 50 && (
          <div className="dashboard-prompt-card">
            <div className="prompt-content">
              <AlertCircle size={24} className="prompt-icon" />
              <div>
                <h3 className="prompt-title">Complete your student profile</h3>
                <p className="prompt-desc">
                  Add your college details, target role, coding handles, and skills to unlock accurate readiness score and custom job suggestions.
                </p>
              </div>
            </div>
            <Link to="/profile" className="btn btn-primary prompt-btn">
              Complete Profile
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Hero Score & Summary Cards Row */}
        <div className="dashboard-top-grid">
          {/* Readiness Score Card (Matching Landing Style Widget) */}
          <div className="dashboard-card score-card">
            <div className="score-card-header">
              <div>
                <span className="score-card-subtitle">CAREER READINESS METRIC</span>
                <h2 className="score-card-title">Placement Readiness Score</h2>
              </div>
              <span className={`score-tag tag-${readinessTag.color}`}>
                <TrendingUp size={14} />
                {readinessTag.text}
              </span>
            </div>

            <div className="score-card-body">
              <div className="score-display">
                <span className="score-number">{readinessScore}</span>
                <span className="score-max">/100</span>
              </div>

              {/* Progress Bar */}
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>

              <div className="score-breakdown">
                <span>Profile: {completenessPercentage}%</span>
                <span>•</span>
                <span>Skills: {skillsCount} added</span>
                <span>•</span>
                <span>Apps: {applicationsCount} tracked</span>
                {hasGitHubBonus && (
                  <>
                    <span>•</span>
                    <span>GitHub: +5 bonus</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 3 Key Metrics Summary Stack */}
          <div className="summary-metrics-grid">
            <div className="metric-card">
              <div className="metric-icon-box box-indigo">
                <Kanban size={20} />
              </div>
              <div>
                <h3 className="metric-value">{applicationsCount} Active</h3>
                <p className="metric-label">Applications Tracked</p>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-box box-amber">
                <Award size={20} />
              </div>
              <div>
                <h3 className="metric-value">{skillsCount} Verified</h3>
                <p className="metric-label">Technical Skills</p>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-box box-emerald">
                <Target size={20} />
              </div>
              <div>
                <h3 className="metric-value">{completenessPercentage}%</h3>
                <p className="metric-label">Profile Completeness</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Navigation Cards Grid */}
        <div className="quick-nav-section">
          <h2 className="section-title-sm">Quick Workspace Tools</h2>

          <div className="quick-nav-grid">
            {/* Card 1: Job Suggestions */}
            <div className="nav-tool-card">
              <div className="tool-card-icon-box icon-purple">
                <Sparkles size={24} />
              </div>
              <h3 className="tool-card-title">Job Suggestions & Matching</h3>
              <p className="tool-card-desc">
                Explore curated job listings pre-filtered by your branch defaults, target role, and preferred location.
              </p>
              <Link to="/jobs" className="btn btn-outline tool-card-btn">
                <span>Explore Jobs</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Card 2: Application Tracker */}
            <div className="nav-tool-card">
              <div className="tool-card-icon-box icon-indigo">
                <Kanban size={24} />
              </div>
              <h3 className="tool-card-title">Application Pipeline Tracker</h3>
              <p className="tool-card-desc">
                Monitor your 7-stage application timeline from Applied to Online Assessment and Final Offer.
              </p>
              <Link to="/tracker" className="btn btn-outline tool-card-btn">
                <span>Open Tracker</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Card 3: Interview Prep */}
            <div className="nav-tool-card">
              <div className="tool-card-icon-box icon-emerald">
                <BookOpen size={24} />
              </div>
              <h3 className="tool-card-title">Interview Prep Portal</h3>
              <p className="tool-card-desc">
                Master company-wise previous question banks, curated DSA practice sheet, and tech interview guides.
              </p>
              <Link to="/interview-prep" className="btn btn-outline tool-card-btn">
                <span>Start Practice</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
