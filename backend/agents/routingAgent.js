const { ai } = require('../services/geminiService');

/**
 * Agent 3: Department Routing Agent
 * Determines which municipal department is responsible for resolving the civic issue.
 * 
 * @param {object} issueData - Data from Agent 1 ({ category, description })
 * @param {object} severityData - Data from Agent 2 ({ severity, reasoning })
 * @returns {Promise<{department: string, reasoning: string}>}
 */
async function runRoutingAgent(issueData, severityData) {
  const prompt = `You are a Government Department Routing Agent. Determine which municipal department is responsible.
  
Civic Issue: ${issueData.category}
Description: ${issueData.description}
Severity Level: ${severityData.severity}

Standard municipal departments include:
- Road Maintenance (for potholes, broken pavements, road blocks)
- Sanitation (for garbage dumps, littering, overflowing bins, dead animals)
- Water Supply (for pipe leakages, sewage overflow, water shortages)
- Electricity Department (for broken streetlights, hanging power lines, power outages)
- Parks Department (for fallen trees, overgrown grass in public parks, damaged playground equipment)
If the issue does not fit these exactly, route it to the closest appropriate municipal department.
Return the responsible department name and a clear reasoning of why they should handle this task.`;

  const schema = {
    type: "OBJECT",
    properties: {
      department: { 
        type: "STRING", 
        description: "The name of the responsible municipal department (e.g., Road Maintenance, Sanitation, Water Supply, Electricity Department, Parks Department, etc.)"
      },
      reasoning: { 
        type: "STRING", 
        description: "The reasoning behind routing this issue to this specific department." 
      }
    },
    required: ["department", "reasoning"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const resultText = response.text;
    return JSON.parse(resultText);
  } catch (error) {
    console.error("Error in Department Routing Agent:", error);
    throw new Error(`Department Routing Agent failed: ${error.message}`);
  }
}

module.exports = runRoutingAgent;
