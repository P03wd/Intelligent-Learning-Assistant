
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  FileText,
  Code,
  GraduationCap,
  Target,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";

const features = [
  {
    title: "AI Chatbot",
    description: "Ask questions and learn from uploaded materials.",
    icon: MessageSquare,
    link: "/chatbot",
  },
  {
    title: "Learning Materials",
    description: "Upload PDF, DOCX and TXT documents.",
    icon: FileText,
    link: "/documents",
  },
  {
    title: "Coding Assistant",
    description: "Understand, debug and practise programming.",
    icon: Code,
    link: "/coding",
  },
  {
    title: "Personalized Learning",
    description: "Track performance and receive lesson recommendations.",
    icon: GraduationCap,
    link: "/learning",
  },
];

const initialStats = {
  documents: null,
  conversations: null,
  topics: null,
  attempts: null,
  averageScore: null,
};

function Dashboard() {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    setErrors([]);

    const results = await Promise.allSettled([
      api.get("/documents/"),
      api.get("/chat/conversations"),
      api.get("/learning/performance"),
    ]);

    const nextStats = { ...initialStats };
    const nextErrors = [];

    // Uploaded document count
    if (results[0].status === "fulfilled") {
      const documents = results[0].value.data;
      nextStats.documents = Array.isArray(documents)
        ? documents.length
        : 0;
    } else {
      nextErrors.push("Unable to load document statistics.");
    }

    // Chat conversation count
    if (results[1].status === "fulfilled") {
      const conversations =
        results[1].value.data?.conversations || [];

      nextStats.conversations = Array.isArray(conversations)
        ? conversations.length
        : 0;
    } else {
      nextErrors.push("Unable to load conversation statistics.");
    }

    // Personalized learning statistics
    if (results[2].status === "fulfilled") {
      const summary =
        results[2].value.data?.performance_summary || {};

      const records = Object.values(summary);

      nextStats.topics = records.length;

      nextStats.attempts = records.reduce(
        (total, item) => total + (Number(item.attempts) || 0),
        0
      );

      const weightedTotal = records.reduce((total, item) => {
        const attempts = Number(item.attempts) || 0;
        const average = Number(item.average_score);

        if (attempts <= 0 || !Number.isFinite(average)) {
          return total;
        }

        return total + average * attempts;
      }, 0);

      const validAttempts = records.reduce(
        (total, item) => total + (Number(item.attempts) || 0),
        0
      );

      nextStats.averageScore =
        validAttempts > 0
          ? Math.round((weightedTotal / validAttempts) * 10) / 10
          : 0;
    } else {
      nextErrors.push("Unable to load learning statistics.");
    }

    setStats(nextStats);
    setErrors(nextErrors);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  function displayValue(value, suffix = "") {
    if (loading && value === null) {
      return "Loading...";
    }

    if (value === null) {
      return "Unavailable";
    }

    return `${value}${suffix}`;
  }

  const statCards = [
    {
      title: "Uploaded Documents",
      value: displayValue(stats.documents),
      icon: FileText,
    },
    {
      title: "Chat Conversations",
      value: displayValue(stats.conversations),
      icon: MessageSquare,
    },
    {
      title: "Learning Topics",
      value: displayValue(stats.topics),
      icon: Target,
    },
    {
      title: "Total Learning Attempts",
      value: displayValue(stats.attempts),
      icon: TrendingUp,
    },
    {
      title: "Average Learning Score",
      value: displayValue(stats.averageScore, "%"),
      icon: GraduationCap,
    },
  ];

  return (
    <div className="dashboard">
      <h1>Welcome to LearnAI</h1>
      <p>Your AI-powered personalized learning workspace.</p>

      <section
        style={{
          marginTop: "30px",
          marginBottom: "35px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "15px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ margin: 0 }}>Your Learning Overview</h2>

          <button
            type="button"
            onClick={fetchDashboardStats}
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh Statistics"}
          </button>
        </div>

        {errors.length > 0 && (
          <div
            role="alert"
            style={{
              padding: "12px 15px",
              marginBottom: "15px",
              borderRadius: "8px",
              backgroundColor: "#fef2f2",
              color: "#b91c1c",
            }}
          >
            {errors.map((error) => (
              <p key={error} style={{ margin: "4px 0" }}>
                {error}
              </p>
            ))}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "18px",
          }}
        >
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                style={{
                  padding: "22px",
                  borderRadius: "12px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <Icon
                  size={28}
                  color="#2563eb"
                />

                <p
                  style={{
                    margin: "14px 0 8px",
                    color: "#64748b",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  {card.title}
                </p>

                <h2
                  style={{
                    margin: 0,
                    fontSize: "26px",
                    color: "#1e293b",
                    overflowWrap: "anywhere",
                  }}
                >
                  {card.value}
                </h2>
              </div>
            );
          })}
        </div>

        <p
          style={{
            marginTop: "14px",
            fontSize: "13px",
            color: "#64748b",
          }}
        >
          Statistics are based on your saved account data.
          Refresh to load the latest information.
        </p>
      </section>

      <h2>Explore LearnAI</h2>

      <div className="feature-grid">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Link
              to={feature.link}
              className="feature-card"
              key={feature.title}
            >
              <Icon size={30} />
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
              <span>Explore →</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
