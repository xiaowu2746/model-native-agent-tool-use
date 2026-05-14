import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
  Database,
  FileText,
  Filter,
  GitBranch,
  Languages,
  Layers3,
  LibraryBig,
  Network,
  Search,
  Sparkles,
  Target,
  Wrench
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import reports from './data/reports.json';
import papers from './data/papers.json';
import reportContent from './data/report-content.json';
import './styles.css';

const sectionIcons = {
  overview: Sparkles,
  landscape: ChartNoAxesCombined,
  taxonomy: Layers3,
  architecture: Network,
  methods: Wrench,
  evaluation: Target,
  challenges: Filter,
  trends: GitBranch,
  gaps: Search,
  discussion: BrainCircuit,
  appendix: Database
};

const chartColors = ['#5eead4', '#93c5fd', '#fbbf24', '#f472b6', '#a7f3d0', '#c4b5fd'];

const tooltipStyle = {
  background: '#08111f',
  border: '1px solid rgba(148, 163, 184, 0.28)',
  borderRadius: 8,
  color: '#e5e7eb'
};

function t(value, lang) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[lang] || value.en || value.zh || '';
  }
  return value ?? '';
}

function formatDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date));
}

function App() {
  const [activeReportId, setActiveReportId] = useState(() => {
    const match = window.location.pathname.match(/\/reports\/([^/]+)/);
    return match?.[1] || null;
  });

  const activeReport = reports.find((report) => report.id === activeReportId);

  function openReport(reportId) {
    window.history.pushState(null, '', `/reports/${reportId}`);
    setActiveReportId(reportId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openHub() {
    window.history.pushState(null, '', '/');
    setActiveReportId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  React.useEffect(() => {
    const onPopState = () => {
      const match = window.location.pathname.match(/\/reports\/([^/]+)/);
      setActiveReportId(match?.[1] || null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return activeReport ? <ReportPage report={activeReport} onBack={openHub} /> : <HubPage onOpenReport={openReport} />;
}

function HubPage({ onOpenReport }) {
  return (
    <main className="hub-shell">
      <div className="mesh-bg" aria-hidden="true" />
      <section className="hub-hero">
        <div className="hero-kicker">
          <span className="status-dot" />
          Model-Native Agent Literature Workspace
        </div>
        <h1>Dynamic Detection Project Report Hub</h1>
        <p>
          A focused research console for reviewing the tool-use layer in model-native agents:
          papers, taxonomies, benchmarks, risks, and open questions.
        </p>
      </section>

      <section className="hub-toolbar" aria-label="Report summary">
        <MetricBlock value={reports.length} label="reports tracked" />
        <MetricBlock value={papers.length} label="papers indexed" />
        <MetricBlock value="JSON" label="content source" />
      </section>

      <section className="report-grid" aria-label="Available reports">
        {reports.map((report, index) => (
          <button
            className="report-card"
            key={report.id}
            onClick={() => onOpenReport(report.id)}
            style={{ '--delay': `${index * 80}ms` }}
          >
            <span className="report-icon">
              <LibraryBig size={26} />
            </span>
            <span className="report-title">{report.title}</span>
            <span className="report-desc">{report.description}</span>
            <span className="report-meta">
              <span>{report.tags.join(' / ')}</span>
              <span>{formatDate(report.updated)}</span>
            </span>
            <span className="report-open">
              Open report <ArrowRight size={18} />
            </span>
          </button>
        ))}
      </section>
    </main>
  );
}

function ReportPage({ report, onBack }) {
  const [lang, setLang] = useState('zh');
  const content = reportContent[report.id];
  const stats = useMemo(() => {
    const byYear = groupCount(papers, 'year').sort((a, b) => a.year - b.year);
    const byLayer = groupCount(papers, 'layer', 'name');
    const byInclusion = groupCount(papers, 'inclusion', 'name');
    return { byYear, byLayer, byInclusion };
  }, []);

  const corePapers = papers
    .filter((paper) => paper.inclusion === 'core')
    .slice()
    .sort((a, b) => b.citations - a.citations);

  return (
    <main className="report-shell">
      <SectionNav
        sections={content.sections}
        onBack={onBack}
        brand={report.shortTitle}
        lang={lang}
        onToggleLang={() => setLang((value) => (value === 'zh' ? 'en' : 'zh'))}
      />

      <section className="report-hero section-band" id="overview">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={17} /> {lang === 'zh' ? '返回报告大厅' : 'Back to hub'}
        </button>
        <span className="hero-badge">
          <BookOpen size={16} /> {t(content.hero.badge, lang)}
        </span>
        <h1>{t(content.hero.title, lang)}</h1>
        <p>{t(content.hero.subtitle, lang)}</p>
        <div className="stats-grid">
          {content.hero.stats.map((stat) => (
            <StatCard key={t(stat.label, lang)} {...stat} lang={lang} />
          ))}
        </div>
        <div className="research-claim">
          <strong>{lang === 'zh' ? '核心判断：' : 'Core reading:'}</strong> {t(content.hero.claim, lang)}
        </div>
      </section>

      <ReportSection section={content.sections.find((section) => section.id === 'landscape')} lang={lang}>
        <div className="chart-grid">
          <ChartPanel title={lang === 'zh' ? '论文年份分布 / Year Distribution' : 'Year Distribution'}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.byYear}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.18)" />
                <XAxis dataKey="year" stroke="#94a3b8" />
                <YAxis allowDecimals={false} stroke="#94a3b8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#5eead4" />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>
          <ChartPanel title={lang === 'zh' ? '研究层面分布 / Research Layer Distribution' : 'Research Layer Distribution'}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={stats.byLayer} dataKey="value" nameKey="name" innerRadius={56} outerRadius={92}>
                  {stats.byLayer.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>
        <div className="chart-grid">
          <ChartPanel title={lang === 'zh' ? '收录优先级 / Inclusion Priority' : 'Inclusion Priority'}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.byInclusion}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.18)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis allowDecimals={false} stroke="#94a3b8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#93c5fd" />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>
          <div className="database-note">
            <Database size={22} />
            <h3>{lang === 'zh' ? '论文库位置' : 'Paper database'}</h3>
            <p>src/data/papers.json</p>
            <span>
              {lang === 'zh'
                ? '全景表按引用量排序；引用量是初始估计值，正式写作前需要核验。'
                : 'The landscape table is ranked by approximate citations; verify citation counts before formal writing.'}
            </span>
          </div>
        </div>
        <LiteratureTable papers={corePapers} lang={lang} />
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'taxonomy')} lang={lang}>
        <div className="taxonomy-lanes">
          {content.taxonomy.map((group) => (
            <TaxonomyLane key={t(group.name, lang)} group={group} lang={lang} />
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'architecture')} lang={lang}>
        <DataTable
          columns={[lang === 'zh' ? '阶段' : 'Stage', lang === 'zh' ? '技术路线' : 'Technical route', lang === 'zh' ? '代表工作' : 'Representative work', lang === 'zh' ? '论文数' : 'Papers']}
          rows={content.architectureStages.map((stage) => [t(stage.stage, lang), t(stage.technicalRoute, lang), stage.representative, String(stage.paperIds.length)])}
        />
        <h3 className="subsection-title">{lang === 'zh' ? '架构范式演进' : 'Architecture Paradigm Evolution'}</h3>
        <Timeline items={content.architectureEvolution} lang={lang} />
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'methods')} lang={lang}>
        <div className="panel-list">
          {content.methods.map((method) => (
            <CollapsiblePanel key={t(method.title, lang)} title={t(method.title, lang)} caption={t(method.caption, lang)}>
              <PaperMiniTable papers={papers.filter((paper) => method.paperIds.includes(paper.id))} lang={lang} />
            </CollapsiblePanel>
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'evaluation')} lang={lang}>
        <div className="evaluation-method-grid">
          {content.evaluationMethods.map((method) => (
            <EvaluationMethodCard key={t(method.method, lang)} method={method} lang={lang} />
          ))}
        </div>
        <h3 className="subsection-title">{lang === 'zh' ? '基准数据集规模对比' : 'Benchmark Scale Comparison'}</h3>
        <DataTable
          columns={[lang === 'zh' ? '基准数据集' : 'Benchmark', lang === 'zh' ? '规模' : 'Scale', lang === 'zh' ? '评估重点' : 'Focus', lang === 'zh' ? '代表论文' : 'Paper']}
          rows={content.benchmarkScales.map((item) => [item.dataset, item.scale, item.focus, item.paperIds.map((id) => papers.find((paper) => paper.id === id)?.title || id).join(', ')])}
        />
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'challenges')} lang={lang}>
        <DataTable
          columns={[lang === 'zh' ? '挑战' : 'Challenge', lang === 'zh' ? '严重程度' : 'Severity', lang === 'zh' ? '解决进展' : 'Progress', lang === 'zh' ? '关键数据' : 'Key data']}
          rows={content.challengeMatrix.map((item) => [t(item.challenge, lang), t(item.severity, lang), t(item.progress, lang), item.keyData])}
        />
        <h3 className="subsection-title">{lang === 'zh' ? '代表性解决方案' : 'Representative Solutions'}</h3>
        <div className="panel-list">
          {content.challengeSolutions.map((solution) => (
            <CollapsiblePanel key={t(solution.problem, lang)} title={t(solution.problem, lang)} caption={t(solution.solution, lang)}>
              <PaperMiniTable papers={papers.filter((paper) => solution.paperIds.includes(paper.id))} lang={lang} />
            </CollapsiblePanel>
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'trends')} lang={lang}>
        <div className="trend-grid">
          {content.trends.map((trend) => (
            <div className="trend-card" key={t(trend.title, lang)}>
              <GitBranch size={22} />
              <h3>{t(trend.title, lang)}</h3>
              <p>{t(trend.detail, lang)}</p>
              <span>{trend.paper}</span>
            </div>
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'gaps')} lang={lang}>
        <div className="gap-grid">
          {content.gaps.map((gap) => (
            <div className="gap-card" key={t(gap.title, lang)}>
              <h3>{t(gap.title, lang)}</h3>
              <p>{t(gap.current, lang)}</p>
              <strong>{t(gap.opportunity, lang)}</strong>
            </div>
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'discussion')} lang={lang}>
        <div className="discussion-grid">
          {content.discussion.map((question, index) => (
            <div className="discussion-card" key={t(question, lang)}>
              <span>Q{index + 1}</span>
              <p>{t(question, lang)}</p>
            </div>
          ))}
        </div>
      </ReportSection>

      <ReportSection section={content.sections.find((section) => section.id === 'appendix')} lang={lang}>
        <DataTable
          columns={[lang === 'zh' ? '指标' : 'Metric', lang === 'zh' ? '数值' : 'Value', lang === 'zh' ? '来源' : 'Source']}
          rows={content.appendix.map((row) => [t(row.metric, lang), row.value, row.source])}
        />
      </ReportSection>

      <footer className="footer">
        {report.title} · {lang === 'zh' ? '数据源：结构化 JSON' : 'Data source: structured JSON'} · {lang === 'zh' ? '最后更新' : 'Last updated'} {formatDate(report.updated)}
      </footer>
    </main>
  );
}

function MetricBlock({ value, label }) {
  return (
    <div>
      <span className="toolbar-value">{value}</span>
      <span className="toolbar-label">{label}</span>
    </div>
  );
}

function groupCount(items, key, outputKey = key) {
  return Object.values(
    items.reduce((acc, item) => {
      const value = item[key];
      acc[value] ||= { [outputKey]: value, count: 0, value: 0 };
      acc[value].count += 1;
      acc[value].value += 1;
      return acc;
    }, {})
  );
}

function SectionNav({ sections, onBack, brand, lang, onToggleLang }) {
  return (
    <nav className="section-nav" aria-label="Report sections">
      <button onClick={onBack} className="brand-button">
        {brand}
      </button>
      <div className="nav-scroll">
        {sections.map((section) => {
          const Icon = sectionIcons[section.id] || FileText;
          return (
            <a href={`#${section.id}`} key={section.id}>
              <Icon size={15} />
              {t(section.label, lang)}
            </a>
          );
        })}
      </div>
      <button className="language-toggle" onClick={onToggleLang} aria-label="Toggle language">
        <Languages size={16} />
        <span className={lang === 'zh' ? 'active' : ''}>中文</span>
        <span>/</span>
        <span className={lang === 'en' ? 'active' : ''}>EN</span>
      </button>
    </nav>
  );
}

function ReportSection({ section, children, lang }) {
  return (
    <section className="section-band" id={section.id}>
      <div className="section-heading">
        <span>{section.number}</span>
        <div>
          <h2>{t(section.title, lang)}</h2>
          <p>{t(section.description, lang)}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function StatCard({ value, label, detail, tone, lang }) {
  return (
    <div className="stat-card">
      <div className={`stat-value ${tone}`}>{value}</div>
      <div className="stat-label">{t(label, lang)}</div>
      <div className="stat-detail">{t(detail, lang)}</div>
    </div>
  );
}

function ChartPanel({ title, children }) {
  return (
    <div className="chart-panel">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function LiteratureTable({ papers, lang }) {
  return (
    <div className="paper-table">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Paper</th>
            <th>{lang === 'zh' ? '年份' : 'Year'}</th>
            <th>Venue</th>
            <th>{lang === 'zh' ? '引用量' : 'Citations'}</th>
            <th>{lang === 'zh' ? '层面' : 'Layer'}</th>
            <th>{lang === 'zh' ? '优先级' : 'Priority'}</th>
          </tr>
        </thead>
        <tbody>
          {papers.map((paper, index) => (
            <tr key={paper.id}>
              <td>{index + 1}</td>
              <td>
                <a className="paper-link" href={paper.sourceUrl} target="_blank" rel="noreferrer">
                  {paper.title}
                </a>
              </td>
              <td>{paper.year}</td>
              <td>{paper.venue}</td>
              <td>
                <span className="cite-count">{paper.citations}</span>
              </td>
              <td>
                <span className="type-pill">{paper.layer}</span>
              </td>
              <td>{paper.inclusion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaperMiniTable({ papers, lang }) {
  return (
    <div className="paper-table compact">
      <table>
        <thead>
          <tr>
            <th>Paper</th>
            <th>{lang === 'zh' ? '年份' : 'Year'}</th>
            <th>Venue</th>
            <th>{lang === 'zh' ? '引用量' : 'Citations'}</th>
          </tr>
        </thead>
        <tbody>
          {papers.map((paper) => (
            <tr key={paper.id}>
              <td>
                <a className="paper-link" href={paper.sourceUrl} target="_blank" rel="noreferrer">
                  {paper.title}
                </a>
              </td>
              <td>{paper.year}</td>
              <td>{paper.venue}</td>
              <td>{paper.citations}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TaxonomyLane({ group, lang }) {
  const count = group.children.reduce((sum, child) => sum + child.count, 0);
  return (
    <div className="taxonomy-lane">
      <div className="taxonomy-head">
        <h3>{t(group.name, lang)}</h3>
        <span>{count} papers</span>
      </div>
      <p>{t(group.description, lang)}</p>
      <div className="panel-list">
        {group.children.map((child) => (
          <CollapsiblePanel
            key={child.name}
            title={`${child.name} (${child.count})`}
            caption={lang === 'zh' ? '展开代表论文' : 'Open representative papers'}
          >
            <PaperMiniTable papers={papers.filter((paper) => child.paperIds?.includes(paper.id))} lang={lang} />
          </CollapsiblePanel>
        ))}
      </div>
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <div className="appendix-table">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Timeline({ items, lang }) {
  return (
    <div className="timeline">
      {items.map((item) => (
        <div className="timeline-item" key={item.period}>
          <span>{item.period}</span>
          <h3>{t(item.label, lang)}</h3>
          <p>{t(item.description, lang)}</p>
        </div>
      ))}
    </div>
  );
}

function EvaluationMethodCard({ method, lang }) {
  return (
    <div className="evaluation-method-card">
      <div className="taxonomy-head">
        <h3>{t(method.method, lang)}</h3>
        <span>{method.paperIds.length} papers</span>
      </div>
      <div className="method-pro-con">
        <div>
          <strong>{lang === 'zh' ? '优点' : 'Pros'}</strong>
          <p>{t(method.pros, lang)}</p>
        </div>
        <div>
          <strong>{lang === 'zh' ? '缺点' : 'Cons'}</strong>
          <p>{t(method.cons, lang)}</p>
        </div>
      </div>
      <CollapsiblePanel title={lang === 'zh' ? '相关论文' : 'Related papers'} caption={method.paperIds.join(' / ')}>
        <PaperMiniTable papers={papers.filter((paper) => method.paperIds.includes(paper.id))} lang={lang} />
      </CollapsiblePanel>
    </div>
  );
}

function CollapsiblePanel({ title, caption, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="collapsible">
      <button className="collapsible-header" onClick={() => setOpen((value) => !value)}>
        <span>
          <strong>{title}</strong>
          <small>{caption}</small>
        </span>
        <ArrowRight className={open ? 'rotate' : ''} size={18} />
      </button>
      {open && <div className="collapsible-body">{children}</div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
