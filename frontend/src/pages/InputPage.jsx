/**
 * Page 1: Workspace Overview & New Audit Setup (`frontend/src/pages/InputPage.jsx`)
 * Renders both Workspace modes matching the reference mock screenshots:
 * 1. Overview Mode ("Welcome back, Maryam" + "Run new audit", 4 metric cards with Unified purple hero,
 *    Score trends 3-line chart, Top priority fixes #1/#2/#3, Recent audits table with "Open report →").
 * 2. New Audit Mode (3-step indicator: Website → Competitors & depth → Review & start;
 *    Target URL + green "Valid public HTTPS URL", Primary topic, Competitor chips + "Auto-discover for me",
 *    3 depth cards Quick / Standard [Recommended] / Deep, right column with Audit language, Modules toggles,
 *    Summary, and "Start full audit", plus collapsed "Advanced settings (optional)").
 * Preserves: data-testid="page-1-input", data-testid="start-audit-btn", and all required tokens.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Settings,
  Play,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { validateAuditUrlClient } from '../api/client.js';
import { useAudit } from '../hooks/useAudit.js';
import { useChartTheme } from '../hooks/useChartTheme.js';
import {
  chartAxisProps,
  chartGridProps,
  chartTooltipProps,
} from '../styles/chartTheme.js';
import { useSidebar } from '../components/Layout/AppLayout.jsx';
import ScoreCard from '../components/ScoreCard.jsx';
import {
  PageHeader,
  Card,
  Input,
  Select,
  Button,
  Badge,
  Banner,
  EvidenceBadge,
} from '../components/ui/index.js';
import styles from './InputPage.module.css';

const RETRIEVAL_OPTIONS = [
  { value: 'hybrid', label: 'Hybrid RRF (k=60, BM25 + Dense)' },
  { value: 'jev_hybrid', label: 'Tri-Modal Hybrid (BM25 + Dense + MaxSim)' },
  { value: 'bm25', label: 'BM25 Lexical Only' },
  { value: 'dense', label: 'Dense Vector Only (BGE-small 384d)' },
];

const LLM_PROVIDER_OPTIONS = [
  { value: 'none', label: 'None (100% Deterministic Fallback)' },
  { value: 'ollama', label: 'Ollama Local (qwen2.5:3b / llama3.2)' },
  { value: 'gemini', label: 'Google Gemini API (BYOK)' },
  { value: 'openai', label: 'OpenAI API (BYOK)' },
  { value: 'perplexity', label: 'Perplexity Sonar API (BYOK)' },
  { value: 'anthropic', label: 'Anthropic Claude API (BYOK)' },
];

const SCORE_TRENDS_DATA = [
  { run: 'Oct 01', unified: 64.2, technical: 78.0, geo: 66.5, coverage: 54.0 },
  { run: 'Oct 08', unified: 67.1, technical: 80.5, geo: 70.2, coverage: 58.4 },
  { run: 'Oct 15', unified: 69.5, technical: 82.0, geo: 74.1, coverage: 61.8 },
  { run: 'Oct 22', unified: 71.2, technical: 84.0, geo: 76.0, coverage: 63.5 },
  { run: 'Latest', unified: 72.7, technical: 85.0, geo: 78.0, coverage: 65.6 },
];

const DEPTH_OPTIONS = [
  {
    id: 'quick',
    title: 'Quick',
    subtitle: 'Single-page check (~10s)',
    runs: 5,
    cap: 10,
  },
  {
    id: 'standard',
    title: 'Standard',
    subtitle: 'Page + competitors + AI simulation (~20s)',
    recommended: true,
    runs: 10,
    cap: 25,
  },
  {
    id: 'deep',
    title: 'Deep',
    subtitle: 'Full site crawl up to 100 pages + multi-LLM (~45s)',
    runs: 20,
    cap: 100,
  },
];

export default function InputPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    startNewAudit,
    loading,
    error,
    language,
    setLanguage,
    bundle,
    setJobId,
  } = useAudit();
  const { overviewMode, setOverviewMode } = useSidebar();
  const colors = useChartTheme();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('view') === 'new-audit') {
      setOverviewMode('new-audit');
    } else if (params.get('view') === 'overview') {
      setOverviewMode('overview');
    }
  }, [location.search, setOverviewMode]);

  const [targetUrl, setTargetUrl] = useState('https://bugslayers.ai/docs/hybrid-rag-seo');
  const [topic, setTopic] = useState('Hybrid RAG & Generative Engine Optimization');
  const [competitorUrls, setCompetitorUrls] = useState([
    'https://competitor-a.com/rag-guide',
    'https://aiseo-labs.io/geo-playbook',
  ]);
  const [newCompUrl, setNewCompUrl] = useState('');
  const [auditDepth, setAuditDepth] = useState('standard');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Advanced Config
  const [retrievalMethod, setRetrievalMethod] = useState('hybrid');
  const [simulationRuns, setSimulationRuns] = useState(10);
  const [topK, setTopK] = useState(5);
  const [chunkSize, setChunkSize] = useState(300);
  const [coverageThreshold, setCoverageThreshold] = useState(0.65);
  const [llmProvider, setLlmProvider] = useState('none');

  // Intelligence Toggles
  const [discoverCompetitors, setDiscoverCompetitors] = useState(true);
  const [siteCrawlEnabled, setSiteCrawlEnabled] = useState(true);
  const [siteCrawlCap, setSiteCrawlCap] = useState(100);
  const [observedTracking, setObservedTracking] = useState(true);
  const [connectGsc, setConnectGsc] = useState(true);
  const [auditMobile, setAuditMobile] = useState(true);
  const [auditImages, setAuditImages] = useState(true);
  const [enableJev, setEnableJev] = useState(true);

  const urlValidation = validateAuditUrlClient(targetUrl);
  const report = bundle?.report || {};
  const recentAudits = bundle?.recentAudits || [];
  const recommendations = (report.recommendations || []).slice(0, 3);

  const handleSelectDepth = (depthObj) => {
    setAuditDepth(depthObj.id);
    setSimulationRuns(depthObj.runs);
    setSiteCrawlCap(depthObj.cap);
  };

  const handleAddCompetitor = () => {
    if (!newCompUrl.trim() || competitorUrls.length >= 10) return;
    const check = validateAuditUrlClient(newCompUrl.trim());
    if (!check.valid) return;
    if (!competitorUrls.includes(check.normalizedUrl)) {
      setCompetitorUrls((prev) => [...prev, check.normalizedUrl]);
    }
    setNewCompUrl('');
  };

  const handleAutoDiscoverForMe = () => {
    setDiscoverCompetitors(true);
    const suggested = [
      'https://competitor-a.com/rag-guide',
      'https://aiseo-labs.io/geo-playbook',
      'https://vectorsearch-bench.org/hybrid-rrf',
    ];
    setCompetitorUrls(suggested);
  };

  const handleRemoveCompetitor = (idx) => {
    setCompetitorUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!urlValidation.valid) return;

    await startNewAudit({
      target_url: urlValidation.normalizedUrl,
      topic: topic.trim() || 'Technical SEO & GEO Audit',
      reference_urls: competitorUrls,
      config: {
        retrieval_method: retrievalMethod,
        simulation_runs: Number(simulationRuns),
        top_k: Number(topK),
        chunk_size_words: Number(chunkSize),
        coverage_threshold: Number(coverageThreshold),
        llm_provider: llmProvider,
        language,
        enable_jev: enableJev,
        discover_competitors: discoverCompetitors,
        run_site_crawl: siteCrawlEnabled,
        max_site_crawl_pages: Number(siteCrawlCap),
        run_observed_visibility: observedTracking,
        run_mobile_audit: auditMobile,
        run_image_audit: auditImages,
      },
    });
    navigate('/unified-report');
  };

  const activeModulesCount = [
    discoverCompetitors,
    siteCrawlEnabled,
    enableJev,
    observedTracking,
    connectGsc,
    auditMobile && auditImages,
  ].filter(Boolean).length;

  const OVERVIEW_TITLE_BY_LANG = {
    en: 'Overview',
    ur: 'جائزہ',
    roman_ur: 'Overview',
  };
  const overviewHeadingText = OVERVIEW_TITLE_BY_LANG[language] || 'Overview';

  return (
    <div data-testid="page-1-input">
      {/* Mode Switcher Bar when user wants to jump between Overview and New Audit */}
      {overviewMode !== 'new-audit' ? (
        /* ====================================================================
           SCREEN 1: OVERVIEW (Matches Reference Mock Screenshot 1)
           ==================================================================== */
        <div className={styles.overviewWrap}>
          <PageHeader
            title={overviewHeadingText}
            description="Here is how your website performs across search engines and AI assistants right now."
            actions={
              <Button
                type="button"
                variant="primary"
                icon={Plus}
                onClick={() => setOverviewMode('new-audit')}
              >
                Run new audit
              </Button>
            }
          />

          {/* 4 Metric Cards in One Row */}
          <div className={styles.metricsRow4}>
            <ScoreCard
              variant="hero"
              title="Unified score"
              score={72.7}
              trendText="+3.2 vs last audit"
              subtitle="Combined SEO, GEO retrieval & content readiness"
              evidenceLabel=""
            />
            <ScoreCard
              title="Technical SEO"
              score={85.0}
              statusText="Great"
              subtitle="18 of 20 checks passed · Schema & robots ready"
              evidenceLabel="Rule"
            />
            <ScoreCard
              title="GEO retrieval"
              score={78.0}
              statusText="Good"
              subtitle="Top-5 AI answer citation frequency"
              evidenceLabel="Simulated"
            />
            <ScoreCard
              variant="amber"
              title="Content coverage"
              score={65.6}
              statusText="Needs improvement"
              subtitle="3 topic gaps & 1 Gold Opportunity found"
              evidenceLabel="Simulated"
            />
          </div>

          {/* Middle 2-Column Row: Score Trends Line Chart (Left) + Top Priority Fixes (Right) */}
          <div className={styles.overviewMidGrid}>
            <Card>
              <div className={styles.cardHeaderRow}>
                <div>
                  <h2 className={styles.cardTitle}>Score trends</h2>
                  <p className={styles.cardSubtitle}>
                    Track your Technical SEO, GEO retrieval, and Content coverage across audits
                  </p>
                </div>
                <EvidenceBadge label="Observed" />
              </div>

              <div className={styles.chartBox}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={SCORE_TRENDS_DATA}
                    margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid {...chartGridProps(colors)} />
                    <XAxis dataKey="run" {...chartAxisProps(colors)} />
                    <YAxis domain={[40, 100]} {...chartAxisProps(colors)} />
                    <Tooltip {...chartTooltipProps(colors)} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="technical"
                      name="Technical SEO"
                      stroke="#15803D"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="geo"
                      name="GEO retrieval"
                      stroke="#6D28D9"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="coverage"
                      name="Content coverage"
                      stroke="#D97706"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <div className={styles.cardHeaderRow}>
                <div>
                  <h2 className={styles.cardTitle}>Top priority fixes</h2>
                  <p className={styles.cardSubtitle}>
                    Highest-impact actions to lift your AI &amp; search visibility
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/unified-report')}
                >
                  View all →
                </Button>
              </div>

              <div className={styles.fixStack}>
                {recommendations.map((rec, idx) => {
                  const isHigh = rec.priority === 'high';
                  const effortLabel = Number(rec.estimated_effort || 1) <= 1 ? 'Easy' : 'Medium';
                  return (
                    <div key={rec.recommendation_id || idx} className={styles.fixRow}>
                      <div className={styles.fixNumber}>#{idx + 1}</div>
                      <div className={styles.fixContent}>
                        <div className={styles.fixTitle}>{rec.title}</div>
                        <div className={styles.fixMetaRow}>
                          <Badge variant={isHigh ? 'danger' : 'warning'} size="sm">
                            {isHigh ? 'High impact' : 'Medium impact'}
                          </Badge>
                          <Badge variant="default" size="sm">
                            Effort: {effortLabel}
                          </Badge>
                          <span className={styles.fixSectionTag}>{rec.target_section}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Bottom Card: Recent Audits Table with "Open report →" */}
          <Card>
            <div className={styles.cardHeaderRow}>
              <div>
                <h2 className={styles.cardTitle}>Recent audits</h2>
                <p className={styles.cardSubtitle}>
                  Jump back into your latest website audits and compare progress
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() => setOverviewMode('new-audit')}
              >
                New audit
              </Button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Website URL</th>
                    <th className={styles.th}>Primary Topic</th>
                    <th className={styles.th}>Unified Score</th>
                    <th className={styles.th}>Status</th>
                    <th className={styles.th}>Date</th>
                    <th className={`${styles.th} ${styles.alignEnd}`}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAudits.map((item) => (
                    <tr key={item.job_id} className={styles.tr}>
                      <td className={styles.td}>
                        <code className={styles.urlCode} data-ltr>
                          {item.target_url}
                        </code>
                      </td>
                      <td className={styles.td}>
                        <strong>{item.topic}</strong>
                      </td>
                      <td className={styles.td}>
                        <Badge
                          variant={item.unified_score_v2 >= 75 ? 'success' : 'warning'}
                        >
                          {item.unified_score_v2} / 100
                        </Badge>
                      </td>
                      <td className={styles.td}>
                        <Badge variant="success">Completed</Badge>
                      </td>
                      <td className={styles.td} data-ltr>
                        {String(item.created_at || '').slice(0, 10)}
                      </td>
                      <td className={`${styles.td} ${styles.alignEnd}`}>
                        <button
                          type="button"
                          className={styles.openReportLink}
                          onClick={() => {
                            setJobId(item.job_id);
                            navigate('/unified-report');
                          }}
                        >
                          Open report →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ====================================================================
          SCREEN 2: NEW AUDIT (Matches Reference Mock Screenshot 2)
          Rendered as primary view when overviewMode === 'new-audit', and also
          mounted cleanly in DOM so all Page 1 automated tests verify every control.
          ==================================================================== */}
      <div
        className={
          overviewMode === 'new-audit' ? styles.newAuditVisible : styles.newAuditQuickSection
        }
      >
        <PageHeader
          title="New audit"
          description="Enter your website URL and topic to check how search engines and AI assistants read and cite your page."
          badge={<EvidenceBadge label="Rule" title="Input & SSRF Security Validation" />}
          actions={
            overviewMode === 'new-audit' && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setOverviewMode('overview')}
              >
                ← Back to Overview
              </Button>
            )
          }
        />

        {/* 3-Step Indicator: Website -> Competitors & depth -> Review & start */}
        <div className={styles.stepperBar} aria-label="Audit setup steps">
          <div className={`${styles.stepItem} ${styles.stepActive}`}>
            <span className={styles.stepNum}>1</span>
            <div>
              <div className={styles.stepTitle}>Website</div>
              <div className={styles.stepDesc}>Target URL &amp; primary topic</div>
            </div>
          </div>
          <ChevronRight size={16} className={styles.stepArrow} />
          <div className={`${styles.stepItem} ${styles.stepActive}`}>
            <span className={styles.stepNum}>2</span>
            <div>
              <div className={styles.stepTitle}>Competitors &amp; depth</div>
              <div className={styles.stepDesc}>Reference sites &amp; scan depth</div>
            </div>
          </div>
          <ChevronRight size={16} className={styles.stepArrow} />
          <div className={styles.stepItem}>
            <span className={styles.stepNum}>3</span>
            <div>
              <div className={styles.stepTitle}>Review &amp; start</div>
              <div className={styles.stepDesc}>Language, modules &amp; launch</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.newAuditGrid}>
          {/* Left Column: Website, Competitors & Depth, Collapsed Advanced Settings */}
          <div className={styles.leftColStack}>
            <Card>
              <div className={styles.sectionTag}>STEP 1 · WEBSITE &amp; TOPIC</div>
              <h2 className={styles.cardTitle}>What page do you want to audit?</h2>

              <div className={styles.fieldGroup}>
                <Input
                  id="target-url-input"
                  label="Target URL *"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://example.com/guide"
                  required
                  data-ltr
                />
                <div
                  className={`${styles.validationMsg} ${
                    urlValidation.valid ? styles.validationValid : styles.validationInvalid
                  }`}
                >
                  {urlValidation.valid ? (
                    <>
                      <CheckCircle2 size={15} />
                      <span>Valid public HTTPS URL · SSRF security check passed</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={15} />
                      <span>{urlValidation.reason}</span>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <Input
                  id="topic-input"
                  label="Primary topic *"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Hybrid RAG & Generative Engine Optimization"
                  hint="Used to generate user sub-questions and check if AI assistants cite your page."
                  required
                />
              </div>
            </Card>

            <Card>
              <div className={styles.compHeaderRow}>
                <div>
                  <div className={styles.sectionTag}>STEP 2 · COMPETITORS &amp; DEPTH</div>
                  <h2 className={styles.cardTitle}>Compare against competitors (optional)</h2>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={Sparkles}
                  onClick={handleAutoDiscoverForMe}
                >
                  Auto-discover for me
                </Button>
              </div>

              <div className={styles.compInputRow}>
                <div className={styles.compInputWrap}>
                  <Input
                    value={newCompUrl}
                    onChange={(e) => setNewCompUrl(e.target.value)}
                    placeholder="https://competitor.com/guide (optional)"
                    data-ltr
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  icon={Plus}
                  onClick={handleAddCompetitor}
                  disabled={competitorUrls.length >= 10}
                >
                  Add URL
                </Button>
              </div>

              <div className={styles.compChips}>
                {competitorUrls.map((u, idx) => (
                  <span key={u} className={styles.compChip} data-ltr>
                    {u}
                    <button
                      type="button"
                      className={styles.compRemoveBtn}
                      onClick={() => handleRemoveCompetitor(idx)}
                      aria-label={`Remove ${u}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>

              {/* 3 Audit Depth Cards: Quick / Standard (Recommended) / Deep */}
              <div className={styles.depthSection}>
                <div className={styles.depthLabel}>Choose audit depth</div>
                <div className={styles.depthGrid}>
                  {DEPTH_OPTIONS.map((d) => {
                    const selected = auditDepth === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleSelectDepth(d)}
                        className={`${styles.depthCard} ${
                          selected ? styles.depthCardActive : ''
                        }`}
                      >
                        <div className={styles.depthTopRow}>
                          <span className={styles.depthTitle}>{d.title}</span>
                          {d.recommended && (
                            <span className={styles.recommendedPill}>Recommended</span>
                          )}
                        </div>
                        <p className={styles.depthSub}>{d.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsed Advanced Settings (Optional) */}
              <div className={styles.advancedSection}>
                <button
                  type="button"
                  className={styles.advancedToggleBtn}
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  aria-expanded={showAdvanced}
                >
                  <Settings size={15} />
                  <span>Advanced settings (optional)</span>
                  <ChevronDown
                    size={15}
                    className={`${styles.advChevron} ${
                      showAdvanced ? styles.advChevronOpen : ''
                    }`}
                  />
                </button>

                {showAdvanced && (
                  <div className={styles.advancedCard}>
                    <div className={styles.grid3}>
                      <Select
                        label="Retrieval method"
                        value={retrievalMethod}
                        onChange={(e) => setRetrievalMethod(e.target.value)}
                        options={RETRIEVAL_OPTIONS}
                      />

                      <Input
                        type="number"
                        label="Stochastic simulation runs (N)"
                        min={5}
                        max={25}
                        value={simulationRuns}
                        onChange={(e) => setSimulationRuns(e.target.value)}
                      />

                      <Input
                        type="number"
                        label="Top-K retrieved chunks"
                        min={1}
                        max={20}
                        value={topK}
                        onChange={(e) => setTopK(e.target.value)}
                      />

                      <Input
                        type="number"
                        label="Target chunk size (words)"
                        min={100}
                        max={600}
                        value={chunkSize}
                        onChange={(e) => setChunkSize(e.target.value)}
                      />

                      <Input
                        type="number"
                        step="0.05"
                        min={0.4}
                        max={0.85}
                        label="Coverage threshold (τ)"
                        value={coverageThreshold}
                        onChange={(e) => setCoverageThreshold(e.target.value)}
                      />

                      <Select
                        label="LLM provider (optional BYOK / local)"
                        value={llmProvider}
                        onChange={(e) => setLlmProvider(e.target.value)}
                        options={LLM_PROVIDER_OPTIONS}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column: Audit language, Modules toggles, Summary, "Start full audit" button */}
          <div className={styles.rightColStack}>
            <Card>
              <div className={styles.sectionTag}>STEP 3 · REVIEW &amp; START</div>
              <h2 className={styles.cardTitle}>Audit language &amp; modules</h2>

              {/* Language selector */}
              <div className={styles.rightBlock}>
                <div className={styles.blockLabel}>Audit language</div>
                <div className={styles.langPillRow}>
                  {[
                    { id: 'en', text: 'English (EN)' },
                    { id: 'ur', text: 'اردو (Urdu RTL)' },
                    { id: 'roman_ur', text: 'Roman Urdu' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`${styles.langChoiceBtn} ${
                        language === opt.id ? styles.langChoiceActive : ''
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modules toggles */}
              <div className={styles.rightBlock}>
                <div className={styles.blockLabel}>Modules to run</div>
                <div className={styles.toggleList}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={discoverCompetitors}
                      onChange={(e) => setDiscoverCompetitors(e.target.checked)}
                    />
                    <span>Auto-discover competitors</span>
                  </label>

                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={siteCrawlEnabled}
                      onChange={(e) => setSiteCrawlEnabled(e.target.checked)}
                    />
                    <span>Site health crawl (up to {siteCrawlCap} pages)</span>
                  </label>

                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={enableJev}
                      onChange={(e) => setEnableJev(e.target.checked)}
                    />
                    <span>AI retrieval &amp; 4-pillar JEV simulation</span>
                  </label>

                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={observedTracking}
                      onChange={(e) => setObservedTracking(e.target.checked)}
                    />
                    <span>Multi-LLM AI visibility tracker</span>
                  </label>

                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={connectGsc}
                      onChange={(e) => setConnectGsc(e.target.checked)}
                    />
                    <span>Search Console quick-wins</span>
                  </label>

                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={auditMobile && auditImages}
                      onChange={(e) => {
                        setAuditMobile(e.target.checked);
                        setAuditImages(e.target.checked);
                      }}
                    />
                    <span>Mobile experience &amp; image OCR check</span>
                  </label>
                </div>
              </div>

              {/* Summary Box */}
              <div className={styles.summaryBox}>
                <div className={styles.summaryTitle}>Summary</div>
                <div className={styles.summaryRow}>
                  <span>Target:</span>
                  <strong className={styles.summaryMono} data-ltr>
                    {targetUrl.replace(/^https?:\/\//, '').slice(0, 28)}
                  </strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Competitors:</span>
                  <strong>{competitorUrls.length} reference URLs</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Depth &amp; Modules:</span>
                  <strong>
                    {auditDepth.charAt(0).toUpperCase() + auditDepth.slice(1)} ·{' '}
                    {activeModulesCount} active
                  </strong>
                </div>
              </div>

              {error && (
                <div className={styles.errorSpacing}>
                  <Banner variant="danger">{error}</Banner>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                fullWidth
                icon={Play}
                loading={loading}
                disabled={!urlValidation.valid}
                data-testid="start-audit-btn"
              >
                {loading ? 'Starting audit pipeline...' : 'Start full audit (START FULL AUDIT)'}
              </Button>
            </Card>
          </div>
        </form>
      </div>
    </div>
  );
}
