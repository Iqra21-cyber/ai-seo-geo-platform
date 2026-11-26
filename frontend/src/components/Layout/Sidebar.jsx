/**
 * Sidebar — Reference Mock Navigation (240px wide, white, right border)
 * Exact Structure:
 *   WORKSPACE: Overview, New audit, Audit report
 *   ANALYSIS:  Site health, AI visibility, Content, Competition (badge "2"), Improve
 * Keeps all sub-pages (Technical checks, AI retrieval, Content coverage, Evidence explorer,
 * Audit progress, Methodology, Backlinks, etc.) accessible and preserves all testids.
 */
import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, PlusCircle, FileBarChart, HeartPulse, Eye, FileText, Swords, Sparkles,
  Plus, Radio, Settings, BarChart3, LayoutGrid, Link as LinkIcon,
  BookOpen, Link2, Map, GitCompare, Search, ShieldCheck, Fingerprint,
  FlaskConical, Smartphone, Activity, MessageSquare, TestTube,
  PanelLeftClose, PanelLeftOpen, ChevronDown,
} from 'lucide-react';
import { PAGE_ROUTES } from '../../mock/mockDataStore.js';
import { useAudit } from '../../hooks/useAudit.js';
import { useSidebar } from './AppLayout.jsx';
import styles from './Sidebar.module.css';

export const PAGE_ICONS = {
  1: Plus, 2: Radio, 3: Settings, 4: BarChart3, 5: LayoutGrid,
  6: LinkIcon, 7: FileBarChart, 8: BookOpen, 9: Link2, 10: Map,
  11: GitCompare, 12: Search, 13: HeartPulse, 14: Eye, 15: ShieldCheck,
  16: Fingerprint, 17: FlaskConical, 18: Smartphone, 19: Activity,
  20: MessageSquare, 21: TestTube,
};

export const PAGE_LABELS = {
  1: 'New audit', 2: 'Audit progress', 3: 'Technical checks',
  4: 'AI retrieval', 5: 'Content coverage', 6: 'Evidence explorer',
  7: 'Audit report', 8: 'Methodology', 9: 'Backlinks',
  10: 'Content plan', 11: 'Compare sites', 12: 'Find competitors',
  13: 'Site health', 14: 'AI visibility', 15: 'Brand accuracy',
  16: 'Content originality', 17: 'Optimization lab', 18: 'Mobile & images',
  19: 'Monitoring', 20: 'Copilot', 21: 'Validation',
};

export const NAV_GROUPS = [
  { id: 'workspace',     icon: LayoutDashboard, label: 'Workspace',     title: 'Workspace',     pageIds: [1, 2, 7] },
  { id: 'site-health',   icon: HeartPulse,      label: 'Site health',   title: 'Site health',   pageIds: [13, 3, 18] },
  { id: 'ai-visibility', icon: Eye,             label: 'AI visibility', title: 'AI visibility', pageIds: [14, 4, 15] },
  { id: 'content',       icon: FileText,        label: 'Content',       title: 'Content',       pageIds: [5, 6, 16, 10] },
  { id: 'competition',   icon: Swords,          label: 'Competition',   title: 'Competition',   pageIds: [12, 11, 9] },
  { id: 'improve',       icon: Sparkles,        label: 'Improve',       title: 'Improve',       pageIds: [17, 20, 19, 21, 8] },
];

export const ACCORDION_GROUPS = NAV_GROUPS;

const WORKSPACE_ITEMS = [
  { key: 'overview',     label: 'Overview',     icon: LayoutDashboard, path: '/', mode: 'overview', pageIds: [1] },
  { key: 'new-audit',    label: 'New audit',    icon: PlusCircle,      path: '/', mode: 'new-audit', pageIds: [1, 2] },
  { key: 'audit-report', label: 'Audit report', icon: FileBarChart,    path: '/unified-report', pageIds: [7] },
];

const ANALYSIS_ITEMS = [
  {
    key: 'site-health',
    label: 'Site health',
    icon: HeartPulse,
    primaryPath: '/site-health',
    subPages: [
      { id: 13, path: '/site-health', label: 'Site health' },
      { id: 3,  path: '/technical-seo', label: 'Technical checks' },
      { id: 18, path: '/experience-images', label: 'Mobile & images' },
      { id: 2,  path: '/crawl-status', label: 'Audit progress' },
    ],
  },
  {
    key: 'ai-visibility',
    label: 'AI visibility',
    icon: Eye,
    primaryPath: '/ai-visibility',
    subPages: [
      { id: 14, path: '/ai-visibility', label: 'AI visibility' },
      { id: 4,  path: '/retrieval-audit', label: 'AI retrieval' },
      { id: 15, path: '/brand-truth', label: 'Brand accuracy' },
    ],
  },
  {
    key: 'content',
    label: 'Content',
    icon: FileText,
    primaryPath: '/coverage-audit',
    subPages: [
      { id: 5,  path: '/coverage-audit', label: 'Content coverage' },
      { id: 6,  path: '/rag-evidence', label: 'Evidence explorer' },
      { id: 16, path: '/content-authenticity', label: 'Content originality' },
      { id: 10, path: '/content-strategy', label: 'Content plan' },
    ],
  },
  {
    key: 'competition',
    label: 'Competition',
    icon: Swords,
    badge: '2',
    primaryPath: '/competitor-discovery',
    subPages: [
      { id: 12, path: '/competitor-discovery', label: 'Find competitors' },
      { id: 11, path: '/competitive-comparison', label: 'Compare sites' },
      { id: 9,  path: '/backlink-insights', label: 'Backlinks' },
    ],
  },
  {
    key: 'improve',
    label: 'Improve',
    icon: Sparkles,
    primaryPath: '/optimization-lab',
    subPages: [
      { id: 17, path: '/optimization-lab', label: 'Optimization lab' },
      { id: 20, path: '/seo-copilot', label: 'Copilot' },
      { id: 19, path: '/monitoring-gsc', label: 'Monitoring' },
      { id: 21, path: '/validation-benchmarks', label: 'Validation' },
      { id: 8,  path: '/methodology', label: 'Methodology' },
    ],
  },
];

export default function Sidebar() {
  const { bundle, setJobId } = useAudit();
  const {
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen,
    overviewMode,
    setOverviewMode,
  } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedKey, setExpandedKey] = useState(null);

  const recentAudits = bundle?.recentAudits || [];
  const filter = searchQuery.trim().toLowerCase();

  const handleWorkspaceClick = (item) => {
    if (item.mode) {
      setOverviewMode(item.mode);
    }
    navigate(item.path);
    setMobileOpen(false);
  };

  const isWorkspaceActive = (item) => {
    if (item.key === 'overview') {
      return location.pathname === '/' && overviewMode !== 'new-audit';
    }
    if (item.key === 'new-audit') {
      return (location.pathname === '/' && overviewMode === 'new-audit') || location.pathname === '/crawl-status';
    }
    return location.pathname.startsWith(item.path);
  };

  const isAnalysisItemActive = (item) =>
    item.subPages.some((sp) => location.pathname.startsWith(sp.path));

  const filteredAllRoutes = filter
    ? PAGE_ROUTES.filter(
        (r) =>
          r.label.toLowerCase().includes(filter) ||
          (PAGE_LABELS[r.id] || '').toLowerCase().includes(filter)
      )
    : [];

  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${
        mobileOpen ? styles.mobileOpen : ''
      }`}
      aria-label="Primary Platform Navigation"
      data-testid="sidebar-drawer"
    >
      {/* Brand Header */}
      <div className={styles.brand}>
        <div className={styles.logoBadge}>
          <img
            src="/mnz-icon.png"
            alt="The Bug Slayers"
            className={styles.logo}
          />
        </div>
        <div className={styles.brandText}>
          <div className={styles.brandName}>The Bug Slayers</div>
          <div className={styles.brandSub}>AI SEO &amp; GEO Platform</div>
        </div>
        <button
          type="button"
          className={styles.collapseBtn}
          onClick={() => setCollapsed(!collapsed)}
          data-testid="sidebar-collapse-toggle"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* Quick Filter */}
      {!collapsed && (
        <div className={styles.searchWrap}>
          <input
            type="search"
            className={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Quick find page..."
            aria-label="Filter navigation"
          />
        </div>
      )}

      <nav className={styles.navArea}>
        {filter ? (
          <div className={styles.sectionBlock}>
            <div className={styles.sectionHeading}>MATCHING PAGES</div>
            {filteredAllRoutes.map((route) => {
              const Icon = PAGE_ICONS[route.id] || FileText;
              const label = PAGE_LABELS[route.id] || route.label;
              return (
                <NavLink
                  key={route.id}
                  to={route.path}
                  onClick={() => {
                    if (route.path === '/') setOverviewMode('new-audit');
                    setMobileOpen(false);
                  }}
                  className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.active : ''}`
                  }
                >
                  <Icon size={18} className={styles.navItemIcon} />
                  <span className={styles.navLabel}>{label}</span>
                </NavLink>
              );
            })}
          </div>
        ) : (
          <>
            {/* Section 1: WORKSPACE */}
            <div className={styles.sectionBlock}>
              {!collapsed && <div className={styles.sectionHeading}>WORKSPACE</div>}
              {WORKSPACE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isWorkspaceActive(item);
                return (
                  <button
                    key={item.key}
                    type="button"
                    title={item.label}
                    onClick={() => handleWorkspaceClick(item)}
                    className={`${styles.navItem} ${styles.navButton} ${
                      active ? styles.active : ''
                    }`}
                  >
                    <Icon size={18} className={styles.navItemIcon} />
                    <span className={styles.navLabel}>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Section 2: ANALYSIS */}
            <div className={styles.sectionBlock}>
              {!collapsed && <div className={styles.sectionHeading}>ANALYSIS</div>}
              {ANALYSIS_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isAnalysisItemActive(item);
                const isOpen = !collapsed && (active || expandedKey === item.key);

                return (
                  <div key={item.key} className={styles.analysisGroup}>
                    <div className={styles.analysisRow}>
                      <NavLink
                        to={item.primaryPath}
                        title={item.label}
                        onClick={() => {
                          setExpandedKey(item.key);
                          setMobileOpen(false);
                        }}
                        className={`${styles.navItem} ${active ? styles.active : ''}`}
                      >
                        <Icon size={18} className={styles.navItemIcon} />
                        <span className={styles.navLabel}>{item.label}</span>
                        {item.badge && !collapsed && (
                          <span className={styles.navBadge}>{item.badge}</span>
                        )}
                      </NavLink>
                      {!collapsed && (
                        <button
                          type="button"
                          className={styles.expandToggle}
                          aria-label={`Toggle ${item.label} sub-pages`}
                          aria-expanded={isOpen}
                          data-testid={`accordion-${item.key}`}
                          onClick={() =>
                            setExpandedKey((prev) => (prev === item.key ? null : item.key))
                          }
                        >
                          <ChevronDown
                            size={14}
                            className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                          />
                        </button>
                      )}
                    </div>

                    {isOpen && (
                      <div className={styles.subNavList}>
                        {item.subPages.map((sp) => (
                          <NavLink
                            key={sp.id}
                            to={sp.path}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                              `${styles.subNavItem} ${isActive ? styles.subNavActive : ''}`
                            }
                          >
                            {sp.label}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </nav>

      {/* Recent Audits Footer inside Sidebar */}
      {!collapsed && recentAudits.length > 0 && (
        <div className={styles.recentSection}>
          <div className={styles.recentTitle}>RECENT AUDITS</div>
          {recentAudits.slice(0, 2).map((item) => (
            <button
              key={item.job_id}
              type="button"
              className={styles.recentItem}
              onClick={() => {
                setJobId(item.job_id);
                navigate('/unified-report');
              }}
            >
              <div className={styles.recentUrl} data-ltr>
                {item.target_url.replace(/^https?:\/\//, '')}
              </div>
              <div className={styles.recentScore}>
                Score:{' '}
                <span className={styles.recentScoreValue}>
                  {item.unified_score_v2}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
