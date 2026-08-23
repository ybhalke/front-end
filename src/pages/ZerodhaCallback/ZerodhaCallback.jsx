import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import "./ZerodhaCallback.css";

function ZerodhaCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestToken = params.get("request_token");
    const zerodhaStatus = params.get("status"); // Zerodha sends: success | error

    // Read brokerId from sessionStorage — Zerodha does NOT echo back a state param
    const brokerId = sessionStorage.getItem("zerodha_pending_broker_id");
    // Clear it immediately so it's not reused on refresh
    sessionStorage.removeItem("zerodha_pending_broker_id");

    if (zerodhaStatus && zerodhaStatus !== "success") {
      setStatus("error");
      setMessage("Zerodha authorization was denied or failed. Please try again.");
      return;
    }

    if (!requestToken) {
      setStatus("error");
      setMessage("Invalid callback: missing request_token from Zerodha.");
      return;
    }

    if (!brokerId) {
      setStatus("error");
      setMessage("Session expired or broker not identified. Please go back and try connecting again.");
      return;
    }

    const exchangeToken = async () => {
      try {
        const res = await api.post("/integration/kite/token", {
          requestToken,
          brokerId,
        });

        if (res.data.success) {
          setStatus("success");
          setMessage("Zerodha connected successfully! Redirecting...");
          setTimeout(() => navigate("/brokers"), 1500);
        } else {
          setStatus("error");
          setMessage(res.data.message || "Failed to connect Zerodha. Please try again.");
        }
      } catch (err) {
        console.error("Zerodha token exchange error:", err.response?.data || err.message);
        setStatus("error");
        setMessage(
          err.response?.data?.message || "Failed to connect Zerodha. Please try again."
        );
      }
    };

    exchangeToken();
  }, [navigate]);

  return (
    <div className="zc-page">
      <div className="zc-card">
        <div className={`zc-icon-wrap zc-icon-wrap--${status}`}>
          {status === "loading" && (
            <svg className="zc-spinner" viewBox="0 0 50 50">
              <circle
                className="zc-spinner-path"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="4"
              />
            </svg>
          )}
          {status === "success" && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          {status === "error" && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          )}
        </div>

        <h1 className="zc-title">
          {status === "loading" && "Connecting Zerodha\u2026"}
          {status === "success" && "Connected!"}
          {status === "error" && "Connection Failed"}
        </h1>

        <p className="zc-message">
          {status === "loading"
            ? "Exchanging your authorization token with the server. Please wait."
            : message}
        </p>

        {status === "error" && (
          <button className="zc-retry-btn" onClick={() => navigate("/brokers")}>
            Back to Brokers
          </button>
        )}
      </div>
    </div>
  );
}

export default ZerodhaCallback;
