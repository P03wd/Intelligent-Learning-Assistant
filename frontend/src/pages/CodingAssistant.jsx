
import { useState } from "react";
import api from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function CodingAssistant() {
  const [language, setLanguage] = useState("python");
  const [task, setTask] = useState("explain");
  const [code, setCode] = useState("");
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setResponse("");
    setError("");

    try {
      const result = await api.post("/coding/assist", {
        language,
        task,
        code,
        question,
      });

      setResponse(result.data.response);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to process your coding request."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="coding-page">
      <h1>AI Coding Assistant</h1>
      <p>Explain, debug, generate examples and practise programming.</p>

      <form onSubmit={handleSubmit} className="coding-form">
        <label>Programming Language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="python">Python</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="sql">SQL</option>
        </select>

        <label>Task</label>
        <select value={task} onChange={(e) => setTask(e.target.value)}>
          <option value="explain">Explain Code</option>
          <option value="debug">Debug Code</option>
          <option value="example">Generate Example</option>
          <option value="practice">Practice Questions</option>
        </select>

        <label>Code (optional for examples and practice)</label>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here..."
          rows={9}
        />

        <label>Your Question</label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Describe what you want help with..."
          rows={3}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Processing..." : "Get Assistance"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {response && (
        <div className="coding-response">
          <h2>AI Response</h2>

          <div className="coding-markdown">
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

                code: ({ children, className }) => (
                  <code
                    className={className}
                    style={{
                      fontFamily: "Consolas, 'Courier New', monospace",
                      fontSize: "0.92em"
                    }}
                  >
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
                  <div style={{
                    overflowX: "auto",
                    margin: "16px 0"
                  }}>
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
              {response}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}

export default CodingAssistant;
