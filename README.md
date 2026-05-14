# Project Report Navigation Page

This project is a React/Vite navigation page for reviewing literature about the **Tool-Use Layer in Model-Native Agents**. It follows the structure of the reference Auto Survey report hub: a first-page report dashboard, then clickable report pages with anchored sections for literature review.

Reference materials in this folder:

- `hubwebpage_source_code.pdf`: source reference for the hub page.
- `网页源代码.pdf`: source reference for the report page.
- Example URL: `https://auto-survey.pages.dev/`

## Goal

Build a bilingual research workspace that helps review papers by organizing them into:

`概览` · `全景` · `分类` · `架构` · `技术` · `评估` · `挑战` · `趋势` · `空白` · `讨论` · `附录`

The first implemented report is:

- `Tool-Use Layer in Model-Native Agents`
- Route: `/reports/model-native-agent-tool-use`
- Data source: `src/data/*.json`
- Language switch: `中文 / EN` in the report navigation bar

## Project Structure

```text
.
├── index.html
├── package.json
├── README.md
├── src
│   ├── main.jsx
│   ├── styles.css
│   └── data
│       ├── papers.json
│       ├── report-content.json
│       └── reports.json
├── hubwebpage_source_code.pdf
└── 网页源代码.pdf
```

## Build Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the local URL printed by Vite, usually:

   ```text
   http://127.0.0.1:5173/
   ```

4. Review the hub page.

5. Click `Model-Native Agent Tool-Use Report` to open the detailed literature report.

6. Test the section navigation:

   - `概览`
   - `全景`
   - `分类`
   - `架构`
   - `技术`
   - `评估`
   - `挑战`
   - `趋势`
   - `空白`
   - `讨论`
   - `附录`

7. Build the static production version:

   ```bash
   npm run build
   ```

8. Deploy the generated `dist/` folder to GitHub Pages, Cloudflare Pages, Netlify, or any static hosting service.

## Data Maintenance Workflow

Use JSON as the source of truth.

- Add or edit report cards in `src/data/reports.json`.
- Add papers in `src/data/papers.json`.
- Edit report sections, charts, taxonomy, metrics, challenges, trends, research gaps, and discussion questions in `src/data/report-content.json`.

The paper database now uses research-review fields:

```json
{
  "id": "tau-bench-2025",
  "title": "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
  "year": 2025,
  "venue": "ICLR",
  "status": "peer-reviewed",
  "sourceUrl": "https://...",
  "layer": "Tool-Use Evaluation",
  "category": "stateful-agent-benchmark",
  "inclusion": "core",
  "quality": "top-tier",
  "method": "...",
  "modelNativeRelevance": "..."
}
```

Citation values in `papers.json` are currently approximate seed values for ranking and navigation. Before using the numbers in a paper or formal report, verify them through a source such as Semantic Scholar, OpenAlex, Google Scholar, or publisher metadata.

Recommended update cycle:

1. Add new literature to `papers.json`.
2. Assign each paper a `layer`, `category`, `inclusion`, `quality`, source URL, and model-native relevance note.
3. Keep 2023 papers selective and foundational; expand 2024-2026 papers more aggressively when they contribute to the tool-use layer.
4. Update taxonomy counts in `report-content.json`.
5. Update the evaluation, trend, gap, and appendix sections.
6. Run `npm run dev` and check the page visually.
7. Run `npm run build` before publishing.

Recommended inclusion policy:

- `core`: directly contributes to the model-native tool-use layer, including native tool interfaces, tool orchestration, stateful evaluation, environment/tool execution, safety, or MCP/runtime.
- `secondary`: useful context, adjacent benchmark, infrastructure, data synthesis, baseline, or broader agent evaluation.
- `exclude`: generic LLM-agent papers where tool use is incidental, project notes without research contribution, or benchmarks focused on unrelated agent planning.

## Acceptance Checks

- The hub page renders report cards from `reports.json`.
- Clicking a report opens `/reports/model-native-agent-tool-use`.
- The report language toggle switches major report text between Chinese and English.
- Report section links scroll to the correct anchors.
- Charts render from `papers.json`.
- Tables and collapsible method panels render from structured data.
- The layout works on desktop and mobile without text overlap.
- `npm run build` completes successfully.

## Future Improvements

- Add search and filtering by year, method, benchmark, and research gap.
- Add BibTeX or DOI fields to `papers.json`.
- Add a paper detail drawer for notes, quotes, and reading status.
- Add more report entries for adjacent topics such as automatic survey generation, deep research agents, MCP systems, and agent evaluation.
