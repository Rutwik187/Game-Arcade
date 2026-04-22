"use client";

import { useState } from "react";

const WHATSAPP_NUMBER = "918600063778";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi! I'd like to know more about High Octane activities."
)}`;

export function WhatsAppButton() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a
      id="whatsapp-inquiry-button"
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="whatsapp-fab"
    >
      {/* Tooltip */}
      <span
        className={`whatsapp-tooltip ${isHovered ? "whatsapp-tooltip--visible" : ""}`}
      >
        Chat with us
      </span>

      {/* Pulse rings */}
      <span className="whatsapp-pulse" />
      <span className="whatsapp-pulse whatsapp-pulse--delayed" />

      {/* Icon */}
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        width="28"
        height="28"
        aria-hidden="true"
      >
        <path d="M16.004 0h-.008C7.174 0 0 7.176 0 16.004c0 3.5 1.128 6.744 3.046 9.378L1.054 31.2l6.076-1.95a15.9 15.9 0 0 0 8.874 2.682C24.826 31.932 32 24.756 32 16.004S24.826 0 16.004 0zm9.35 22.606c-.396 1.116-1.95 2.042-3.168 2.312-.834.18-1.924.324-5.592-1.2-4.692-1.95-7.71-6.714-7.944-7.026-.228-.312-1.878-2.502-1.878-4.77s1.188-3.384 1.608-3.846c.42-.462.918-.576 1.224-.576.306 0 .612.006.882.018.282.012.66-.108.834.636l.708 1.728.966 2.34c.108.228.06.42-.036.588-.156.276-.234.396-.468.612-.234.216-.39.384-.624.618-.216.216-.444.45-.192.882s1.128 1.86 2.424 3.012c1.668 1.488 3.072 1.95 3.504 2.166.432.216.684.18.936-.108.252-.288 1.08-1.26 1.368-1.692.288-.432.576-.36.966-.216s2.502 1.182 2.934 1.398c.432.216.72.324.828.504.108.18.108 1.044-.288 2.16z" />
      </svg>

      <style jsx>{`
        .whatsapp-fab {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: hsl(195, 100%, 50%);
          color: #0A0F1A;
          box-shadow: 0 4px 14px rgba(0, 188, 212, 0.45),
            0 2px 6px rgba(0, 0, 0, 0.4);
          cursor: pointer;
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
            box-shadow 0.25s ease;
          animation: whatsapp-bounce-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)
            both;
          animation-delay: 1s;
          text-decoration: none;
        }

        .whatsapp-fab:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(0, 188, 212, 0.55),
            0 4px 10px rgba(0, 0, 0, 0.5);
        }

        .whatsapp-fab:active {
          transform: scale(0.95);
        }

        /* Tooltip */
        .whatsapp-tooltip {
          position: absolute;
          right: 68px;
          white-space: nowrap;
          background: #1a1a2e;
          color: #fff;
          font-size: 13px;
          font-weight: 500;
          padding: 6px 14px;
          border-radius: 8px;
          pointer-events: none;
          opacity: 0;
          transform: translateX(8px);
          transition: opacity 0.2s ease, transform 0.2s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        .whatsapp-tooltip--visible {
          opacity: 1;
          transform: translateX(0);
        }

        /* Pulse animation */
        .whatsapp-pulse {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: rgba(0, 188, 212, 0.35);
          animation: whatsapp-ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .whatsapp-pulse--delayed {
          animation-delay: 1.25s;
        }

        @keyframes whatsapp-ping {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          100% {
            transform: scale(2.2);
            opacity: 0;
          }
        }

        @keyframes whatsapp-bounce-in {
          0% {
            opacity: 0;
            transform: scale(0) translateY(40px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @media (max-width: 640px) {
          .whatsapp-fab {
            bottom: 16px;
            right: 16px;
            width: 50px;
            height: 50px;
          }

          .whatsapp-fab svg {
            width: 24px;
            height: 24px;
          }
        }
      `}</style>
    </a>
  );
}
