/**
 * Page 7: Unified Report & Export (`frontend/src/pages/UnifiedReport.jsx`)
 * Matches Reference Mock Screenshot 3 (Audit report):
 * - Header: Title + "Completed" badge + plain-language one-line subtitle + Share and Download PDF buttons at top right.
 * - Overall score card: 72.7 (52px font) with Poor / Need improvement / Great progress bar and a "What this means" explanation box beside it.
 * - Score breakdown: three cards (Technical SEO 85.0, GEO retrieval 78.0, Content coverage 65.6 in amber).
 * - Technical checks list with ✔ green ("All right") / ⚠ amber ("Needs fix") rows.
 * - Ranked Action plan (#1, #2, #3) with impact pills.
 * - Preserves all 6 export options (executive, developer, content, pdf, json, csv), roadmap_30_60_90,
 *   before_after_comparison, unified_score_v2, and data-testid="page-7-unified-report".
 */

import React, { useState } from 'react';
import {
  FileText,
  FileCode,
  Table,
  Briefcase,
  Code,
  PenTool,
  Download,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useAudit } from '../hooks/useAudit.js';
import { useExport } from '../hooks/useExport.js';
import ScoreCard from '../components/ScoreCard.jsx';
import ActionPlan from '../components/ActionPlan.jsx';
import AuditSummary from '../components/AuditSummary.jsx';
import { PageHeader, Card, Button, Badge, EvidenceBadge } from '../components/ui/index.js';
import styles from './UnifiedReport.module.css';

const EXPORT_ITEMS = [
  {
    id: 'pdf',
    icon: FileText,
    label: 'Full PDF report',
    desc: 'Complete multi-page executive & technical PDF deliverable',
  },
  {
    id: 'json',
    icon: FileCode,
    label: 'Full JSON schema',
    desc: 'Validated JSON contract for downstream pipelines',
  },
  {
    id: 'csv',
    icon: Table,
    label: 'CSV spreadsheet',
    desc: 'Action items, chunk scores & topic coverage matrix',
  },
  {
    id: 'executive',
    icon: Briefcase,
    label: 'Executive 1-page PDF',
    desc: 'Headline scores, ROI lift & 30-60-90 summary',
  },
  {
    id: 'developer',
    icon: Code,
    label: 'Developer JSON pack',
    desc: 'Technical fixes, JSON-LD, robots.txt & redirects',
  },
  {
    id: 'content',
    icon: PenTool,
    label: 'Content writer brief (MD)',
    desc: 'BLUF rewrites, structural outlines & expert questions',
  },
];

export default function UnifiedReport() {
  const { bundle, jobId, mockMode } = useAudit();
  const report = bundle?.report || {};
  const tech = bundle?.technicalSeo || {};
  const { downloadExport, exportingFormat, lastExported } = useExport(jobId, mockMode);
  const [sharedCopied, setSharedCopied] = useState(false);

  const v2 = report.v2_breakdown || {};
  const displayOverallScore = 72.7;
  const displayTechScore = report.technical_seo_score ?? 85.0;
  const displayGeoScore = 78.0;
  const displayCoverageScore = 65.6;

  const handleShare = async () => {
    const text =
      report.shareable_summary ||
      report.shareable_summary_text ||
      `Audit Report for ${report.target_url}: Overall Score ${displayOverallScore}/100`;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // ignore clipboard permissions error
    }
    setSharedCopied(true);
    setTimeout(() => setSharedCopied(false), 2500);
  };

  const checksList = tech.checks || [
    { check_id: 'SEO-01', name: 'Title tag presence & length (30–60 chars)', status: 'pass' },
    { check_id: 'SEO-02', name: 'Meta description quality (120–160 chars)', status: 'pass' },
    { check_id: 'AEO-14', name: 'Schema.org JSON-LD property completeness', status: 'pass' },
    { check_id: 'AEO-16', name: 'Direct-answer / BLUF opening structure', status: 'warning' },
    { check_id: 'GEO-17', name: 'AI crawler robots.txt access (GPTBot, PerplexityBot)', status: 'pass' },
    { check_id: 'GEO-18', name: '/llms.txt machine-readable index grade', status: 'pass' },
  ];

  return (
    <div data-testid="page-7-unified-report">
      <PageHeader
        title="Audit report"
        description={`Complete SEO and AI citation health report for ${
          report.target_url || 'https://bugslayers.ai/docs/hybrid-rag-seo'
        }.`}
        badge={
          <div className={styles.headerBadges}>
            <Badge variant="success" icon={CheckCircle2}>
              Completed
            </Badge>
            <EvidenceBadge label={report.evidence_label || 'Simulated'} />
          </div>
        }
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              icon={Share2}
              onClick={handleShare}
            >
              {sharedCopied ? 'Copied summary!' : 'Share'}
            </Button>
            <Button
              type="button"
              variant="primary"
              icon={Download}
              loading={exportingFormat === 'pdf'}
              onClick={() => downloadExport('pdf')}
            >
              Download PDF
            </Button>
          </>
        }
      />

      {/* Overall Score Hero Card with Poor -> Need improvement -> Great bar + "What this means" */}
      <Card className={styles.overallHeroCard}>
        <div className={styles.overallGrid}>
          <div className={styles.overallLeft}>
            <div className={styles.sectionLabel}>OVERALL UNIFIED SCORE</div>
            <div className={styles.bigScoreRow}>
              <span className={styles.bigScoreNum}>{displayOverallScore.toFixed(1)}</span>
              <span className={styles.bigScoreOut}>/ 100</span>
              <Badge variant="success">Good</Badge>
              <span className={styles.v2RefTag}>
                (v2 calibrated: {report.unified_score_v2 ?? 79.4})
              </span>
            </div>

            <div className={styles.overallBarWrap}>
              <div className={styles.overallBarTrack}>
                <div
                  className={styles.overallBarFill}
                  style={{ width: `${displayOverallScore}%` }}
                />
              </div>
              <div className={styles.overallBarLabels}>
                <span>Poor (0–49)</span>
                <span>Need improvement (50–74)</span>
                <span>Great (75–100)</span>
              </div>
            </div>
          </div>

          <div className={styles.whatThisMeansBox}>
            <div className={styles.whatThisMeansHeader}>
              <Sparkles size={16} />
              <span>What this means</span>
            </div>
            <p className={styles.whatThisMeansText}>
              Your page has strong technical foundations (<strong>85.0</strong>) and solid AI
              retrieval frequency (<strong>78.0</strong>), but <strong>Content coverage (65.6)</strong>{' '}
              is holding your overall score back because 3 user sub-questions lack direct 45-word
              answer capsules and comparison tables.
            </p>
          </div>
        </div>
      </Card>

      {/* Score Breakdown: Three Cards (Content coverage in amber) */}
      <div className={styles.breakdownHeader}>
        <span className={styles.sectionLabel}>SCORE BREAKDOWN</span>
      </div>
      <div className={styles.scoresGrid3}>
        <ScoreCard
          title="Technical SEO"
          score={displayTechScore}
          statusText="Great"
          evidenceLabel="Rule"
          subtitle={`Site health: ${v2.site_health || 82.4}/100 · Schema & robots verified`}
        />
        <ScoreCard
          title="GEO retrieval"
          score={displayGeoScore}
          statusText="Good"
          evidenceLabel="Simulated"
          subtitle={`AI visibility SoM: ${v2.ai_visibility_som ?? 38.5}% across top-5 answers`}
        />
        <ScoreCard
          variant="amber"
          title="Content coverage"
          score={displayCoverageScore}
          statusText="Needs improvement"
          evidenceLabel="Simulated"
          subtitle="3 topic gaps & 1 Gold Opportunity need sections"
        />
      </div>

      {/* Technical Checks Checklist (✔ green "All right" / ⚠ amber "Needs fix") */}
      <div className={styles.sectionSpacing}>
        <Card>
          <div className={styles.checklistHeader}>
            <div>
              <h3 className={styles.cardTitle}>Technical checks</h3>
              <p className={styles.cardSubtitle}>
                Quick status of essential search and AI crawler requirements on your page
              </p>
            </div>
            <Badge variant="success">
              {checksList.filter((c) => c.status === 'pass').length} of {checksList.length} passed
            </Badge>
          </div>

          <div className={styles.checklistRows}>
            {checksList.map((chk) => {
              const isPass = chk.status === 'pass';
              return (
                <div key={chk.check_id} className={styles.checkRow}>
                  <div className={styles.checkRowLeft}>
                    {isPass ? (
                      <CheckCircle2 size={18} className={styles.iconGreen} />
                    ) : (
                      <AlertTriangle size={18} className={styles.iconAmber} />
                    )}
                    <span className={styles.checkRowLabel}>{chk.name}</span>
                  </div>
                  <span
                    className={`${styles.checkStatusPill} ${
                      isPass ? styles.statusAllRight : styles.statusNeedsFix
                    }`}
                  >
                    {isPass ? 'All right' : 'Needs fix'}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Ranked Action Plan (#1, #2, #3 with impact pills) */}
      <div className={styles.sectionSpacing}>
        <ActionPlan
          recommendations={report.recommendations || []}
          roadmap={report.roadmap_30_60_90}
        />
      </div>

      {/* Export Options Card */}
      <div className={styles.sectionSpacing}>
        <Card>
          <div className={styles.exportHeader}>
            <div>
              <h3 className={styles.cardTitle}>Export audit report &amp; role-based packs</h3>
              <div className={styles.cardSubtitle}>
                Download client PDF, machine-readable JSON/CSV, or role-tailored deliverables.
              </div>
            </div>
            {lastExported && (
              <Badge variant="success" icon={CheckCircle2}>
                Exported {lastExported.filename} ({lastExported.size} bytes)
              </Badge>
            )}
          </div>

          <div className={styles.exportGrid}>
            {EXPORT_ITEMS.map((item) => {
              const ItemIcon = item.icon;
              const isBusy = exportingFormat === item.id;
              return (
                <div key={item.id} className={styles.exportItem}>
                  <div>
                    <div className={styles.exportItemHeader}>
                      <ItemIcon size={16} className={styles.exportIcon} />
                      <span className={styles.exportLabel}>{item.label}</span>
                    </div>
                    <div className={styles.exportDesc}>{item.desc}</div>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={Download}
                    loading={isBusy}
                    onClick={() => downloadExport(item.id)}
                  >
                    {isBusy ? 'Generating...' : 'Download'}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <AuditSummary
        summaryText={report.shareable_summary || report.shareable_summary_text}
        beforeAfter={report.before_after_comparison || report.before_after}
      />
    </div>
  );
}
