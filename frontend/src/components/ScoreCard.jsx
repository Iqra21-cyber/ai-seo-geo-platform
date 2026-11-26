/**
 * Score Display Component (`frontend/src/components/ScoreCard.jsx`)
 * Supports:
 * - `variant="hero"`: Purple gradient card for Unified score with "+3.2 vs last audit" badge
 * - `variant="default"`: White card with 34px big score number + status word pill (Great / Good / Needs improvement)
 * - Poor -> Need improvement -> Great progress bar
 * Preserves `data-testid="score-card"`.
 */

import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Card, EvidenceBadge } from './ui/index.js';
import ScoreTooltip from './ScoreTooltip.jsx';
import styles from './ScoreCard.module.css';

export function resolveScoreColor(score, maxScore = 100) {
  const pct = maxScore > 0 ? (Number(score) / maxScore) * 100 : 0;
  if (pct >= 80) {
    return {
      color: 'var(--color-score-good)',
      band: 'Great',
      bandClass: 'band-good',
      tone: 'good',
    };
  }
  if (pct >= 70) {
    return {
      color: 'var(--color-score-good)',
      band: 'Good',
      bandClass: 'band-good',
      tone: 'good',
    };
  }
  if (pct >= 50) {
    return {
      color: 'var(--color-score-fair)',
      band: 'Needs improvement',
      bandClass: 'band-moderate',
      tone: 'moderate',
    };
  }
  return {
    color: 'var(--color-score-poor)',
    band: 'Needs improvement',
    bandClass: 'band-poor',
    tone: 'poor',
  };
}

export default function ScoreCard({
  title = 'Score',
  score = 0,
  maxScore = 100,
  suffix = '/100',
  subtitle = '',
  trendText = '',
  statusText = '',
  variant = 'default',
  size = 'md',
  showScaleBar = true,
  evidenceLabel = 'Simulated',
  conformalInterval = null,
  tooltipExplanation = '',
  tooltipFormula = '',
}) {
  const numericScore = Number(score || 0);
  const { band, tone } = resolveScoreColor(numericScore, maxScore);
  const displayBand = statusText || band;
  const pct = Math.max(0, Math.min(100, maxScore > 0 ? (numericScore / maxScore) * 100 : 0));

  const halfWidth =
    conformalInterval &&
    typeof conformalInterval.upper_bound === 'number' &&
    typeof conformalInterval.lower_bound === 'number'
      ? ((conformalInterval.upper_bound - conformalInterval.lower_bound) / 2).toFixed(1)
      : null;

  const isHero = variant === 'hero';
  const isAmberCard = variant === 'amber' || (!isHero && tone === 'moderate');

  return (
    <Card
      variant={isHero ? 'hero' : 'default'}
      className={`${styles.card} ${isHero ? styles.heroCard : styles[tone]} ${
        isAmberCard ? styles.amberBorder : ''
      }`}
      data-testid="score-card"
    >
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>{title}</span>
          {tooltipExplanation && (
            <ScoreTooltip
              title={title}
              explanation={tooltipExplanation}
              formula={tooltipFormula}
            />
          )}
        </div>
        {isHero && trendText ? (
          <span className={styles.heroTrendPill}>
            <TrendingUp size={13} />
            {trendText}
          </span>
        ) : (
          <span className={`${styles.bandPill} ${isHero ? styles.heroBandPill : ''}`}>
            {displayBand}
          </span>
        )}
      </div>

      <div className={styles.bodyRow}>
        <div className={styles.metricBlock}>
          <div className={styles.scoreRow}>
            <span
              className={`${styles.scoreNumber} ${
                size === 'lg' ? styles.scoreNumberHero : ''
              }`}
            >
              {Number.isInteger(numericScore) && maxScore !== 100
                ? numericScore
                : numericScore.toFixed(1)}
            </span>
            {suffix && <span className={styles.suffix}>{suffix}</span>}
          </div>

          {trendText && !isHero && (
            <div className={styles.trendInline}>
              <TrendingUp size={13} />
              <span>{trendText}</span>
            </div>
          )}

          {halfWidth && (
            <div className={styles.conformal}>
              90% CI: ±{halfWidth} [{conformalInterval.lower_bound.toFixed(1)}–
              {conformalInterval.upper_bound.toFixed(1)}]
            </div>
          )}
          {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
        </div>

        {evidenceLabel && (
          <div className={styles.evidenceCorner}>
            <EvidenceBadge label={evidenceLabel} />
          </div>
        )}
      </div>

      {showScaleBar && (
        <div className={styles.scaleWrap}>
          <div className={styles.scaleTrack}>
            <div
              className={styles.scaleFill}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className={styles.scaleLabels}>
            <span>Poor</span>
            <span>Need improvement</span>
            <span>Great</span>
          </div>
        </div>
      )}
    </Card>
  );
}
