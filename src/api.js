const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';


export const api = {
  // Health check
  healthCheck: async () => {
    try {
      const response = await fetch(`${API_BASE}/api/health`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  },

  // Check discount
  checkDiscount: async (discountData) => {
    try {
      const response = await fetch(`${API_BASE}/api/check-discount`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(discountData)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Discount check failed: ${error.message}`);
    }
  },

  // Get unique brands
  getBrands: async () => {
    try {
      const response = await fetch(`${API_BASE}/api/brands`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Get brands failed: ${error.message}`);
    }
  },

  // Get assets for a specific brand
  getAssets: async (brand) => {
    try {
      const response = await fetch(`${API_BASE}/api/assets/${encodeURIComponent(brand)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Get assets failed: ${error.message}`);
    }
  },

  // Get models for a specific brand and asset
  getModels: async (brand, asset) => {
    try {
      const response = await fetch(`${API_BASE}/api/models/${encodeURIComponent(brand)}/${encodeURIComponent(asset)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Get models failed: ${error.message}`);
    }
  },

  // Submit form (existing)
  submitForm: async (formData) => {
    try {
      const response = await fetch(`${API_BASE}/api/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(`Form submission failed: ${error.message}`);
    }
  }
};

console.log("API_BASE =", API_BASE);

// Export API_BASE for direct use if needed
export { API_BASE };