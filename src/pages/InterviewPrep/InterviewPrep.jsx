import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { HelpCircle, Code2, BookOpen, Sparkles } from 'lucide-react';
import questionsData from '../../data/questions.json';
import dsaSheetData from '../../data/dsaSheet.json';
import resourcesData from '../../data/resources.json';
import './InterviewPrep.css';

/**
 * InterviewPrep Layout Component (/interview-prep)
 * Renders the shared header, NavLink tab bar, and nested tab route via <Outlet />.
 * Keeps DSA solved state synced with localStorage ('career_os_dsa_solved').
 */
export default function InterviewPrep() {
  const [solvedDsaIds, setSolvedDsaIds] = useState([]);

  // Load solved DSA problem IDs from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('career_os_dsa_solved');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSolvedDsaIds(parsed);
        }
      } catch (e) {
        console.error('Failed to parse career_os_dsa_solved', e);
      }
    } else {
      // Pre-check 2 sample problems on first view if empty
      const initialSolved = ['dsa_1', 'dsa_2'];
      setSolvedDsaIds(initialSolved);
      localStorage.setItem('career_os_dsa_solved', JSON.stringify(initialSolved));
    }
  }, []);

  // Toggle DSA problem solved state & persist to localStorage
  const toggleDsaSolved = useCallback((id) => {
    setSolvedDsaIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem('career_os_dsa_solved', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const dsaTotalCount = dsaSheetData.length;
  const dsaSolvedCount = solvedDsaIds.length;

  return (
    <div className="prep-page">
      <div className="container prep-container">
        {/* Page Header */}
        <div className="prep-header">
          <div>
            <span className="prep-badge">
              <Sparkles size={14} /> Placement Interview Preparation Portal
            </span>
            <h1 className="prep-title">Master Coding & Technical Interviews</h1>
            <p className="prep-subtitle">
              Browse real company question banks, practice curated DSA sheets, and access top engineering learning guides.
            </p>
          </div>
        </div>

        {/* Nested Route Tab Navigation Bar using NavLink */}
        <nav className="prep-tabs-bar" aria-label="Interview Prep Sections">
          <NavLink
            to="questions"
            className={({ isActive }) => `prep-tab-btn ${isActive ? 'active' : ''}`}
          >
            <HelpCircle size={18} />
            <span>Company Questions ({questionsData.length})</span>
          </NavLink>

          <NavLink
            to="dsa"
            className={({ isActive }) => `prep-tab-btn ${isActive ? 'active' : ''}`}
          >
            <Code2 size={18} />
            <span>DSA Practice Sheet ({dsaSolvedCount}/{dsaTotalCount})</span>
          </NavLink>

          <NavLink
            to="resources"
            className={({ isActive }) => `prep-tab-btn ${isActive ? 'active' : ''}`}
          >
            <BookOpen size={18} />
            <span>Resource Links ({resourcesData.length})</span>
          </NavLink>
        </nav>

        {/* Active Nested Tab Content */}
        <Outlet context={{ solvedDsaIds, toggleDsaSolved }} />
      </div>
    </div>
  );
}
