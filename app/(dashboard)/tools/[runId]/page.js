"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toolsService } from "@/services/tools.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const TOOL_LABEL = {
  admission_evaluation: "Admission Evaluation",
  university_matchmaker: "University Matchmaker",
  essay_review: "Essay Review",
};

function JsonBlock({ data }) {
  if (data == null) return <p className={s.empty}>No data</p>;
  return <pre className={s.code}>{JSON.stringify(data, null, 2)}</pre>;
}

// kept for compatibility but unused after tabs took over

function AdmissionOutput({ output }) {
  if (!output) return <p className={s.empty}>No output</p>;
  return (
    <div className={s.outputStack}>
      <div className={s.outputRow}>
        <div className={s.outputCard}>
          <h4>Fit Score</h4>
          <p className={s.scoreLarge}>{output.score}</p>
        </div>
        <div className={s.outputCard}>
          <h4>Summary</h4>
          <p>{output.summary}</p>
        </div>
      </div>
      <div className={s.outputRow}>
        <div className={s.outputCard}>
          <h4>Strengths</h4>
          <ul>
            {(output.strengths || []).map((s2, i) => (
              <li key={i}>{s2}</li>
            ))}
          </ul>
        </div>
        <div className={s.outputCard}>
          <h4>Risks</h4>
          <ul>
            {(output.risks || []).map((s2, i) => (
              <li key={i}>{s2}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className={s.outputCard}>
        <h4>Recommended Programs</h4>
        <ul>
          {(output.recommendedPrograms || []).map((p, i) => (
            <li key={i}>
              <strong>
                {p.program} — {p.country}
              </strong>
              <div className={s.muted}>{p.reason}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.outputCard}>
        <h4>Advice</h4>
        <ul>
          {(output.advice || []).map((s2, i) => (
            <li key={i}>{s2}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function UniversityOutput({ output }) {
  if (!output) return <p className={s.empty}>No output</p>;
  return (
    <div className={s.outputStack}>
      <div className={s.outputCard}>
        <h4>Summary</h4>
        <p>{output.summary}</p>
      </div>
      <div className={s.outputRow}>
        <div className={s.outputCard}>
          <h4>Matches ({(output.universities || []).length})</h4>
          <ol>
            {(output.universities || []).map((uni, i) => (
              <li key={i}>
                <strong>
                  {uni.name} ({uni.country})
                </strong>
                <div className={s.muted}>
                  {uni.program} · {uni.fit}
                </div>
                <div className={s.muted}>{uni.reason}</div>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.outputCard}>
          <h4>Next Steps</h4>
          <ul>
            {(output.nextSteps || []).map((s2, i) => (
              <li key={i}>{s2}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function EssayOutput({ output }) {
  if (!output) return <p className={s.empty}>No output</p>;
  return (
    <div className={s.outputStack}>
      <div className={s.outputRow}>
        <div className={s.outputCard}>
          <h4>Overall</h4>
          <p className={s.scoreLarge}>{output.overallScore}</p>
          <p>
            <strong>{output.overallVerdict}</strong>
          </p>
          {output.admissionsReadiness?.band ? (
            <p className={s.muted}>Band: {output.admissionsReadiness.band}</p>
          ) : null}
        </div>
        <div className={s.outputCard}>
          <h4>{output.documentType || "Essay"} — Readiness</h4>
          <p>{output.admissionsReadiness?.summary}</p>
        </div>
      </div>

      <div className={s.outputRow}>
        <div className={s.outputCard}>
          <h4>Strengths</h4>
          <ul>
            {(output.strengths || []).map((s2, i) => (
              <li key={i}>{s2}</li>
            ))}
          </ul>
        </div>
        <div className={s.outputCard}>
          <h4>Improvement Areas</h4>
          <ul>
            {(output.improvementAreas || []).map((s2, i) => (
              <li key={i}>{s2}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.outputCard}>
        <h4>Priority Fixes</h4>
        {(output.priorityFixes || []).map((p, i) => (
          <div key={i} className={s.fixItem}>
            <span className={s.fixTitle}>
              <span className={s.fixMeta}>{p.priority}</span>
              {p.issue}
            </span>
            <span className={s.fixWhy}>{p.whyItMatters}</span>
            <span className={s.fixAction}>{p.action}</span>
          </div>
        ))}
      </div>

      {output.revisedExcerpt ? (
        <div className={s.outputCard}>
          <h4>Revised Excerpt</h4>
          <blockquote className={s.quote}>{output.revisedExcerpt}</blockquote>
        </div>
      ) : null}
    </div>
  );
}

const renderOutput = (run) => {
  switch (run.tool) {
    case "admission_evaluation":
      return <AdmissionOutput output={run.output} />;
    case "university_matchmaker":
      return <UniversityOutput output={run.output} />;
    case "essay_review":
      return <EssayOutput output={run.output} />;
    default:
      return <JsonBlock data={run.output} />;
  }
};

export default function RunDetailPage() {
  const router = useRouter();
  const params = useParams();
  const runId = params?.runId;
  const { apiFetch } = useApi();
  const [run, setRun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("output");

  useEffect(() => {
    if (!runId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    toolsService(apiFetch)
      .getRun(runId)
      .then((body) => {
        const d = body?.data;
        if (d) setRun(d);
        else setError("Run not found");
      })
      .catch(() => setError("Could not load run"))
      .finally(() => setLoading(false));
  }, [apiFetch, runId]);

  if (loading) return <p className={s.empty}>Loading…</p>;
  if (error) return <p className={s.empty}>{error}</p>;
  if (!run) return <p className={s.empty}>Run not found</p>;

  return (
    <div className={s.page}>
      <div className={s.headerStrip}>
        <button
          className={s.backPill}
          type="button"
          onClick={() => router.push("/tools")}
        >
          ← AI Runs
        </button>
        <span className={s.toolBadge}>{TOOL_LABEL[run.tool] || run.tool}</span>
        <span className={s.headerMeta}>{fmtDateTime(run.created_at)}</span>
        <span className={s.headerDot}>·</span>
        <span className={s.headerMeta}>mode {run.mode || "—"}</span>
        <span className={s.headerDot}>·</span>
        <span className={s.headerMeta}>
          {run.cache_hit ? "cached" : `${run.latency_ms || "?"}ms`}
        </span>
        <span className={s.headerDot}>·</span>
        <span
          className={`${s.statusBadge} ${run.lead_id ? s.statusConverted : s.statusAnon}`}
        >
          {run.lead_id ? "Converted" : "Anonymous"}
        </span>
        {run.visitor_id ? (
          <>
            <span className={s.headerDot}>·</span>
            <span className={s.headerMeta}>
              visitor {run.visitor_id.slice(0, 12)}
            </span>
          </>
        ) : null}
        {run.lead_id ? (
          <>
            <span className={s.headerDot}>·</span>
            <span className={s.headerMeta}>
              lead {run.lead_id.slice(0, 12)}
            </span>
          </>
        ) : null}
      </div>

      <div className={s.tabs}>
        <button
          className={`${s.tab} ${tab === "output" ? s.tabActive : ""}`}
          onClick={() => setTab("output")}
        >
          AI Output
        </button>
        <button
          className={`${s.tab} ${tab === "summary" ? s.tabActive : ""}`}
          onClick={() => setTab("summary")}
        >
          Summary
        </button>
        <button
          className={`${s.tab} ${tab === "input" ? s.tabActive : ""}`}
          onClick={() => setTab("input")}
        >
          Input
        </button>
      </div>

      {tab === "output" ? renderOutput(run) : null}
      {tab === "summary" ? <JsonBlock data={run.summary} /> : null}
      {tab === "input" ? <JsonBlock data={run.input} /> : null}
    </div>
  );
}
