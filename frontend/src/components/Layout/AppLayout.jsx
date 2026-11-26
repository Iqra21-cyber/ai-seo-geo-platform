/**
 * AppLayout — Top-level app shell: 240px sidebar + 64px topbar + content + footer
 * Supports desktop collapse and mobile responsive drawer.
 */
import React, { useState, createContext, useContext } from 'react';
import styles from './AppLayout.module.css';

const SidebarContext = createContext({
  collapsed: false,
  setCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
  overviewMode: 'overview',
  setOverviewMode: () => {},
});
export const useSidebar = () => useContext(SidebarContext);

export default function AppLayout({ sidebar, topbar, footer, nextStepBar, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overviewMode, setOverviewMode] = useState('overview'); // 'overview' | 'new-audit'

  return (
    <SidebarContext.Provider
      value={{
        collapsed,
        setCollapsed,
        mobileOpen,
        setMobileOpen,
        overviewMode,
        setOverviewMode,
      }}
    >
      <div className={styles.shell}>
        {mobileOpen && (
          <div
            className={styles.mobileBackdrop}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
        {sidebar}
        <div className={`${styles.mainColumn} ${collapsed ? styles.collapsed : ''}`}>
          {topbar}
          <main className={styles.pageContainer}>{children}</main>
          {nextStepBar}
          {footer}
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
