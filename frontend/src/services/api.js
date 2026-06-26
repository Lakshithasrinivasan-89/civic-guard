const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Sends a civic issue image and location to the backend for analysis.
 * @param {File} imageFile - The uploaded image file
 * @param {string} location - The location of the issue
 * @returns {Promise<object>} API response containing multi-agent analysis results
 */
export async function analyzeCivicIssue(imageFile, location, manualCategory = '', manualDescription = '') {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('location', location);
  
  if (manualCategory) {
    formData.append('manualCategory', manualCategory);
  }
  if (manualDescription) {
    formData.append('manualDescription', manualDescription);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      body: formData,
      // Note: Do not set Content-Type header; fetch will set it automatically with boundary for FormData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Server error occurred during analysis.');
    }
    return data;
  } catch (error) {
    console.error('API Error in analyzeCivicIssue:', error);
    throw error;
  }
}

/**
 * Checks the status of the backend API and if the Gemini API Key is configured.
 * @returns {Promise<object>}
 */
export async function checkBackendStatus() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error('Backend health check failed');
    }
    return await response.json();
  } catch (error) {
    console.error('API Error in checkBackendStatus:', error);
    throw error;
  }
}
