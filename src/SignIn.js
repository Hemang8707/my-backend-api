import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function SignIn() {
  const [formData, setFormData] = useState({ 
    dealerName: "",
    dealerCode: "", 
    password: "" 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Basic validation
    if (!formData.dealerName || !formData.dealerCode || !formData.password) {
      setError("Please enter dealer name, dealer code, and password");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dealerName: formData.dealerName.trim(),
          dealerCode: formData.dealerCode.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Store authentication state and user data
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        console.log("✅ Login successful:", data.user);
        
        // Redirect to form page
        navigate("/form");
      } else {
        setError(data.error || "Login failed. Please try again.");
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      setError("Connection error. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-box">
        <h2 className="signin-title">
          SIGN IN /{" "}
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => navigate("/Signup")}
          >
            SIGN UP
          </span>
        </h2>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="signin-form">
          <input
            type="text"
            name="dealerName"
            placeholder="👤 Dealer Name (e.g., SB Enterprises)"
            value={formData.dealerName}
            onChange={handleChange}
            disabled={loading}
            required
          />
          <input
            type="text"
            name="dealerCode"
            placeholder="🏢 Dealer Code (e.g., D001)"
            value={formData.dealerCode}
            onChange={handleChange}
            disabled={loading}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="🔒 Password"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes wavyGradient {
          0% { 
            background: linear-gradient(45deg, 
              #6087FF 0%, 
              #8AA5FF 25%, 
              #B8CCFF 50%, 
              #E6EFFF 65%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
          }
          25% { 
            background: linear-gradient(135deg, 
              #7A96FF 0%, 
              #6087FF 20%, 
              #9FB4FF 45%, 
              #D1DCFF 70%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
          }
          50% { 
            background: linear-gradient(225deg, 
              #8AA5FF 0%, 
              #6F91FF 15%, 
              #B8CCFF 40%, 
              #E6EFFF 65%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
          }
          75% { 
            background: linear-gradient(315deg, 
              #6087FF 0%, 
              #9FB4FF 30%, 
              #C7D7FF 55%, 
              #F0F5FF 70%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
          }
          100% { 
            background: linear-gradient(45deg, 
              #6087FF 0%, 
              #8AA5FF 25%, 
              #B8CCFF 50%, 
              #E6EFFF 65%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
          }
        }

        @keyframes smoothColorFlow {
          0%, 100% { 
            background: linear-gradient(to bottom, 
              white 0%, 
              white 75%, 
              white 100%);
          }
          25% { 
            background: linear-gradient(to bottom, 
              #E6EFFF 0%, 
              #F5F8FF 37.5%, 
              white 75%, 
              white 100%);
          }
          50% { 
            background: linear-gradient(to bottom, 
              #6087FF 0%, 
              #8AA5FF 25%, 
              #B8CCFF 50%, 
              #E6EFFF 65%, 
              white 75%, 
              white 100%);
          }
          75% { 
            background: linear-gradient(to bottom, 
              #B8CCFF 0%, 
              #E6EFFF 37.5%, 
              white 75%, 
              white 100%);
          }
        }

        @keyframes blink {
          0%, 100% { 
            opacity: 0;
          }
          50% { 
            opacity: 1;
          }
        }

        @keyframes backgroundFloat {
          0%, 100% { 
            transform: translateY(0px) scale(1);
            opacity: 0.6;
          }
          33% { 
            transform: translateY(-15px) scale(1.02);
            opacity: 0.8;
          }
          66% { 
            transform: translateY(-5px) scale(0.98);
            opacity: 0.7;
          }
        }

        @keyframes particleMove {
          0%, 100% { 
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.3;
          }
          25% { 
            transform: translate(20px, -30px) rotate(90deg);
            opacity: 0.6;
          }
          50% { 
            transform: translate(-15px, -60px) rotate(180deg);
            opacity: 0.4;
          }
          75% { 
            transform: translate(-25px, -30px) rotate(270deg);
            opacity: 0.7;
          }
        }
        
        @keyframes slideIn {
          0% { 
            transform: translateY(50px) scale(0.9);
            opacity: 0;
          }
          100% { 
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .signin-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          background: linear-gradient(to bottom, 
            #6087FF 0%, 
            #8AA5FF 25%, 
            #B8CCFF 50%, 
            #E6EFFF 65%, 
            #FFFFFF 75%, 
            white 75%, 
            white 100%);
          background-size: 100% 100vh;
          animation: colorShift 12s ease-in-out infinite;
          position: relative;
          overflow: hidden;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .signin-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 75vh;
          background-image: 
            radial-gradient(circle at 20% 30%, white 1px, transparent 1px),
            radial-gradient(circle at 70% 20%, white 1px, transparent 1px),
            radial-gradient(circle at 40% 60%, white 1px, transparent 1px);
          background-size: 150px 150px, 200px 200px, 180px 180px;
          animation: blink 2s ease-in-out infinite;
          z-index: 1;
        }

        .signin-container::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 75vh;
          background-image: 
            radial-gradient(circle at 80% 40%, white 1px, transparent 1px),
            radial-gradient(circle at 30% 70%, white 1px, transparent 1px);
          background-size: 220px 220px, 160px 160px;
          animation: blink 3s ease-in-out infinite;
          z-index: 1;
        }
        
        .signin-box {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          padding: 3rem;
          border-radius: 24px;
          box-shadow: 
            0 20px 60px rgba(0,0,0,0.3),
            0 0 0 1px rgba(255,255,255,0.2);
          width: 400px;
          text-align: center;
          animation: slideIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          position: relative;
          overflow: hidden;
          left: 400px;
          z-index: 10;
        }
        
        .signin-box::before {
          content: '';
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          background: linear-gradient(45deg, #6087FF, #8AA5FF, #FFFFFF, #E6EFFF);
          background-size: 400% 400%;
          animation: wavyGradient 10s ease infinite;
          z-index: -2;
          border-radius: 26px;
        }
        
        .signin-box::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          z-index: -1;
        }
        
        .signin-title {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 2rem;
          background: linear-gradient(45deg, #e7e7e7ff, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: float 3s ease-in-out infinite;
          position: relative;
        }
        
        .signin-title::after {
          content: '✨';
          position: absolute;
          top: -10px;
          right: -30px;
          font-size: 20px;
          animation: pulse 2s infinite;
        }

        .error-message {
          background: linear-gradient(45deg, #ff6b6b, #ee5a52);
          color: white;
          padding: 12px 20px;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          font-weight: 500;
          box-shadow: 0 4px 15px rgba(238, 90, 82, 0.3);
          animation: shake 0.5s ease-in-out;
        }
        
        .signin-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .signin-form input {
          padding: 18px 24px;
          border: 2px solid transparent;
          border-radius: 16px;
          font-size: 16px;
          background: linear-gradient(white, white) padding-box, 
                      linear-gradient(45deg, #667eea, #764ba2) border-box;
          transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          outline: none;
          position: relative;
        }

        .signin-form input:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .signin-form input:not(:disabled):hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(102, 126, 234, 0.3);
        }
        
        .signin-form input:not(:disabled):focus {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
          background: linear-gradient(#f8f9ff, #f8f9ff) padding-box, 
                      linear-gradient(45deg, #667eea, #764ba2) border-box;
        }
        
        .signin-form input::placeholder {
          color: #6c757d;
          font-weight: 500;
        }
        
        .signin-form button {
          background: linear-gradient(45deg, #667eea, #764ba2);
          color: white;
          padding: 18px;
          border: none;
          border-radius: 16px;
          cursor: pointer;
          font-size: 18px;
          font-weight: 600;
          transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        }

        .signin-form button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }
        
        .signin-form button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.5s;
        }
        
        .signin-form button:not(:disabled):hover {
          transform: translateY(-4px);
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
          background: linear-gradient(45deg, #5a67d8, #6b46c1);
        }
        
        .signin-form button:not(:disabled):hover::before {
          left: 100%;
        }
        
        .signin-form button:not(:disabled):active {
          transform: translateY(-2px);
        }
        
        .signin-form button:focus {
          outline: none;
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5), 0 0 0 3px rgba(102, 126, 234, 0.2);
        }

        /* Responsive adjustments */
        @media (max-width: 480px) {
          .signin-box {
            width: 90%;
            padding: 2rem;
            left: 0;
          }
          
          .signin-title {
            font-size: 28px;
          }
        }
      `}</style>
    </div>
  );
}

export default SignIn;