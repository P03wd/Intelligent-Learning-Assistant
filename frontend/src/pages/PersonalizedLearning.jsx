
import { useState, useEffect } from "react";
import api from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function PersonalizedLearning() {
  const [topic, setTopic] = useState("");
  const [score, setScore] = useState("");
  const [totalQuestions, setTotalQuestions] = useState("");
  const [performance, setPerformance] = useState(null);
  const [savedPerformance, setSavedPerformance] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [level, setLevel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [practiceLanguage, setPracticeLanguage] = useState("python");
  const [practiceResult, setPracticeResult] = useState(null);
  const [practiceLoading, setPracticeLoading] = useState("");

  useEffect(() => {
    loadSavedPerformance();
    loadRecommendations();
  }, []);

  async function loadSavedPerformance() {
    try {
      const result = await api.get("/learning/performance");
      const summary = result.data.performance_summary || {};

      const records = Object.entries(summary).map(([topic, data]) => ({
        topic,
        average_score: data.average_score,
        attempts: data.attempts,
      }));

      setSavedPerformance(records);
    } catch {
      setError("Unable to load saved performance.");
    }
  }

  async function loadRecommendations() {
    try {
      const result = await api.get("/learning/recommendations");
      setRecommendations(result.data.recommendations || []);
    } catch {
      setError("Unable to load recommendations.");
    }
  }
async function deleteTopic(topicToDelete) {
  const confirmed = window.confirm(
    `Delete all saved performance records for "${topicToDelete}"?`
  );

  if (!confirmed) return;

  setError("");

  try {
    await api.delete(
      `/learning/performance/${encodeURIComponent(topicToDelete)}`
    );

    await loadSavedPerformance();
    await loadRecommendations();

    setPracticeResult((current) =>
      current?.topic?.trim().toLowerCase() ===
      topicToDelete.trim().toLowerCase()
        ? null
        : current
    );

    setLevel(null);
    setPerformance((current) =>
      current?.topic?.trim().toLowerCase() ===
      topicToDelete.trim().toLowerCase()
        ? null
        : current
    );
  } catch (err) {
    setError(
      err.response?.data?.detail || "Unable to delete topic performance."
    );
  }
}
  async function recordPerformance(event) {
  event.preventDefault();
  setError("");
  setLevel(null);
  setPracticeResult(null);

  const scoreValue = Number(score);
  const totalValue = Number(totalQuestions);

  if (
    !Number.isInteger(scoreValue) ||
    !Number.isInteger(totalValue) ||
    scoreValue < 1 ||
    scoreValue > 10 ||
    totalValue < 1 ||
    totalValue > 10 ||
    scoreValue > totalValue
  ) {
    setError(
      "Score and Total Questions must be between 1 and 10. Score cannot exceed Total Questions."
    );
    return;
  }

  setLoading(true);

  try {
    const result = await api.post("/learning/performance", {
      topic,
      score: scoreValue,
      total_questions: totalValue,
    });

    setPerformance(result.data.performance);

    await loadSavedPerformance();
    await loadRecommendations();
  } catch (err) {
    setError(
      err.response?.data?.detail || "Unable to record performance."
    );
}
 finally {
      setLoading(false);
    }
  }

  async function checkLevel() {
  if (!performance) return;

  setError("");

  try {
    const savedTopic = savedPerformance.find(
      (item) =>
        item.topic.trim().toLowerCase() ===
        performance.topic.trim().toLowerCase()
    );

    const averageScore =
      savedTopic?.average_score ?? performance.percentage;

    const result = await api.post("/learning/adaptive-level", {
      topic: performance.topic,
      average_score: averageScore,
    });

    setLevel(result.data.learning_adaptation);
  } catch (err) {
    setError(
      err.response?.data?.detail || "Unable to determine learning level."
    );
  }
}

  async function generatePracticeQuestions(selectedTopic) {
    setPracticeLoading(selectedTopic);
    setPracticeResult(null);
    setError("");

    try {
      const result = await api.post("/learning/practice-questions", {
        topic: selectedTopic,
        language: practiceLanguage,
      });

      setPracticeResult(result.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate practice questions."
      );
    } finally {
      setPracticeLoading("");
    }
  }
function DeleteIcon({ topic }) {
  return (
    <button
      type="button"
      onClick={() => deleteTopic(topic)}
      title={`Delete ${topic}`}
      aria-label={`Delete ${topic}`}
      style={{
        background: "transparent",
        border: "none",
        color: "#e53935",
        cursor: "pointer",
        padding: "4px 7px",
        marginLeft: "8px",
        verticalAlign: "middle",
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.color = "#b71c1c";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.color = "#e53935";
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5" />
        <path d="M14 11v5" />
      </svg>
    </button>
  );
}
  return (
    <div className="learning-page">
      <h1>Personalized Learning</h1>
      <p>Track your performance and discover lessons to improve weak topics.</p>

      <form onSubmit={recordPerformance} className="learning-form">
        <label>Topic</label>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Example: Python Loops"
          required
        />

        <label>Score (1–10)</label>
<input
  type="number"
  min="1"
  max="10"
  step="1"
  value={score}
  onChange={(e) => setScore(e.target.value)}
  required
/>

<label>Total Questions (1–10)</label>
<input
  type="number"
  min="1"
  max="10"
  step="1"
  value={totalQuestions}
  onChange={(e) => setTotalQuestions(e.target.value)}
  required
/>

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Performance"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {performance && (
        <div className="learning-result">
          <h2>Performance Recorded</h2>
          <p>Topic: {performance.topic}</p>
          <p>
            Score: {performance.score}/{performance.total_questions}
          </p>
          <p>Percentage: {performance.percentage}%</p>

<button type="button" onClick={checkLevel}>
  Check Learning Level
</button>        </div>
      )}

      {level && (
        <div className="learning-result">
          <h2>Adaptive Learning Level</h2>
          <p><strong>Topic:</strong> {level.topic}</p>
          <p><strong>Average Score:</strong> {level.average_score}%</p>
          <p>
            <strong>Learning Level:</strong>{" "}
            {level.learning_level?.toUpperCase()}
          </p>
          <p>
            <strong>Learning Instructions:</strong>
            <br />
            {level.instructions}
          </p>
        </div>
      )}

      <div className="learning-result">
        <h2>Saved Performance History</h2>

        {savedPerformance.length > 0 ? (
          savedPerformance.map((item) => (
            <div key={item.topic}>
              <p>
  <strong>Topic:</strong> {item.topic}
  <DeleteIcon topic={item.topic} />
</p>
              <p><strong>Average Score:</strong> {item.average_score}%</p>
              <p><strong>Attempts:</strong> {item.attempts}</p>
              <hr />
            </div>
          ))
        ) : (
          <p>No performance records saved yet.</p>
        )}
      </div>

      {recommendations.length > 0 && (
        <div className="learning-result">
          <h2>Recommended Lessons</h2>

          {recommendations.map((item, index) => (
            <div key={item.topic || index}>
              <h3>
  {item.topic}
</h3>
              <p>Average Score: {item.average_score}%</p>

              <ul>
                {(item.recommended_lessons || []).map((lesson, lessonIndex) => (
                  <li key={lessonIndex}>{lesson}</li>
                ))}
              </ul>

<button
  type="button"
  onClick={() => generatePracticeQuestions(item.topic)}
                disabled={practiceLoading !== ""}
              >
                {practiceLoading === item.topic
                  ? "Generating..."
                  : "Generate Practice Questions"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Practice language selection - independent of recommendations */}
      <div className="learning-result">
        <h2>Practice Language</h2>
        <select
          value={practiceLanguage}
          onChange={(e) => setPracticeLanguage(e.target.value)}
        >
          <option value="python">Python</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="sql">SQL</option>
        </select>
      </div>

      {/* Independent practice generation section */}
      <div className="learning-result">
        <h2>Generate Practice Questions</h2>
        <p>Select a topic from your saved performance history.</p>

        {savedPerformance.length > 0 ? (
          savedPerformance.map((item) => (
            <div key={item.topic}>
              <p>
  <strong>Topic:</strong> {item.topic}
</p>
              <p><strong>Average Score:</strong> {item.average_score}%</p>

              <button
  type="button"
  onClick={() => generatePracticeQuestions(item.topic)}
                disabled={practiceLoading !== ""}
              >
                {practiceLoading === item.topic
                  ? "Generating..."
                  : `Generate Questions for ${item.topic}`}
              </button>
            </div>
          ))
        ) : (
          <p>Record your performance first to generate practice questions.</p>
        )}
      </div>

      {practiceResult && (
        <div className="learning-result">
          <h2>Personalized Practice Questions</h2>
          <p><strong>Topic:</strong> {practiceResult.topic}</p>
          <p><strong>Learning Level:</strong> {practiceResult.learning_level}</p>
          <p><strong>Average Score:</strong> {practiceResult.average_score}%</p>
<div className="practice-markdown">
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      h1: ({ children }) => (
        <h1 style={{
          marginTop: "28px",
          marginBottom: "16px",
          fontSize: "25px",
          borderBottom: "2px solid #dbe3ed",
          paddingBottom: "10px"
        }}>
          {children}
        </h1>
      ),

      h2: ({ children }) => (
        <h2 style={{
          marginTop: "28px",
          marginBottom: "14px",
          fontSize: "22px"
        }}>
          {children}
        </h2>
      ),

      h3: ({ children }) => (
        <h3 style={{
          marginTop: "32px",
          marginBottom: "16px",
          padding: "12px 14px",
          background: "#eef2f7",
          borderLeft: "4px solid #4169a1",
          borderRadius: "5px",
          fontSize: "19px"
        }}>
          {children}
        </h3>
      ),

      p: ({ children }) => (
        <p style={{
          margin: "12px 0",
          lineHeight: 1.8,
          fontSize: "15px"
        }}>
          {children}
        </p>
      ),

      strong: ({ children }) => (
        <strong style={{ fontWeight: 700 }}>
          {children}
        </strong>
      ),

      em: ({ children }) => (
        <em style={{ fontStyle: "italic" }}>
          {children}
        </em>
      ),

      pre: ({ children }) => (
        <pre style={{
          background: "#172033",
          color: "#f1f5f9",
          padding: "18px",
          borderRadius: "8px",
          overflowX: "auto",
          margin: "16px 0 22px",
          lineHeight: 1.7,
          fontSize: "14px",
          whiteSpace: "pre"
        }}>
          {children}
        </pre>
      ),

      code: ({ children }) => (
        <code style={{
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: "0.92em"
        }}>
          {children}
        </code>
      ),

      ul: ({ children }) => (
        <ul style={{
          paddingLeft: "26px",
          margin: "12px 0",
          lineHeight: 1.8
        }}>
          {children}
        </ul>
      ),

      ol: ({ children }) => (
        <ol style={{
          paddingLeft: "26px",
          margin: "12px 0",
          lineHeight: 1.8
        }}>
          {children}
        </ol>
      ),

      li: ({ children }) => (
        <li style={{ marginBottom: "7px" }}>
          {children}
        </li>
      ),

      blockquote: ({ children }) => (
        <blockquote style={{
          borderLeft: "4px solid #94a3b8",
          margin: "16px 0",
          padding: "8px 16px",
          background: "#f1f5f9",
          borderRadius: "4px"
        }}>
          {children}
        </blockquote>
      ),

      hr: () => (
        <hr style={{
          border: 0,
          borderTop: "1px solid #dbe3ed",
          margin: "28px 0"
        }} />
      ),

      table: ({ children }) => (
        <div style={{ overflowX: "auto", margin: "16px 0" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse"
          }}>
            {children}
          </table>
        </div>
      ),

      th: ({ children }) => (
        <th style={{
          padding: "10px",
          border: "1px solid #cbd5e1",
          background: "#eef2f7",
          textAlign: "left"
        }}>
          {children}
        </th>
      ),

      td: ({ children }) => (
        <td style={{
          padding: "10px",
          border: "1px solid #cbd5e1"
        }}>
          {children}
        </td>
      )
    }}
  >
    {practiceResult.practice_questions}
  </ReactMarkdown>
</div>

        </div>
      )}
    </div>
  );
}

export default PersonalizedLearning;
