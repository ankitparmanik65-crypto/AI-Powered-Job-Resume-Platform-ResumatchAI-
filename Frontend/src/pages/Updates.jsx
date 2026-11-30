import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Updates = () => {
  const { user, isRecruiter } = useAuth();
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); 
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const { data } = await API.get("/updates");
      if (data.success) {
        setUpdates(data.data || []);
        if (isRefresh) {
          toast.success("Updates refreshed!");
        }
      }
    } catch (error) {
      console.error("Fetch updates error:", error);
      toast.error("Failed to load updates");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchUpdates(true);
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return then.toLocaleDateString();
  };

  const getColorClasses = (color) => {
    const colors = {
      success: { bg: "rgba(16, 185, 129, 0.1)", border: "#10b981" },
      info: { bg: "rgba(59, 130, 246, 0.1)", border: "#3b82f6" },
      warning: { bg: "rgba(245, 158, 11, 0.1)", border: "#f59e0b" },
      accent: { bg: "rgba(79, 195, 247, 0.1)", border: "#4fc3f7" },
      error: { bg: "rgba(239, 68, 68, 0.1)", border: "#ef4444" },
    };
    return colors[color] || colors.info;
  };

  // Filter updates
  const filteredUpdates = updates.filter((update) => {
    if (filter === "all") return true;
    if (filter === "high") return update.priority === "high";
    if (filter === "medium") return update.priority === "medium";
    if (filter === "low") return update.priority === "low";
    return true;
  });

  const highPriorityCount = updates.filter((u) => u.priority === "high").length;

  if (loading) {
    return (
      <div className="updates-page">
        <div className="card">
          <div
            className="skeleton-line skeleton-title"
            style={{ width: "250px" }}
          ></div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            marginTop: "1.5rem",
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card">
              <div
                className="skeleton-line skeleton-title"
                style={{ width: "60%" }}
              ></div>
              <div
                className="skeleton-line skeleton-text"
                style={{ marginTop: "0.75rem" }}
              ></div>
              <div
                className="skeleton-line skeleton-text short"
                style={{ marginTop: "0.5rem" }}
              ></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="updates-page">
      {/* Header */}
      <div className="card">
        <div className="updates-header">
          <div>
            <h1 className="card-title">
              📢 Your Updates & Alerts
              {highPriorityCount > 0 && (
                <span className="updates-badge">{highPriorityCount}</span>
              )}
            </h1>
            <p>
              Personalized updates for your{" "}
              {isRecruiter ? "recruiting" : "job search"} activity
            </p>
          </div>
          <button
            className="btn-secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh"
            style={{
              opacity: refreshing ? 0.7 : 1,
              cursor: refreshing ? "not-allowed" : "pointer",
            }}
          >
            {refreshing ? "⏳ Refreshing..." : "🔄 Refresh"}
          </button>
        </div>

        {/* Filter Tabs */}
        {updates.length > 0 && (
          <div className="updates-filters">
            <button
              className={`filter-chip ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All ({updates.length})
            </button>
            <button
              className={`filter-chip ${filter === "high" ? "active" : ""}`}
              onClick={() => setFilter("high")}
            >
              🔴 High Priority (
              {updates.filter((u) => u.priority === "high").length})
            </button>
            <button
              className={`filter-chip ${filter === "medium" ? "active" : ""}`}
              onClick={() => setFilter("medium")}
            >
              🟡 Medium ({updates.filter((u) => u.priority === "medium").length})
            </button>
            <button
              className={`filter-chip ${filter === "low" ? "active" : ""}`}
              onClick={() => setFilter("low")}
            >
              🟢 Low ({updates.filter((u) => u.priority === "low").length})
            </button>
          </div>
        )}
      </div>

      {/* Updates List */}
      {filteredUpdates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎉</div>
          <h2 className="empty-title">You're all caught up!</h2>
          <p className="empty-description">
            No new updates right now. Check back later for personalized alerts.
          </p>
        </div>
      ) : (
        <div className="updates-list">
          {filteredUpdates.map((update, idx) => {
            const colorClasses = getColorClasses(update.color);

            return (
              <div
                key={idx}
                className="update-card"
                style={{
                  borderLeft: `4px solid ${colorClasses.border}`,
                  background: colorClasses.bg,
                }}
              >
                <div className="update-icon">{update.icon}</div>

                <div className="update-content">
                  <div className="update-top">
                    <h3 className="update-title">{update.title}</h3>
                    {update.priority === "high" && (
                      <span className="priority-badge high">High</span>
                    )}
                  </div>
                  <p className="update-message">{update.message}</p>
                  <div className="update-footer">
                    <span className="update-time">
                      ⏰ {formatTimeAgo(update.timestamp)}
                    </span>
                    {update.link && (
                      <Link to={update.link} className="update-action">
                        {update.actionText || "View"} →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Updates;