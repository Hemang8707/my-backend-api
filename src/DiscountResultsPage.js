import React, { useState } from "react";
import { api, API_BASE } from './api'; // Import API helper

const DiscountResultsPage = ({ resultData, onBackToForm }) => {
  const [selectedOfferIndex, setSelectedOfferIndex] = useState(0);
  const [processingPayment, setProcessingPayment] = useState(false);

  if (!resultData) {
    return (
      <div className="discount-container">
        <div className="discount-box">
          <h3 style={{ margin: "0 0 15px 0", color: "#333" }}>No results to display</h3>
          <button 
            onClick={onBackToForm} 
            className="discount-button primary"
          >
            Back to Form
          </button>
        </div>

        <style>{`
          .discount-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(to bottom, 
              #6087FF 0%, 
              #8AA5FF 25%, 
              #B8CCFF 50%, 
              #E6EFFF 65%, 
              #FFFFFF 75%, 
              white 75%, 
              white 100%);
            background-size: 100% 100vh;
            position: relative;
            overflow: hidden;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          }

          .discount-container::before {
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

          @keyframes blink {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }

          .discount-box {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            padding: 3rem;
            border-radius: 24px;
            box-shadow: 
              0 20px 60px rgba(0,0,0,0.3),
              0 0 0 1px rgba(255,255,255,0.2);
            text-align: center;
            animation: slideIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            position: relative;
            overflow: hidden;
            z-index: 10;
          }

          .discount-box::before {
            content: '';
            position: absolute;
            top: -2px;
            left: -2px;
            right: -2px;
            bottom: -2px;
            background: linear-gradient(45deg, #667eea, #764ba2, #667eea);
            background-size: 400% 400%;
            animation: wavyGradient 10s ease infinite;
            z-index: -2;
            border-radius: 26px;
          }

          .discount-box::after {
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

          @keyframes wavyGradient {
            0% { 
              background: linear-gradient(45deg, #667eea, #764ba2, #667eea);
            }
            50% { 
              background: linear-gradient(135deg, #764ba2, #667eea, #764ba2);
            }
            100% { 
              background: linear-gradient(45deg, #667eea, #764ba2, #667eea);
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

          .discount-button {
            padding: 12px 24px;
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            border-radius: 16px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
          }

          .discount-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
            background: linear-gradient(45deg, #5a67d8, #6b46c1);
          }
        `}</style>
      </div>
    );
  }

  // Check for specific scenarios
  const isNoCreditCardScenario = resultData.noOffersReason === "no_credit_card";
  const isNotRegistered = resultData.noOffersReason === "not_registered";
  const isConnectionError = resultData.noOffersReason === "connection_error" || 
                             resultData.noOffersReason === "network_error" ||
                             resultData.noOffersReason === "server_error" ||
                             resultData.noOffersReason === "endpoint_error";
  const isNoOffersScenario = isNoCreditCardScenario || isNotRegistered || isConnectionError || 
                             (!resultData.success && resultData.discount === 0);

  const handleProceedToPayment = async () => {
    setProcessingPayment(true);
    
    try {
      // Simulate payment processing with API call
      const paymentData = {
        amount: resultData.finalPrice || resultData.basePrice,
        discount: resultData.discount || 0,
        selectedOffer: selectedOfferIndex !== null && resultData.allOffers 
          ? resultData.allOffers[selectedOfferIndex] 
          : resultData.offerDetails,
        customerData: {
          mobile: resultData.mobileNo,
          brand: resultData.brand,
          model: resultData.model
        }
      };

      // Try to log payment attempt via API (if available)
      try {
        await api.logPaymentAttempt(paymentData);
      } catch (apiError) {
        console.log("Payment logging failed (offline mode):", apiError.message);
      }

      // Simulate payment gateway redirect
      setTimeout(() => {
        setProcessingPayment(false);
        alert(`Payment Gateway Integration\n\nAmount: ₹${(resultData.finalPrice || resultData.basePrice)?.toLocaleString()}\nDiscount Applied: ₹${resultData.discount?.toLocaleString() || 0}\n\nThis would redirect to your payment processor.\n\n🔒 Secure Payment Gateway`);
      }, 2000);

    } catch (error) {
      console.error("Payment processing error:", error);
      setProcessingPayment(false);
      alert("Payment processing encountered an issue. Please try again.");
    }
  };

  // If it's a no offers scenario, show simplified view
  if (isNoOffersScenario) {
    return (
      <div className="discount-page-container">
        <div className="background-effect"></div>
        <div className="discount-card">
          {/* Header */}
          <div className="discount-header error">
            <div style={{ fontSize: "48px", marginBottom: "10px" }}>
              {isNoCreditCardScenario ? "💳" : 
               isNotRegistered ? "🔍" : 
               isConnectionError ? "🌐" : "😔"}
            </div>
            <h2 style={{ margin: "0", fontSize: "24px", fontWeight: "bold" }}>
              {isNoCreditCardScenario ? "No offers available for your card" : 
               isNotRegistered ? "Registration Required" : 
               isConnectionError ? "Connection Issue" : "No Offers Available"}
            </h2>
            <p style={{ margin: "8px 0 0 0", fontSize: "16px", opacity: "0.9" }}>
              {isNoCreditCardScenario ? "Limited discount options available" : 
               isNotRegistered ? "Please register your bank details" : 
               isConnectionError ? "Working in offline mode" : "Keep checking for future offers"}
            </p>
          </div>

          {/* Content */}
          <div className="discount-content">
            {/* Connection Status Info */}
            {isConnectionError && (
              <div className="info-box warning">
                <div style={{ fontSize: "20px", marginBottom: "10px" }}>🔧</div>
                <strong style={{ color: "#5a67d8", display: "block", marginBottom: "8px" }}>
                  Offline Mode Active
                </strong>
                <div style={{ fontSize: "14px", color: "#5a67d8", lineHeight: "1.4" }}>
                  Unable to fetch live discounts. You can proceed with standard pricing, 
                  or try again when connection is restored.
                </div>
              </div>
            )}

            {/* Message */}
            <div className="message-box">
              <div style={{ 
                whiteSpace: "pre-line", 
                lineHeight: "1.6",
                fontSize: "14px",
                color: "#333",
                textAlign: "left"
              }}>
                {resultData.message}
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="pricing-box">
              <h3 style={{ 
                margin: "0 0 15px 0", 
                color: "#333", 
                textAlign: "center",
                fontSize: "18px",
                fontWeight: "bold"
              }}>
                Pricing Details
              </h3>

              <div className="price-row">
                <span style={{ fontSize: "16px", color: "#666" }}>Base Price:</span>
                <span style={{ fontSize: "18px", fontWeight: "bold", color: "#333" }}>
                  ₹{resultData.basePrice?.toLocaleString() || '0'}
                </span>
              </div>

              <div className="price-row">
                <span style={{ fontSize: "16px", color: "#666" }}>Discount:</span>
                <span style={{ fontSize: "18px", fontWeight: "bold", color: "#999" }}>
                  ₹0
                </span>
              </div>

              <div className="price-row total">
                <span style={{ fontSize: "18px", color: "#333", fontWeight: "bold" }}>
                  Final Price:
                </span>
                <span style={{ fontSize: "24px", fontWeight: "bold", color: "#333" }}>
                  ₹{resultData.finalPrice?.toLocaleString() || resultData.basePrice?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              {/* Proceed to Payment Button */}
              <button
                onClick={handleProceedToPayment}
                disabled={processingPayment}
                className={`discount-button primary ${processingPayment ? 'processing' : ''}`}
              >
                {processingPayment ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div className="spinner"></div>
                    Processing...
                  </span>
                ) : (
                  `Proceed to Payment - ₹${resultData.finalPrice?.toLocaleString() || resultData.basePrice?.toLocaleString() || '0'}`
                )}
              </button>

              {/* Back to Form Button */}
              <button
                onClick={onBackToForm}
                disabled={processingPayment}
                className="discount-button secondary"
              >
                Check Another Product
              </button>
            </div>

            {/* API Info */}
            {isConnectionError && (
              <div className="tech-info">
                <strong>🔧 Technical Info:</strong><br />
                API Base: {API_BASE}<br />
                Status: Offline Mode Active
              </div>
            )}

            {/* Customer Banks Info (if available) */}
            {resultData.customerBanks && resultData.customerBanks.length > 0 && (
              <div className="banks-info">
                <strong>Your Registered Cards:</strong><br />
                {resultData.customerBanks.map((bank, index) => (
                  <div key={index} style={{ margin: "3px 0" }}>• {bank}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        <style>{`
        .discount-page-container {
            min-height: 100vh;
            padding: 20px;
            padding-top: 0;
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

          @keyframes blink {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }

          .discount-card {
            max-width: 500px;
            background: white;
            border-radius: 24px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            overflow: hidden;
            position: relative;
            z-index: 10;
          }

          .discount-header {
            color: white;
            padding: 25px;
            text-align: center;
          }

          .discount-header.error {
            background: linear-gradient(45deg, #667eea, #764ba2);
          }

          .discount-content {
            padding: 30px;
          }

          .info-box {
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 25px;
            text-align: center;
          }

          .info-box.warning {
            background: linear-gradient(135deg, #f0f4ff, #e6eeff);
            border: 1px solid #d6e4ff;
          }

          .message-box {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 25px;
          }

          .pricing-box {
            background: #f8f9fa;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 25px;
          }

          .price-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #e0e0e0;
          }

          .price-row.total {
            padding: 15px 0 5px 0;
            margin-top: 10px;
            border-bottom: none;
          }

          .action-buttons {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .discount-button {
            padding: 15px;
            border: none;
            border-radius: 16px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
          }

          .discount-button.primary {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
          }

          .discount-button.primary:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
            background: linear-gradient(45deg, #5a67d8, #6b46c1);
          }

          .discount-button.secondary {
            background: linear-gradient(45deg, #6c757d, #495057);
            color: white;
          }

          .discount-button.secondary:hover:not(:disabled) {
            transform: translateY(-1px);
            background: linear-gradient(45deg, #495057, #6c757d);
          }

          .discount-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none !important;
          }

          .discount-button.processing {
            background: linear-gradient(45deg, #6c757d, #495057);
          }

          .spinner {
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255,255,255,0.3);
            border-radius: 50%;
            border-top: 2px solid white;
            animation: spin 1s linear infinite;
            margin-right: 8px;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .tech-info {
            margin-top: 20px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            font-size: 12px;
            text-align: center;
          }

          .banks-info {
            margin-top: 20px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            font-size: 12px;
          }
        `}</style>
      </div>
    );
  }

  // Rest of the existing code for normal discount scenarios
  const selectedOffer = resultData.allOffers && resultData.allOffers[selectedOfferIndex] 
    ? resultData.allOffers[selectedOfferIndex] 
    : resultData.offerDetails;

  const hasDiscount = resultData.discount > 0;
  const hasMultipleOffers = resultData.allOffers && resultData.allOffers.length > 1;
  const isError = resultData.message && (
    resultData.message.includes("Error") || 
    resultData.message.includes("not found") ||
    resultData.message.includes("No discount")
  );

  // Calculate pricing based on selected offer
  const currentDiscount = selectedOffer ? selectedOffer.discount : resultData.discount;
  const currentFinalPrice = selectedOffer ? selectedOffer.finalPrice : resultData.finalPrice;

  const handleOfferSelect = (index) => {
    setSelectedOfferIndex(index);
  };

  const handleProceedWithSelectedOffer = async () => {
    setProcessingPayment(true);
    
    try {
      const paymentData = {
        amount: currentFinalPrice,
        discount: currentDiscount,
        selectedOffer: selectedOffer,
        customerData: {
          mobile: resultData.mobileNo,
          brand: resultData.brand,
          model: resultData.model
        }
      };

      // Try to process payment via API
      try {
        const paymentResult = await api.processPayment(paymentData);
        console.log("Payment initiated:", paymentResult);
      } catch (apiError) {
        console.log("API payment processing failed (using fallback):", apiError.message);
      }

      // Simulate payment processing
      setTimeout(() => {
        setProcessingPayment(false);
        alert(`Payment Gateway Integration\n\nSelected Offer: ${selectedOffer?.bank || 'Standard'} Bank\nAmount: ₹${currentFinalPrice?.toLocaleString()}\nDiscount Applied: ₹${currentDiscount?.toLocaleString() || 0}\n\n🔒 Redirecting to secure payment gateway...`);
      }, 2500);

    } catch (error) {
      console.error("Payment processing error:", error);
      setProcessingPayment(false);
      alert("Payment processing encountered an issue. Please try again.");
    }
  };

  return (
    <div className="discount-page-container">
      <div className="background-effect"></div>
      <style>
        {`
          .discount-page-container {
            min-height: 100vh;
            padding: 20px;
            background: white;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            position: relative;
          }

          .background-effect {
            position: fixed;
            top: 20px; /* Moved 20px lower */
            left: 0;
            right: 0;
            height: 80vh; /* Increased height */
            background: linear-gradient(to bottom, 
              #6087FF 0%, 
              #8AA5FF 25%, 
              #B8CCFF 50%, 
              #E6EFFF 65%, 
              #FFFFFF 85%, 
              transparent 85%, 
              transparent 100%);
            z-index: 0;
            pointer-events: none;
          }

          .background-effect::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 80vh; /* Increased height */
            background-image: 
              radial-gradient(circle at 20% 30%, white 1px, transparent 1px),
              radial-gradient(circle at 70% 20%, white 1px, transparent 1px),
              radial-gradient(circle at 40% 60%, white 1px, transparent 1px);
            background-size: 150px 150px, 200px 200px, 180px 180px;
            animation: blink 2s ease-in-out infinite;
          }

          @keyframes blink {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }

          .discount-card-main {
            background: white;
            border-radius: 24px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            overflow: hidden;
            position: relative;
            margin-bottom: 20px;
            z-index: 10;
          }

          .offer-card {
            transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            background: white;
            border-radius: 12px;
            padding: 20px;
            cursor: pointer;
            position: relative;
            border: 2px solid #e0e0e0;
          }

          .offer-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
            border-color: #667eea;
          }

          .discount-button {
            padding: 15px 30px;
            border: none;
            border-radius: 16px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
            margin: 0 10px;
          }

          .discount-button.primary {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
          }

          .discount-button.primary:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
            background: linear-gradient(45deg, #5a67d8, #6b46c1);
          }

          .discount-button.secondary {
            background: linear-gradient(45deg, #6c63ff, #42a5f5);
            color: white;
            box-shadow: 0 8px 25px rgba(108, 99, 255, 0.4);
          }

          .discount-button.secondary:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px rgba(108, 99, 255, 0.5);
            background: linear-gradient(45deg, #42a5f5, #6c63ff);
          }

          .discount-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none !important;
          }

          .spinner {
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255,255,255,0.3);
            border-radius: 50%;
            border-top: 2px solid white;
            animation: spin 1s linear infinite;
            margin-right: 8px;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .discount-header.success {
            background: linear-gradient(45deg, #667eea, #764ba2);
          }

          .discount-content-main {
            padding: 30px;
          }
        `}
      </style>
      
      <div style={{ maxWidth: "800px", margin: "0 auto", position: "relative", zIndex: 10 }}>
        {/* All Offers Comparison */}
        {hasMultipleOffers && (
          <div className="discount-card-main" style={{ 
            opacity: processingPayment ? 0.6 : 1,
            pointerEvents: processingPayment ? "none" : "auto"
          }}>
            <div className="discount-content-main">
              <h3 style={{ 
                textAlign: "center", 
                margin: "0 0 25px 0", 
                color: "#333", 
                fontSize: "22px",
                fontWeight: "bold"
              }}>
                🔥 All Available Offers Comparison
              </h3>

              <div style={{ display: "grid", gap: "15px" }}>
                {resultData.allOffers.map((offer, index) => (
                  <div 
                    key={index}
                    onClick={() => handleOfferSelect(index)}
                    className="offer-card"
                    style={{
                      background: selectedOfferIndex === index
                        ? "linear-gradient(135deg, #f0f4ff, #e6eeff)"
                        : "white",
                      border: selectedOfferIndex === index
                        ? "3px solid #667eea" 
                        : "2px solid #e0e0e0",
                      transform: selectedOfferIndex === index ? "scale(1.02)" : "scale(1)"
                    }}
                  >
                    {offer.isBestOffer && (
                      <div style={{
                        position: "absolute",
                        top: "-10px",
                        right: "20px",
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        color: "white",
                        padding: "5px 15px",
                        borderRadius: "15px",
                        fontSize: "12px",
                        fontWeight: "bold"
                      }}>
                        🏆 BEST OFFER
                      </div>
                    )}

                    {selectedOfferIndex === index && (
                      <div style={{
                        position: "absolute",
                        top: "-10px",
                        left: "20px",
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        color: "white",
                        padding: "5px 15px",
                        borderRadius: "15px",
                        fontSize: "12px",
                        fontWeight: "bold"
                      }}>
                        ✓ SELECTED
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ 
                          margin: "0 0 8px 0", 
                          color: selectedOfferIndex === index ? "#667eea" : "#333",
                          fontSize: "16px",
                          fontWeight: "bold"
                        }}>
                          {offer.isPersonalized ? "🌟 " : "💳 "}{offer.bank} Bank
                        </h4>
                        <p style={{ 
                          margin: "0 0 10px 0", 
                          color: "#666", 
                          fontSize: "14px",
                          lineHeight: "1.4"
                        }}>
                          {offer.discountName}
                        </p>
                        <div style={{ fontSize: "12px", color: "#888" }}>
                          {offer.isPersonalized ? "Personalized for you" : "Standard offer"} • 
                          {offer.discountType === 'percentage' 
                            ? ` ${offer.discountValue}% discount`
                            : ` ₹${offer.discountValue} flat discount`}
                        </div>
                      </div>

                      <div style={{ textAlign: "right", marginLeft: "20px" }}>
                        <div style={{ 
                          fontSize: "18px", 
                          fontWeight: "bold", 
                          color: selectedOfferIndex === index ? "#667eea" : "#666",
                          marginBottom: "5px"
                        }}>
                          -₹{offer.discount.toLocaleString()}
                        </div>
                        <div style={{ 
                          fontSize: "16px", 
                          color: "#666",
                          textDecoration: "line-through"
                        }}>
                          ₹{resultData.basePrice.toLocaleString()}
                        </div>
                        <div style={{ 
                          fontSize: "20px", 
                          fontWeight: "bold", 
                          color: selectedOfferIndex === index ? "#667eea" : "#333"
                        }}>
                          ₹{offer.finalPrice.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Click hint */}
                    <div style={{
                      marginTop: "10px",
                      textAlign: "center",
                      fontSize: "12px",
                      color: selectedOfferIndex === index ? "#667eea" : "#999",
                      fontStyle: "italic"
                    }}>
                      {selectedOfferIndex === index ? "Currently selected" : "Click to select this offer"}
                    </div>
                  </div>
                ))}
              </div>
{/* 
              <div style={{
                marginTop: "25px",
                padding: "20px",
                background: "#f0f4ff",
                borderRadius: "10px",
                textAlign: "center"
              }}>
                <h4 style={{ margin: "0 0 10px 0", color: "#667eea" }}>
                  💡 Pro Tip
                </h4>
                <p style={{ margin: "0", color: "#666", fontSize: "14px", lineHeight: "1.4" }}>
                  Click on any offer above to select it and see the updated pricing details. 
                  You can choose any offer based on your preference or existing bank relationships.
                </p>
              </div> */}
            </div>
          </div>
        )}

        {/* Main Results Card */}
        <div className="discount-card-main" style={{ 
          opacity: processingPayment ? 0.8 : 1,
          pointerEvents: processingPayment ? "none" : "auto"
        }}>
          {/* Header */}
          <div className={`discount-header ${hasDiscount && !isError ? 'success' : 'error'}`}>
            <div style={{ fontSize: "48px", marginBottom: "10px",textAlign: "center" }}>
              {hasDiscount && !isError ? "🎉" : "😔"}
            </div>
            <h2 style={{ margin: "0", fontSize: "24px", fontWeight: "bold",textAlign: "center",color: "#fff" }}>
              {hasDiscount && !isError ? "Great News!" : "No Offers Available"}
            </h2>
            <p style={{ margin: "8px 0 0 0", fontSize: "16px", opacity: "0.9",textAlign: "center",color: "#fff" }}>
              {hasDiscount && !isError 
                ? hasMultipleOffers 
                  ? `${resultData.allOffers.length} offers found! ${selectedOffer?.isBestOffer ? "Showing the best one." : "Custom selection active."}`
                  : "You've got a fantastic discount!" 
                : "Keep checking for future offers"}
            </p>
          </div>

          {/* Main Content */}
          <div className="discount-content-main">
            {/* Selected Offer Details */}
            {hasDiscount && !isError && selectedOffer && (
              <div style={{
                background: "linear-gradient(135deg, #f0f4ff, #e6eeff)",
                border: "2px solid #667eea",
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "25px",
                textAlign: "center",
                position: "relative"
              }}>
                {selectedOffer.isBestOffer && (
                  <div style={{
                    position: "absolute",
                    top: "-10px",
                    right: "20px",
                    background: "linear-gradient(45deg, #667eea, #764ba2)",
                    color: "white",
                    padding: "5px 15px",
                    borderRadius: "15px",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    🏆 BEST OFFER
                  </div>
                )}
                <div style={{ fontSize: "20px", marginBottom: "10px" }}>
                  {selectedOffer.isPersonalized ? "🌟" : "💳"}
                </div>
                <h3 style={{ 
                  color: "#667eea", 
                  margin: "0 0 10px 0", 
                  fontSize: "18px",
                  fontWeight: "bold"
                }}>
                  Currently Selected: {selectedOffer.bank} Bank
                </h3>
                <p style={{ 
                  color: "#764ba2", 
                  margin: "0", 
                  fontSize: "14px",
                  fontWeight: "500"
                }}>
                  {selectedOffer.isPersonalized ? "🌟 Personalized Offer" : "🎯 Standard Offer"}
                </p>
                <p style={{ 
                  color: "#666", 
                  margin: "10px 0 0 0", 
                  fontSize: "13px"
                }}>
                  {selectedOffer.discountName}
                </p>
              </div>
            )}

            {/* Pricing Breakdown */}
            <div style={{
              background: "#f8f9fa",
              borderRadius: "12px",
              padding: "25px",
              marginBottom: "25px"
            }}>
              <h3 style={{ 
                margin: "0 0 20px 0", 
                color: "#333", 
                textAlign: "center",
                fontSize: "20px",
                fontWeight: "bold"
              }}>
                💰 Pricing Details
              </h3>

              <div>
                {/* Base Price */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 0",
                  borderBottom: "1px solid #e0e0e0"
                }}>
                  <span style={{ fontSize: "16px", color: "#666" }}>Base Price:</span>
                  <span style={{ fontSize: "18px", fontWeight: "bold", color: "#333" }}>
                    ₹{resultData.basePrice?.toLocaleString() || '0'}
                  </span>
                </div>

                {/* Selected Discount */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 0",
                  borderBottom: "1px solid #e0e0e0"
                }}>
                  <span style={{ fontSize: "16px", color: "#666" }}>
                    Selected Discount:
                  </span>
                  <span style={{ 
                    fontSize: "18px", 
                    fontWeight: "bold", 
                    color: currentDiscount > 0 ? "#667eea" : "#999" 
                  }}>
                    {currentDiscount > 0 ? `-₹${currentDiscount?.toLocaleString()}` : "₹0"}
                  </span>
                </div>

                {/* Final Price */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 0 5px 0",
                  marginTop: "10px"
                }}>
                  <span style={{ fontSize: "18px", color: "#333", fontWeight: "bold" }}>
                    Final Price:
                  </span>
                  <span style={{ 
                    fontSize: "24px", 
                    fontWeight: "bold", 
                    color: currentDiscount > 0 ? "#667eea" : "#333"
                  }}>
                    ₹{currentFinalPrice?.toLocaleString() || resultData.basePrice?.toLocaleString() || '0'}
                  </span>
                </div>
              </div>

              {/* Savings Highlight */}
              {currentDiscount > 0 && !isError && (
                <div style={{
                  background: "linear-gradient(45deg, #667eea, #764ba2)",
                  color: "white",
                  padding: "15px",
                  borderRadius: "10px",
                  textAlign: "center",
                  marginTop: "20px"
                }}>
                  <div style={{ fontSize: "20px", marginBottom: "5px" }}>
                    💰
                  </div>
                  <div style={{ fontSize: "18px", fontWeight: "bold" }}>
                    You save: ₹{currentDiscount?.toLocaleString()}!
                  </div>
                  {selectedOffer?.isBestOffer && (
                    <div style={{ fontSize: "14px", marginTop: "5px", opacity: "0.9" }}>
                      This is your best available offer
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ textAlign: "center", marginTop: "25px" }}>
              <button
                onClick={onBackToForm}
                disabled={processingPayment}
                className="discount-button secondary"
              >
                Check Another Product
              </button>

              {currentDiscount > 0 && !isError && (
                <button
                  onClick={handleProceedWithSelectedOffer}
                  disabled={processingPayment}
                  className={`discount-button primary ${processingPayment ? 'processing' : ''}`}
                >
                  {processingPayment ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div className="spinner"></div>
                      Processing...
                    </span>
                  ) : (
                    `Proceed with ${selectedOffer?.bank} Bank`
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Customer Banks */}
        {resultData.customerBanks && resultData.customerBanks.length > 0 && (
          <div className="discount-card-main" style={{ marginTop: "20px" }}>
            <div className="discount-content-main">
              <h4 style={{ margin: "0 0 15px 0", color: "#667eea", textAlign: "center" }}>
                🏦 Your Registered Banks
              </h4>
              <div style={{ textAlign: "center" }}>
                {resultData.customerBanks.map((bank, index) => (
                  <div key={index} style={{
                    display: "inline-block",
                    background: "linear-gradient(135deg, #f0f4ff, #e6eeff)",
                    padding: "8px 15px",
                    margin: "5px",
                    borderRadius: "20px",
                    fontSize: "14px",
                    color: "#667eea",
                    border: "2px solid #667eea",
                    fontWeight: "500"
                  }}>
                    {bank}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscountResultsPage;