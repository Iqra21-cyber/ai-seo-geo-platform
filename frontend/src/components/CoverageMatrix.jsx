/**
 * Sub-Question x Page Semantic Coverage Table (`frontend/src/components/CoverageMatrix.jsx`)
 * Displays green ("Covered"), amber ("Partial"), and red ("Uncovered") score pills for "Your page" and "Competitor".
 */

import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Card, EvidenceBadge } from './ui/index.js';
import styles from './CoverageMatrix.module.css';

function getCellMeta(level) {
  if (level === 'covered') {
    return { cls: styles.covered, Icon: CheckCircle2, label: 'Covered' };
  }
  if (level === 'partial') {
    return { cls: styles.partial, Icon: AlertTriangle, label: 'Partial' };
  }
  return { cls: styles.uncovered, Icon: XCircle, label: 'Uncovered' };
}

export default function CoverageMatrix({
  subQuestions = [],
  matrixCells = [],
  evidenceLabel = 'Simulated',
}) {
  const pagesMap = new Map();
  matrixCells.forEach((cell) => {
    if (!pagesMap.has(cell.page_url)) {
      pagesMap.set(cell.page_url, { url: cell.page_url, isTarget: cell.is_target });
    }
  });
  const pages = Array.from(pagesMap.values());

  return (
    <Card>
      <div className={styles.headerRow}>
        <div>
          <h3 className={styles.title}>Sub-question coverage breakdown</h3>
          <div className={styles.subtitle}>
            Comparing how thoroughly your page answers each user question versus the top competitor
          </div>
        </div>
        <EvidenceBadge label={evidenceLabel} />
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={`${styles.th} ${styles.thQuestion}`}>
                Sub-question
              </th>
              {pages.map((p) => (
                <th key={p.url} className={styles.th}>
                  <div>{p.isTarget ? 'Your page' : 'Competitor'}</div>
                  <div className={styles.thUrl} data-ltr>
                    {p.url.replace(/^https?:\/\//, '')}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {subQuestions.map((sq) => (
              <tr key={sq.question_id} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.questionText}>{sq.text}</div>
                  <div className={styles.questionMeta}>
                    Intent: <span className={styles.intentText}>{sq.intent}</span> · Weight:{' '}
                    <strong>{sq.importance_weight}x</strong>
                  </div>
                </td>
                {pages.map((p) => {
                  const cell = matrixCells.find(
                    (c) => c.sub_question_id === sq.question_id && c.page_url === p.url
                  );
                  if (!cell) {
                    return (
                      <td key={p.url} className={styles.td}>
                        —
                      </td>
                    );
                  }
                  const { cls, Icon, label } = getCellMeta(cell.coverage_level);
                  return (
                    <td key={p.url} className={styles.td}>
                      <span className={`${styles.cellPill} ${cls}`}>
                        <Icon size={13} />
                        <span>{label}</span>
                        <span className={styles.pillScore} data-ltr>
                          ({Number(cell.similarity_score).toFixed(2)})
                        </span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
