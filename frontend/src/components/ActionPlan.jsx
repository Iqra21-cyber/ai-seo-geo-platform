/**
 * Prioritized Action Plan & 30-60-90 Day Roadmap Component (`frontend/src/components/ActionPlan.jsx`)
 * Numbered rows (#1, #2, #3) with impact pill (High / Medium / Low) and effort ("Easy", "Medium").
 */

import React, { useState } from 'react';
import { Card, Tabs, Badge, EvidenceBadge } from './ui/index.js';
import styles from './ActionPlan.module.css';

export function resolveEffortLabel(effortNum) {
  const n = Number(effortNum || 1);
  if (n <= 1) return 'Easy';
  if (n <= 3) return 'Medium';
  return 'Hard';
}

export function resolveImpactMeta(priority) {
  const p = String(priority || 'high').toLowerCase();
  if (p === 'high') return { label: 'High impact', variant: 'danger', cls: styles.recHigh };
  if (p === 'medium') return { label: 'Medium impact', variant: 'warning', cls: styles.recMedium };
  return { label: 'Low impact', variant: 'info', cls: styles.recLow };
}

export default function ActionPlan({ recommendations = [], roadmap = null }) {
  const [viewMode, setViewMode] = useState('priority');

  const tabs = [
    { id: 'priority', label: 'Ranked action plan', badge: recommendations.length },
    { id: 'roadmap', label: '30-60-90 day roadmap' },
  ];

  return (
    <Card>
      <div className={styles.headerRow}>
        <div>
          <h3 className={styles.title}>Prioritized action plan</h3>
          <div className={styles.subtitle}>
            Ordered by highest expected score gain and easiest implementation effort
          </div>
        </div>
        <div className={styles.formula} data-ltr>
          Priority = S_gap × I_question × (0.5 + 0.5 · E_strength) / C_effort
        </div>
      </div>

      <div className={styles.tabsSpacing}>
        <Tabs tabs={tabs} activeId={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'priority' && (
        <div className={styles.recList}>
          {recommendations.map((rec, idx) => {
            const impact = resolveImpactMeta(rec.priority);
            const effortLabel = resolveEffortLabel(rec.estimated_effort);
            return (
              <div
                key={rec.recommendation_id || idx}
                className={`${styles.recCard} ${impact.cls}`}
              >
                <div className={styles.recRankBadge}>#{idx + 1}</div>
                <div className={styles.recBody}>
                  <div className={styles.recHeader}>
                    <span className={styles.recTitle}>{rec.title}</span>
                    <div className={styles.recPills}>
                      <Badge variant={impact.variant}>{impact.label}</Badge>
                      <Badge variant="default">Effort: {effortLabel}</Badge>
                      <EvidenceBadge label={rec.evidence_label || 'Simulated'} />
                    </div>
                  </div>
                  <p className={styles.recDesc}>{rec.description}</p>
                  <div className={styles.recMeta}>
                    <span>Source: {rec.source_module}</span>
                    {rec.target_section && <span>Section: {rec.target_section}</span>}
                    <span>Horizon: {String(rec.roadmap_horizon || '0_30_days').replace(/_/g, ' ')}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === 'roadmap' && roadmap && (
        <div className={styles.roadmapGrid}>
          {[
            {
              title: 'Days 0–30: Technical & schema foundations',
              items: roadmap.days_0_30_technical || [],
              cls: styles.colBrand,
            },
            {
              title: 'Days 30–60: On-page content & quick wins',
              items: roadmap.days_30_60_onpage || [],
              cls: styles.colInfo,
            },
            {
              title: 'Days 60–90: Authority, links & monitoring',
              items: roadmap.days_60_90_content_links || [],
              cls: styles.colSuccess,
            },
          ].map((col) => (
            <div key={col.title} className={`${styles.roadmapCol} ${col.cls}`}>
              <div className={styles.colTitle}>{col.title}</div>
              <ul className={styles.colList}>
                {col.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
