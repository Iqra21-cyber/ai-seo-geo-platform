/**
 * Topbar — Reference Mock Top Navigation Bar
 * Includes:
 * - Mobile menu button + Breadcrumb ("Workspace › Page")
 * - Search box
 * - Language switcher pill (EN / اردو / Roman)
 * - Notifications bell, Dark-mode toggle, Extension trigger, Copilot button, Maryam avatar
 * Preserves: data-testid="mock-mode-toggle", data-testid="chrome-extension-trigger"
 */
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  ChevronRight,
  MessageSquare,
  Search,
  Bell,
  Menu,
} from 'lucide-react';
import { PAGE_ROUTES } from '../../mock/mockDataStore.js';
import { useAudit } from '../../hooks/useAudit.js';
import { toggleTheme } from '../../utils/theme.js';
import { EvidenceBadge } from '../ui/index.js';
import { NAV_GROUPS, PAGE_LABELS } from './Sidebar.jsx';
import { useSidebar } from './AppLayout.jsx';
import styles from './Topbar.module.css';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'ur', label: 'اردو' },
  { code: 'roman_ur', label: 'Roman' },
];

export default function Topbar({ onOpenExtension, extVerified = false }) {
  const { mockMode, setMockMode, language, setLanguage, bundle } = useAudit();
  const { setMobileOpen, overviewMode } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark'
  );

  const report = bundle?.report;
  const unifiedV2 = report?.unified_score_v2 ?? 72.7;

  const activeRoute =
    PAGE_ROUTES.find((r) =>
      r.path === '/' ? location.pathname === '/' : location.pathname.startsWith(r.path)
    ) || PAGE_ROUTES[0];

  const activeGroup = NAV_GROUPS.find((g) => g.pageIds.includes(activeRoute.id));
  const isOverviewScreen = location.pathname === '/' && overviewMode !== 'new-audit';
  const groupLabel = isOverviewScreen
    ? 'Workspace'
    : activeGroup?.label || 'Workspace';
  const pageLabel = isOverviewScreen
    ? 'Overview'
    : PAGE_LABELS[activeRoute.id] || activeRoute.label;

  const handleThemeToggle = () => {
    const next = toggleTheme();
    setIsDark(next === 'dark');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchText.trim().toLowerCase();
    if (!q) return;
    const match = PAGE_ROUTES.find(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        (PAGE_LABELS[r.id] || '').toLowerCase().includes(q)
    );
    if (match) {
      navigate(match.path);
      setSearchText('');
    }
  };

  return (
    <header className={styles.topbar}>
      {/* Left: Mobile Menu + Breadcrumb ("Workspace › Page") + Evidence Badge */}
      <div className={styles.leftSection}>
        <button
          type="button"
          className={styles.mobileMenuBtn}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <span className={styles.breadcrumbLink}>{groupLabel}</span>
          <ChevronRight size={14} className={styles.breadcrumbSep} />
          <span className={styles.breadcrumbCurrent}>{pageLabel}</span>
        </nav>

        <EvidenceBadge
          label={report?.evidence_label || (mockMode ? 'Simulated' : 'Observed')}
        />
      </div>

      {/* Center / Right Controls */}
      <div className={styles.controls}>
        {/* Search Box */}
        <form onSubmit={handleSearchSubmit} className={styles.searchBox}>
          <Search size={15} className={styles.searchIcon} />
          <input
            type="search"
            className={styles.searchInput}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search pages, checks, urls..."
            aria-label="Search workspace"
          />
        </form>

        {/* Language & RTL Switcher Pill (EN / اردو / Roman) */}
        <div className={styles.langGroup} role="group" aria-label="Language and RTL Selector">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className={`${styles.langOption} ${
                language === lang.code ? styles.langOptionActive : ''
              }`}
              onClick={() => setLanguage(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* MNZ Chrome Extension Inspector Trigger */}
        <button
          type="button"
          className={`${styles.extBtn} ${extVerified ? styles.extBtnVerified : ''}`}
          onClick={onOpenExtension}
          data-testid="chrome-extension-trigger"
          title="MNZ Chrome Extension — Live HTML/DOM Inspector & Score Calculator"
        >
          <img src="/mnz-icon.png" alt="MNZ Extension" className={styles.extIcon} />
          <span>{extVerified ? `Verified (${unifiedV2})` : 'Extension'}</span>
        </button>

        {/* Mock / Live Mode Toggle */}
        <button
          type="button"
          className={`${styles.statusChip} ${
            mockMode ? styles.statusMock : styles.statusLive
          }`}
          onClick={() => setMockMode((prev) => !prev)}
          data-testid="mock-mode-toggle"
          title={
            mockMode
              ? 'Mock data mode active — click for live API'
              : 'Live API mode active — click for mock'
          }
        >
          <span className={styles.statusDot} />
          <span>{mockMode ? 'Simulated' : 'Live API'}</span>
        </button>

        {/* Notifications Bell */}
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => navigate('/monitoring-gsc')}
          aria-label="View notifications and drift alerts"
          title="Notifications & Drift Alerts"
        >
          <Bell size={17} />
          <span className={styles.notifDot} />
        </button>

        {/* Dark-Mode Toggle */}
        <button
          type="button"
          className={styles.iconBtn}
          onClick={handleThemeToggle}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Copilot Button */}
        <Link to="/seo-copilot" className={styles.copilotLink}>
          <MessageSquare size={15} />
          <span>Copilot</span>
        </Link>

        {/* User Avatar (Maryam) */}
        <div className={styles.avatarWrap} title="Maryam — Workspace Lead">
          <div className={styles.avatarCircle}>M</div>
        </div>
      </div>
    </header>
  );
}
