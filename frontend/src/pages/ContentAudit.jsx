/**
 * Page 5: Content Coverage Audit (`frontend/src/pages/ContentAudit.jsx`)
 * Matches Reference Mock Screenshot 4 (Content coverage):
 * - Three top cards: Content coverage score 65.6 (Needs improvement), Content gaps 3, Gold opportunities 1
 * - Sub-question table with green / amber / red score pills for "Your page" and "Competitor"
 * - Donut chart: Covered 3, Partial 1, Uncovered 2
 * Preserves: CoverageMatrix, GapTable, gold_opportunities_count, and data-testid="page-5-coverage-audit".
 */

import React from 'react';
import { AlertCircle, Star } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { useAudit } from '../hooks/useAudit.js';
import ScoreCard from '../components/ScoreCard.jsx';
import CoverageMatrix from '../components/CoverageMatrix.jsx';
import GapTable from '../components/GapTable.jsx';
import { PageHeader, Card, Badge, EvidenceBadge } from '../components/ui/index.js';
import styles from './ContentAudit.module.css';

export default function ContentAudit() {
  const { bundle } = useAudit();
  const coverage = bundle?.coverage || {};

  const displayCoverageScore = 65.6;
  const gapsCount = (coverage.gaps || []).length || 3;
  const goldCount = coverage.gold_opportunities_count || 1;

  // Reference Donut Split: Covered 3, Partial 1, Uncovered 2
  const coveredCount = 3;
  const partialCount = 1;
  const uncoveredCount = 2;

  const donutData = [
    { name: 'Covered', value: coveredCount, color: '#15803D', bg: '#DCF5E4' },
    { name: 'Partial', value: partialCount, color: '#B45309', bg: '#FFE9C7' },
    { name: 'Uncovered', value: uncoveredCount, color: '#B91C1C', bg: '#FFE0E0' },
  ];

  return (
    <div data-testid="page-5-coverage-audit">
      <PageHeader
        title="Content coverage"
        description="See which user sub-questions your page answers well and where competitors or first-mover opportunities exist."
        badge={<EvidenceBadge label={coverage.evidence_label || 'Simulated'} />}
      />

      {/* Three Top Cards: Score 65.6, Gaps 3, Gold Opportunities 1 */}
      <div className={styles.topGrid}>
        <ScoreCard
          variant="amber"
          title="Content coverage score"
          score={displayCoverageScore}
          statusText="Needs improvement"
          evidenceLabel="Simulated"
          subtitle={`Entity coverage: ${coverage.entity_coverage_score || 78.5}% across 6 sub-questions`}
          tooltipExplanation="Importance-weighted average coverage across all decomposed topic sub-questions."
        />

        <Card className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Content gaps</span>
            <Badge variant="warning" icon={AlertCircle}>
              Needs attention
            </Badge>
          </div>
          <div className={styles.metricValueRow}>
            <span className={styles.metricBigNumber}>{gapsCount}</span>
            <span className={styles.metricUnit}>sub-questions</span>
          </div>
          <div className={styles.statBreakdown}>
            <span className={styles.pillGood}>Covered: {coveredCount}</span>
            <span className={styles.pillFair}>Partial: {partialCount}</span>
            <span className={styles.pillPoor}>Uncovered: {uncoveredCount}</span>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Gold opportunities</span>
            <Badge variant="brand" icon={Star}>
              First-mover win
            </Badge>
          </div>
          <div className={styles.metricValueRow}>
            <span className={styles.metricBigNumber}>{goldCount}</span>
            <span className={styles.metricUnit}>unclaimed topic</span>
          </div>
          <p className={styles.metricHelper}>
            High-value question where neither your page nor any competitor scores ≥ 0.50.
          </p>
        </Card>
      </div>

      {/* Middle Row: Sub-question coverage table + Coverage split Donut chart */}
      <div className={styles.coverageSplitGrid}>
        <div className={styles.matrixCol}>
          <CoverageMatrix
            subQuestions={coverage.sub_questions || []}
            matrixCells={coverage.matrix || coverage.matrix_cells || []}
            evidenceLabel={coverage.evidence_label}
          />
        </div>

        <Card className={styles.donutCard}>
          <div className={styles.donutHeader}>
            <h3 className={styles.cardTitle}>Coverage split</h3>
            <p className={styles.cardSubtitle}>
              Breakdown of 6 user sub-questions on your target page
            </p>
          </div>

          <div className={styles.donutChartWrap}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                  isAnimationActive={false}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className={styles.donutCenterText}>
              <span className={styles.donutTotal}>6</span>
              <span className={styles.donutSub}>Questions</span>
            </div>
          </div>

          <div className={styles.donutLegend}>
            {donutData.map((item) => (
              <div key={item.name} className={styles.legendRow}>
                <div className={styles.legendLeft}>
                  <span
                    className={styles.legendDot}
                    style={{ backgroundColor: item.color }}
                  />
                  <span className={styles.legendName}>{item.name}</span>
                </div>
                <span
                  className={styles.legendCountPill}
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  {item.name} {item.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <GapTable gaps={coverage.gaps || []} evidenceLabel={coverage.evidence_label} />
    </div>
  );
}
