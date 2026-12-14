import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Search, MapPin, Briefcase, DollarSign, Filter, ExternalLink, CheckCircle2, RotateCcw, Building, Sparkles, X, Clock, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, Check, AlertTriangle, RefreshCw } from 'lucide-react';
import { addApplication } from '../../store/applicationsSlice';
import { useToast } from '../../context/ToastContext';
import { useJobs } from '../../hooks/useJobs';
import { useDebounce } from '../../hooks/useDebounce';
import './Jobs.css';

// Number of job cards shown per page
const JOBS_PER_PAGE = 6;

/**
 * Custom Dropdown Component
 * Ensures 100% pixel-perfect sizing, height (50px), padding (16px), and font-size (1rem)
 * matching between CLOSED collapsed trigger button and OPEN list items.
 */
function CustomDropdown({ icon: Icon, label, options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  return (
    <div className="filter-group" ref={dropdownRef}>
      <label className="filter-label">
        {Icon && <Icon size={14} className="filter-label-icon" />}
        <span>{label}</span>
      </label>
      <div className={`custom-dropdown ${isOpen ? 'is-open' : ''}`}>
        <button
          type="button"
          className="custom-dropdown-trigger"
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="dropdown-trigger-label">{selectedOption.label}</span>
          <ChevronDown size={18} className={`dropdown-chevron ${isOpen ? 'is-rotated' : ''}`} />
        </button>

        {isOpen && (
          <div className="custom-dropdown-menu" role="listbox">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`custom-dropdown-option ${option.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                role="option"
                aria-selected={option.value === value}
              >
                <span>{option.label}</span>
                {option.value === value && <Check size={16} className="option-check-icon" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Jobs Page Component (Teammate 3)
 * Job & Internship discovery portal with multi-criteria filtering,
 * modal apply flow, and automatic localStorage persistence ('career_os_applications').
 */
export default function Jobs() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const searchInputRef = useRef(null);

  // Shared fetched jobs state from /data/jobs.json (cached across Jobs & JobDetail)
  const { jobs, isLoading, error: loadError, retry: retryLoadJobs } = useJobs();

  const [searchQuery, setSearchQuery] = useState('');
  // Debounce search input by 400ms so typing stays instant while filtering waits
  const debouncedSearchQuery = useDebounce(searchQuery, 400);
  const [selectedMode, setSelectedMode] = useState('All'); // 'All' | 'Remote' | 'Onsite' | 'Hybrid'
  const [selectedType, setSelectedType] = useState('All'); // 'All' | 'Internship' | 'Full-time Placement'
  const [sortBy, setSortBy] = useState('Newest'); // 'Newest' | 'Salary'
  const [currentPage, setCurrentPage] = useState(1);

  // Syllabus Topic: useRef for auto-focusing search input on mount
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Reset pagination to page 1 whenever debounced search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchQuery, selectedMode, selectedType, sortBy]);

  // Syllabus Topic: useCallback to memoize search and filter change handlers
  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleModeChange = useCallback((val) => {
    setSelectedMode(val);
  }, []);

  const handleTypeChange = useCallback((val) => {
    setSelectedType(val);
  }, []);

  const handleSortChange = useCallback((val) => {
    setSortBy(val);
  }, []);

  const modeOptions = useMemo(() => [
    { value: 'All', label: 'All Modes' },
    { value: 'Remote', label: 'Remote' },
    { value: 'Onsite', label: 'Onsite' },
    { value: 'Hybrid', label: 'Hybrid' },
  ], []);

  const typeOptions = useMemo(() => [
    { value: 'All', label: 'All Types' },
    { value: 'Internship', label: 'Internship' },
    { value: 'Full-time Placement', label: 'Full-time Placement' },
  ], []);

  const sortOptions = useMemo(() => [
    { value: 'Newest', label: 'Newest First' },
    { value: 'Salary', label: 'Highest Salary / Stipend' },
  ], []);

  // Apply Modal state
  const [activeApplyJob, setActiveApplyJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Syllabus Topic: useMemo to memoize filtered + sorted jobs list using debounced search
  const filteredJobs = useMemo(() => {
    const query = debouncedSearchQuery.toLowerCase().trim();

    return jobs
      .filter((job) => {
        // 1. Text search filter
        const matchesQuery =
          !query ||
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query) ||
          job.skills.some((s) => s.toLowerCase().includes(query));

        // 2. Mode filter
        const matchesMode = selectedMode === 'All' || job.mode.toLowerCase() === selectedMode.toLowerCase();

        // 3. Type filter
        const matchesType = selectedType === 'All' || job.type.toLowerCase() === selectedType.toLowerCase();

        return matchesQuery && matchesMode && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'Salary') {
          // Approximate numerical sort by salary/stipend text
          const numA = parseInt(a.salary.replace(/[^0-9]/g, ''), 10) || 0;
          const numB = parseInt(b.salary.replace(/[^0-9]/g, ''), 10) || 0;
          return numB - numA;
        }
        // Natural numeric order so job_2 comes before job_10
        return a.id.localeCompare(b.id, undefined, { numeric: true });
      });
  }, [jobs, debouncedSearchQuery, selectedMode, selectedType, sortBy]);

  // Pagination calculations memoized with useMemo
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE)),
    [filteredJobs.length]
  );

  const safePage = useMemo(
    () => Math.min(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const paginatedJobs = useMemo(() => {
    const startIndex = (safePage - 1) * JOBS_PER_PAGE;
    return filteredJobs.slice(startIndex, startIndex + JOBS_PER_PAGE);
  }, [filteredJobs, safePage]);

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, index) => index + 1),
    [totalPages]
  );

  const showingRange = useMemo(() => {
    if (filteredJobs.length === 0) {
      return { start: 0, end: 0, total: 0 };
    }
    const start = (safePage - 1) * JOBS_PER_PAGE + 1;
    const end = Math.min(safePage * JOBS_PER_PAGE, filteredJobs.length);
    return { start, end, total: filteredJobs.length };
  }, [filteredJobs.length, safePage]);

  // Memoized pagination and modal handlers
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrevPage = useCallback(() => {
    handlePageChange(Math.max(1, safePage - 1));
  }, [handlePageChange, safePage]);

  const handleNextPage = useCallback(() => {
    handlePageChange(Math.min(totalPages, safePage + 1));
  }, [handlePageChange, safePage, totalPages]);

  // Handle Apply button click
  const handleApplyClick = useCallback((job) => {
    // 1. Open external job link in new window
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');

    // 2. Open confirmation modal
    setActiveApplyJob(job);
    setShowApplyModal(true);
  }, []);

  // Confirm Mark as Applied
  const handleConfirmApplied = useCallback(() => {
    if (!activeApplyJob) return;

    // Get existing apps from localStorage
    const savedApps = localStorage.getItem('career_os_applications');
    let apps = [];
    if (savedApps) {
      try {
        apps = JSON.parse(savedApps);
      } catch (e) {
        apps = [];
      }
    }

    // Prevent duplicate application tracking for same job
    const exists = apps.some((app) => app.jobId === activeApplyJob.id);
    if (!exists) {
      const newApp = {
        id: `app_${Date.now()}`,
        jobId: activeApplyJob.id,
        jobTitle: activeApplyJob.title,
        company: activeApplyJob.company,
        location: activeApplyJob.location,
        salary: activeApplyJob.salary,
        mode: activeApplyJob.mode,
        type: activeApplyJob.type,
        appliedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Applied',
        currentStageIndex: 0,
        notes: {},
        stages: [
          'Applied',
          'Resume Shortlisted',
          'Online Assessment',
          'Interview Round 1',
          'Interview Round 2',
          'HR Round',
          'Final Result',
        ],
      };

      const updated = [newApp, ...apps];
      localStorage.setItem('career_os_applications', JSON.stringify(updated));
      dispatch(addApplication(newApp));

      showToast(`Marked "${activeApplyJob.title}" at ${activeApplyJob.company} as Applied!`, 'success');
    } else {
      showToast(`Already tracking application for "${activeApplyJob.title}".`, 'error');
    }

    setShowApplyModal(false);
    setActiveApplyJob(null);
  }, [activeApplyJob, dispatch, showToast]);

  const handleJustBrowsing = useCallback(() => {
    setShowApplyModal(false);
    setActiveApplyJob(null);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedMode('All');
    setSelectedType('All');
    setSortBy('Newest');
    setCurrentPage(1);
  }, []);

  return (
    <div className="jobs-page">
      <div className="container jobs-container">
        {/* Page Header */}
        <div className="jobs-header">
          <div>
            <span className="jobs-badge">
              <Sparkles size={14} /> Campus Placement & Internship Hub
            </span>
            <h1 className="jobs-title">Explore Verified Job Opportunities</h1>
            <p className="jobs-subtitle">
              Discover active job roles matched with your profile preferences and target skills.
            </p>
          </div>
        </div>

        {/* Filter Bar Controls */}
        <div className="jobs-filter-card">
          <div className="filter-search-box">
            <Search size={20} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="filter-search-input"
              placeholder="Search by job title, company, or skills (e.g. React, Node, SDE)..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
            {searchQuery && (
              <button onClick={handleClearSearch} className="search-clear-btn" aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-options-row">
            <CustomDropdown
              icon={MapPin}
              label="Workplace Mode"
              options={modeOptions}
              value={selectedMode}
              onChange={handleModeChange}
            />

            <CustomDropdown
              icon={Briefcase}
              label="Opportunity Type"
              options={typeOptions}
              value={selectedType}
              onChange={handleTypeChange}
            />

            <CustomDropdown
              icon={ArrowUpDown}
              label="Sort By"
              options={sortOptions}
              value={sortBy}
              onChange={handleSortChange}
            />

            {(searchQuery || selectedMode !== 'All' || selectedType !== 'All' || sortBy !== 'Newest') && (
              <button onClick={resetFilters} className="btn btn-outline btn-reset-filters">
                <RotateCcw size={14} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Job Listings Grid / Skeleton Loader / Error State */}
        {isLoading ? (
          <div className="jobs-grid" aria-label="Loading jobs">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="job-card job-skeleton-card">
                <div className="job-card-top">
                  <div className="skeleton skeleton-logo" />
                  <div className="job-card-header skeleton-header-group">
                    <div className="skeleton skeleton-company" />
                    <div className="skeleton skeleton-title" />
                  </div>
                </div>

                <div className="job-badges-row">
                  <div className="skeleton skeleton-badge" />
                  <div className="skeleton skeleton-badge" />
                  <div className="skeleton skeleton-badge-sm" />
                </div>

                <div className="skeleton skeleton-text" />
                <div className="skeleton skeleton-text-short" />

                <div className="job-details-row">
                  <div className="skeleton skeleton-meta" />
                  <div className="skeleton skeleton-meta" />
                </div>

                <div className="job-skills-tags">
                  <div className="skeleton skeleton-tag" />
                  <div className="skeleton skeleton-tag" />
                  <div className="skeleton skeleton-tag" />
                </div>

                <div className="job-card-footer">
                  <div className="skeleton skeleton-btn" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="jobs-error-card text-center" role="alert">
            <AlertTriangle size={44} className="error-icon" />
            <h3 className="error-title">Failed to load jobs</h3>
            <p className="error-desc">{loadError}</p>
            <button type="button" onClick={retryLoadJobs} className="btn btn-primary btn-retry mt-3">
              <RefreshCw size={16} />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="jobs-empty-card text-center">
            <Filter size={40} className="empty-icon" />
            <h3 className="empty-title">No jobs match your active filters</h3>
            <p className="empty-desc">Try clearing your search query or broadening workplace mode and opportunity type filters.</p>
            <button onClick={resetFilters} className="btn btn-primary mt-3">
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Results Count Label */}
            <div className="jobs-results-bar">
              <span className="jobs-results-count">
                Showing <strong>{showingRange.start}-{showingRange.end}</strong> of <strong>{showingRange.total}</strong> jobs
              </span>
              <span className="jobs-results-page">
                Page {safePage} of {totalPages}
              </span>
            </div>

            <div className="jobs-grid">
              {paginatedJobs.map((job) => (
                <div
                  key={job.id}
                  className="job-card job-card-clickable"
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  title="Click to view full job details"
                >
                  <div className="job-card-top">
                    <div className="company-logo-box">
                      <Building size={22} />
                    </div>
                    <div className="job-card-header">
                      <span className="job-company-name">{job.company}</span>
                      <h2 className="job-card-title">{job.title}</h2>
                    </div>
                  </div>

                  <div className="job-badges-row">
                    <span className={`job-type-badge ${job.type === 'Internship' ? 'badge-intern' : 'badge-placement'}`}>
                      {job.type}
                    </span>
                    <span className="job-mode-badge">{job.mode}</span>
                    <span className="job-posted-time">
                      <Clock size={12} /> {job.postedDate}
                    </span>
                  </div>

                  <p className="job-card-desc">{job.description}</p>

                  <div className="job-details-row">
                    <div className="job-detail-item">
                      <MapPin size={14} className="detail-icon" />
                      <span>{job.location}</span>
                    </div>
                    <div className="job-detail-item">
                      <DollarSign size={14} className="detail-icon" />
                      <span className="font-semibold">{job.salary}</span>
                    </div>
                  </div>

                  {/* Skill Tags */}
                  <div className="job-skills-tags">
                    {job.skills.map((skill, idx) => (
                      <span key={idx} className="skill-tag-pill">
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Apply Button */}
                  <div className="job-card-footer">
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // Prevents triggering card navigation
                        handleApplyClick(job);
                      }}
                      className="btn btn-primary btn-job-apply"
                    >
                      <span>Apply Now</span>
                      <ExternalLink size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <nav className="jobs-pagination" aria-label="Job listings pagination">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={safePage === 1}
                className="pagination-nav-btn"
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <div className="pagination-pages">
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    className={`pagination-page-btn ${page === safePage ? 'is-active' : ''}`}
                    aria-current={page === safePage ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={safePage === totalPages}
                className="pagination-nav-btn"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </nav>
          </>
        )}
      </div>

      {/* Apply Confirmation Modal */}
      {showApplyModal && activeApplyJob && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Opened Application Page</h3>
              <button onClick={handleJustBrowsing} className="modal-close-btn" aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-question">Did you submit your application for this role?</p>
              <div className="modal-job-summary">
                <p className="summary-job-title">{activeApplyJob.title}</p>
                <p className="summary-job-company">{activeApplyJob.company} • {activeApplyJob.location}</p>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={handleConfirmApplied} className="btn btn-primary modal-btn-confirm">
                <CheckCircle2 size={16} />
                <span>Yes, Mark as Applied</span>
              </button>
              <button onClick={handleJustBrowsing} className="btn btn-outline modal-btn-cancel">
                Just Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
