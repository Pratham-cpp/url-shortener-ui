"use client";

import { useState } from "react";
import { api, ApiError, type Answer } from "@/lib/api";

const EXAMPLES = ["What are my 5 most clicked links?", "Clicks per day in the last 7 days", "Which countries do my clicks come from?"];

export default function AskPage() {
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(await api<Answer>("/analytics/ask", { method: "POST", body: JSON.stringify({ question }) }));
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, "unknown", "Something went wrong"));
    } finally {
      setBusy(false);
    }
  }

  const sql = answer?.sql ?? error?.sql;

  return (
    <>
      <h1>Ask about your links</h1>
      <form onSubmit={submit} className="row">
        <label>
          Question
          <input value={question} onChange={(e) => setQuestion(e.target.value)} required maxLength={500} placeholder={EXAMPLES[0]} />
        </label>
        <button disabled={busy}>{busy ? "Thinking…" : "Ask"}</button>
      </form>
      <p className="muted">
        A language model turns your question into a database query, so check the query before you rely on the answer.
      </p>
      <p className="muted">
        Your question is sent to Google Gemini&apos;s free plan. Google may use it to improve its products, and people may read it,
        so leave out personal information. Not offered to users in the European Economic Area, Switzerland or the United Kingdom.
      </p>
      <div className="row">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" className="quiet" onClick={() => setQuestion(example)}>{example}</button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error.message}</p>}
      {answer && <Results answer={answer} />}
      {sql && (
        <>
          <h2>{answer ? "Query" : "Query that was not run"}</h2>
          <pre>{sql}</pre>
        </>
      )}
    </>
  );
}

function Results({ answer }: { answer: Answer }) {
  return (
    <section aria-live="polite">
      <h2>Answer</h2>
      {answer.rows.length === 0 ? (
        <p className="muted">The query found nothing.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr>{answer.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
            <tbody>
              {answer.rows.map((row, i) => (
                <tr key={i}>{row.map((value, j) => <td key={j}>{value === null ? "–" : String(value)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
