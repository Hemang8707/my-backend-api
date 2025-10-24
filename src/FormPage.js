import React, { useState, useEffect } from "react";
import DiscountResultsPage from "./DiscountResultsPage";
import { api } from './api';

export default function FormPage() {
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    mobileNo: "",
    dealer: "",
    brand: "",
    asset: "",
    model: "",
    amount: ""
  });

  // State for dropdown options
  const [brands, setBrands] = useState([]);
  const [assets, setAssets] = useState([]);
  const [models, setModels] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [apiStatus, setApiStatus] = useState({ status: 'checking', message: '' });

  // Check if user is authenticated and load user data
  useEffect(() => {
    const checkAuthentication = () => {
      const isAuthenticated = localStorage.getItem('isAuthenticated');
      const storedUserData = localStorage.getItem('userData');
      
      if (!isAuthenticated || !storedUserData) {
        // Redirect to login if not authenticated
        window.location.href = '/';
        return;
      }
      
      try {
        const user = JSON.parse(storedUserData);
        setUserData(user);
        
        // Auto-fill form fields with user data
        setFormData(prev => ({
          ...prev,
          mobileNo: user.mobileNumber || "",
          dealer: user.dealerName || ""
        }));
        
        console.log("✅ User data loaded:", user);
      } catch (error) {
        console.error("❌ Error parsing user data:", error);
        window.location.href = '/';
      }
    };

    checkAuthentication();
  }, []);

  // Check API connection and load brands on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        await api.healthCheck();
        setApiStatus({ 
          status: 'connected', 
          message: 'API Connected Successfully!' 
        });
        
        // Load brands immediately
        await loadBrands();
      } catch (error) {
        setApiStatus({ 
          status: 'error', 
          message: `API Connection Failed: ${error.message}` 
        });
      }
    };

    initializeData();
  }, []);

  // Load brands
  const loadBrands = async () => {
    setLoadingBrands(true);
    try {
      const response = await api.getBrands();
      if (response.success) {
        setBrands(response.brands);
      }
    } catch (error) {
      console.error("Error loading brands:", error);
    } finally {
      setLoadingBrands(false);
    }
  };

  // Load assets when brand changes
  const loadAssets = async (brand) => {
    if (!brand) {
      setAssets([]);
      return;
    }
    
    setLoadingAssets(true);
    try {
      const response = await api.getAssets(brand);
      if (response.success) {
        setAssets(response.assets);
      }
    } catch (error) {
      console.error("Error loading assets:", error);
      setAssets([]);
    } finally {
      setLoadingAssets(false);
    }
  };

  // Load models when brand and asset change
  const loadModels = async (brand, asset) => {
    if (!brand || !asset) {
      setModels([]);
      return;
    }
    
    setLoadingModels(true);
    try {
      const response = await api.getModels(brand, asset);
      if (response.success) {
        setModels(response.models);
      }
    } catch (error) {
      console.error("Error loading models:", error);
      setModels([]);
    } finally {
      setLoadingModels(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Don't allow editing of auto-filled fields
    if (name === "mobileNo" || name === "dealer") {
      return;
    }
    
    setFormData({ ...formData, [name]: value });

    // Handle cascading dropdowns
    if (name === "brand") {
      // Reset dependent fields
      setFormData(prev => ({ ...prev, brand: value, asset: "", model: "" }));
      setAssets([]);
      setModels([]);
      
      // Load assets for selected brand
      if (value) {
        loadAssets(value);
      }
    } else if (name === "asset") {
      // Reset model field
      setFormData(prev => ({ ...prev, asset: value, model: "" }));
      setModels([]);
      
      // Load models for selected brand and asset
      if (value && formData.brand) {
        loadModels(formData.brand, value);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResultData(null);

    const payload = {
      brand: formData.brand,
      asset: formData.asset,
      model: formData.model,
      mobileNo: formData.mobileNo,
      amount: formData.amount
    };

    try {
      await api.healthCheck();
      const data = await api.checkDiscount(payload);
      
      if (data.success !== false) {
        setResultData(data);
        setShowResults(true);
      } else {
        setResultData({
          success: false,
          message: data.message || data.error || "An error occurred while checking discounts.",
          basePrice: parseFloat(formData.amount) || 0,
          finalPrice: parseFloat(formData.amount) || 0,
          discount: 0,
          offerDetails: null,
          showPaymentButton: true,
          noOffersReason: "error"
        });
        setShowResults(true);
      }
    } catch (err) {
      console.error("API Error:", err);
      
      let errorType = "connection_error";
      let errorMessage = "Error connecting to server! Please check: Server is running, Internet connection is stable. You can try again or proceed with payment at regular price.";
      
      if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
        errorType = "network_error";
        errorMessage = "Network connection failed. Please check your internet connection and try again.";
      } else if (err.message.includes("500") || err.message.includes("Internal Server")) {
        errorType = "server_error";
        errorMessage = "Server error occurred. Please try again in a moment or proceed with regular pricing.";
      } else if (err.message.includes("404")) {
        errorType = "endpoint_error";
        errorMessage = "API endpoint not found. Please ensure the server is running correctly.";
      }

      setResultData({
        success: false,
        message: errorMessage,
        basePrice: parseFloat(formData.amount) || 0,
        finalPrice: parseFloat(formData.amount) || 0,
        discount: 0,
        offerDetails: null,
        showPaymentButton: true,
        noOffersReason: errorType
      });
      setShowResults(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userData');
    // Redirect to login
    window.location.href = '/';
  };

  const handleBackToForm = () => {
    setShowResults(false);
    setResultData(null);
  };

  if (showResults) {
    return <DiscountResultsPage resultData={resultData} onBackToForm={handleBackToForm} />;
  }

  return (
    <>
      <style>
        {`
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

          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }

          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @keyframes blink {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }
.form-page-container {
            min-height: 100vh;
            padding: 20px;
            background: white;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            position: relative;
          }

          .background-effect {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 600px;
            background: linear-gradient(to bottom, 
              #6087FF 0%, 
              #8AA5FF 30%, 
              #B8CCFF 60%, 
              #E6EFFF 85%, 
              #FFFFFF 100%);
            z-index: 0;
            pointer-events: none;
          }

          .background-effect::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 100%;
            background-image: 
              radial-gradient(circle at 20% 30%, white 1px, transparent 1px),
              radial-gradient(circle at 70% 20%, white 1px, transparent 1px),
              radial-gradient(circle at 40% 60%, white 1px, transparent 1px),
              radial-gradient(circle at 80% 40%, white 1px, transparent 1px),
              radial-gradient(circle at 30% 70%, white 1px, transparent 1px);
            background-size: 150px 150px, 200px 200px, 180px 180px, 220px 220px, 160px 160px;
            animation: blink 2s ease-in-out infinite;
          }
          .form-card {
            background: white;
            border-radius: 24px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            overflow: hidden;
            position: relative;
            z-index: 10;
            animation: slideIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          }

          .input-wrapper {
            position: relative;
            margin-bottom: 20px;
          }

          .input-field, .select-field {
            position: relative;
            transition: all 0.3s ease;
            background: white;
            border: 2px solid #e0e0e0;
            border-radius: 12px;
          }

          .input-field:hover, .select-field:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
            border-color: #667eea;
          }

          .input-field:focus, .select-field:focus {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
            border-color: #667eea;
            outline: none;
          }

          .select-field:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            background: #f5f5f5;
          }

          .select-field option {
            padding: 10px;
          }

          .submit-btn {
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
          }

          .submit-btn:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
          }

          .submit-btn:active:not(:disabled) {
            transform: translateY(-1px);
          }

          .btn-shimmer {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
            animation: shimmer 2.5s infinite;
          }

          .loading-spinner {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255,255,255,0.3);
            border-radius: 50%;
            border-top-color: white;
            animation: spin 1s ease-in-out infinite;
            margin-right: 8px;
          }

          .test-data-card {
            animation: slideIn 1.2s ease-out 0.5s both;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
          }

          .test-data-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 30px rgba(0,0,0,0.15);
          }

          .success-badge {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
          }

          .error-badge {
            background: linear-gradient(45deg, #6c757d, #495057);
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            box-shadow: 0 2px 8px rgba(108, 117, 125, 0.3);
          }

          .icon-bounce {
            animation: pulse 2s infinite;
          }

          .api-status {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }

          .api-connected {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
          }

          .api-error {
            background: linear-gradient(45deg, #6c757d, #495057);
            color: white;
          }

          .api-checking {
            background: linear-gradient(45deg, #ffc107, #ffca2c);
            color: #333;
          }

          .user-info {
            position: fixed;
            top: 20px;
            left: 20px;
            background: rgba(255, 255, 255, 0.95);
            padding: 12px 20px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(102, 126, 234, 0.2);
          }

          .logout-btn {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 12px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
            margin-left: 10px;
            transition: all 0.3s ease;
          }

          .logout-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          }

          .auto-filled-field {
            background: #f8f9fa;
            color: #333;
            font-weight: 600;
            border-color: #667eea;
          }

          .auto-filled-field:hover {
            cursor: not-allowed;
            transform: none !important;
            box-shadow: none !important;
          }

          .floating-title {
            animation: float 4s ease-in-out infinite;
          }
        `}
      </style>
      
      <div className="form-page-container">
        <div className="background-effect"></div>
        
        {/* User Info and Logout Button */}
        {userData && (
          <div className="user-info">
            👤 {userData.dealerName} | 📱 {userData.mobileNumber}
            <button className="logout-btn" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        )}
        
        <div className={`api-status ${
          apiStatus.status === 'connected' ? 'api-connected' : 
          apiStatus.status === 'error' ? 'api-error' : 'api-checking'
        }`}>
          {apiStatus.status === 'connected' ? '✅ API Connected' : 
           apiStatus.status === 'error' ? '❌ API Offline' : '🔄 Checking API...'}
        </div>
        
        <div
          className="form-card"
          style={{
            width: "100%",
            maxWidth: "450px",
            padding: "40px",
            margin: "0 auto",
            marginTop: "60px"
          }}
        >
          <h2 
            className="floating-title"
            style={{ 
              textAlign: "center", 
              marginBottom: "30px", 
              color: "#333",
              fontSize: "50px",
              fontWeight: "700",
              background: "linear-gradient(45deg, #667eea, #764ba2)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              position: "relative",
              fontFamily: "Geneva"
            }}
          >
            Tranzio
            <div className="icon-bounce" style={{ 
              position: "absolute", 
              top: "-15px", 
              right: "-20px", 
              fontSize: "24px",
              fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
            }}>
              ✨
            </div>
          </h2>

          {apiStatus.status === 'error' && (
            <div style={{
              background: "linear-gradient(135deg, #f0f4ff, #e6eeff)",
              border: "1px solid #d6e4ff",
              borderRadius: "10px",
              padding: "15px",
              marginBottom: "20px",
              fontSize: "14px",
              color: "#5a67d8",
              textAlign: "center"
            }}>
              <strong>⚠️ API Connection Issue</strong><br />
              The server might be offline. You can still submit the form - it will show pricing without live discounts.
            </div>
          )}

          <div>
            {/* Mobile Number - Auto-filled and Read-only */}
            <div className="input-wrapper">
              <input
                className="input-field auto-filled-field"
                type="text"
                name="mobileNo"
                placeholder="📱 Mobile No."
                value={formData.mobileNo}
                onChange={handleChange}
                readOnly
                disabled
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500"
                }}
              />
            </div>

            {/* Dealer - Auto-filled and Read-only */}
            <div className="input-wrapper">
              <input
                className="input-field auto-filled-field"
                type="text"
                name="dealer"
                placeholder="🏪 Dealer Selection"
                value={formData.dealer}
                onChange={handleChange}
                readOnly
                disabled
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500"
                }}
              />
            </div>

            {/* Brand Dropdown */}
            <div className="input-wrapper">
              <select
                className="select-field"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                required
                disabled={loadingBrands}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500",
                  appearance: "none",
                  backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  backgroundSize: "20px",
                  paddingRight: "45px",
                  cursor: loadingBrands ? "wait" : "pointer"
                }}
              >
                <option value="">
                  {loadingBrands ? "🔄 Loading brands..." : "🏷️ Select Brand"}
                </option>
                {brands.map((brand, idx) => (
                  <option key={idx} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            {/* Asset Dropdown */}
            <div className="input-wrapper">
              <select
                className="select-field"
                name="asset"
                value={formData.asset}
                onChange={handleChange}
                required
                disabled={!formData.brand || loadingAssets}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500",
                  appearance: "none",
                  backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  backgroundSize: "20px",
                  paddingRight: "45px",
                  cursor: (!formData.brand || loadingAssets) ? "not-allowed" : "pointer"
                }}
              >
                <option value="">
                  {!formData.brand 
                    ? "📦 Select brand first" 
                    : loadingAssets 
                    ? "🔄 Loading assets..." 
                    : "📦 Select Asset"}
                </option>
                {assets.map((asset, idx) => (
                  <option key={idx} value={asset}>
                    {asset}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Dropdown */}
            <div className="input-wrapper">
              <select
                className="select-field"
                name="model"
                value={formData.model}
                onChange={handleChange}
                required
                disabled={!formData.brand || !formData.asset || loadingModels}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500",
                  appearance: "none",
                  backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  backgroundSize: "20px",
                  paddingRight: "45px",
                  cursor: (!formData.brand || !formData.asset || loadingModels) ? "not-allowed" : "pointer"
                }}
              >
                <option value="">
                  {!formData.brand || !formData.asset
                    ? "🔧 Select asset first" 
                    : loadingModels 
                    ? "🔄 Loading models..." 
                    : "🔧 Select Model"}
                </option>
                {models.map((model, idx) => (
                  <option key={idx} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div className="input-wrapper">
              <input
                className="input-field"
                type="number"
                name="amount"
                placeholder="💰 Amount"
                value={formData.amount}
                onChange={handleChange}
                required
                style={{
                  display: "block",
                  width: "100%",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  boxSizing: "border-box",
                  outline: "none",
                  fontWeight: "500"
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
              onClick={handleSubmit}
              style={{
                width: "100%",
                padding: "18px",
                background: loading 
                  ? "linear-gradient(45deg, #6c757d, #495057)" 
                  : apiStatus.status === 'error'
                  ? "linear-gradient(45deg, #6c757d, #495057)"
                  : "linear-gradient(45deg, #667eea, #764ba2)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                fontSize: "18px",
                fontWeight: "700",
                cursor: loading ? "not-allowed" : "pointer",
                position: "relative",
                overflow: "hidden",
                textTransform: "uppercase",
                letterSpacing: "1px",
                boxShadow: loading 
                  ? "0 8px 20px rgba(108, 117, 125, 0.3)"
                  : apiStatus.status === 'error'
                  ? "0 8px 20px rgba(108, 117, 125, 0.3)"
                  : "0 8px 25px rgba(102, 126, 234, 0.4)"
              }}
            >
              {!loading && <div className="btn-shimmer"></div>}
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div className="loading-spinner"></div>
                  Checking Offers...
                </span>
              ) : (
                <span>
                  {apiStatus.status === 'error' ? '⚠️ Check Anyway' : '🚀 Check Discount'}
                </span>
              )}
            </button>
          </div>

          <div 
            className="test-data-card"
            style={{ 
              marginTop: "25px", 
              fontSize: "12px", 
              color: "#666", 
              textAlign: "center",
              background: "#f8f9fa",
              padding: "20px",
              borderRadius: "16px",
              border: "1px solid #e0e0e6",
              position: "relative"
            }}
          >
            <strong style={{ 
              fontSize: "16px", 
              color: "#495057",
              display: "block",
              marginBottom: "15px",
              textTransform: "uppercase",
              letterSpacing: "1px"
            }}>
              🧪 Test Scenarios
            </strong>
            
            <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ 
                padding: "15px",
                background: "linear-gradient(135deg, #f0f4ff, #e6eeff)",
                borderRadius: "12px",
                border: "1px solid #d6e4ff",
                position: "relative"
              }}>
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "space-between",
                  marginBottom: "8px"
                }}>
                  <strong style={{ color: "#667eea", fontSize: "13px" }}>
                    💳 Premium Credit Card
                  </strong>
                  <span className="success-badge">Best Offers</span>
                </div>
                <div style={{ fontSize: "11px", lineHeight: "1.5", color: "#667eea" }}>
                  📞 7985603910 • 🏷️ Samsung<br />
                  📦 Mobile • 🔧 Galaxy A55 • 💰 40000
                </div>
              </div>
              
              <div style={{ 
                padding: "15px",
                background: "linear-gradient(135deg, #f8f9fa, #e9ecef)",
                borderRadius: "12px",
                border: "1px solid #dee2e6",
                position: "relative"
              }}>
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "space-between",
                  marginBottom: "8px"
                }}>
                  <strong style={{ color: "#6c757d", fontSize: "13px" }}>
                    💳 Standard Debit Card
                  </strong>
                  <span className="error-badge">Limited</span>
                </div>
                <div style={{ fontSize: "11px", lineHeight: "1.5", color: "#6c757d" }}>
                  📞 8888888888 • 🏷️ Samsung<br />
                  📦 Mobile • 🔧 Galaxy A55 • 💰 40000
                </div>
              </div>
            </div>

            <div style={{ 
              marginTop: "15px", 
              padding: "10px", 
              background: apiStatus.status === 'connected' 
                ? "linear-gradient(135deg, #f0f4ff, #e6eeff)" 
                : "linear-gradient(135deg, #f8f9fa, #e9ecef)",
              borderRadius: "8px",
              fontSize: "11px",
              color: apiStatus.status === 'connected' ? "#667eea" : "#6c757d"
            }}>
              <strong>🌐 API Status:</strong> {apiStatus.message}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}