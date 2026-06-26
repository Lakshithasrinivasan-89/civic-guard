# CivicGuard AI – Smart City Multi-Agent System

CivicGuard AI is a hackathon-ready MVP designed to revolutionize local governance and citizen reporting. It allows a citizen to upload an image of a civic issue (such as a pothole, garbage dump, broken streetlight, water leakage, or fallen tree) and enter its location. 

Instead of a simple chatbot, CivicGuard AI uses a **4-stage sequential Multi-Agent AI Workflow** powered by Google Gemini to analyze, triage, route, and draft formal reports for the issue.

---

## 🤖 Multi-Agent AI Architecture

The application coordinates four specialized agents in a sequence, passing state from one agent to the next:

```mermaid
graph TD
    A[Citizen Uploads Image & Location] --> B[Agent 1: Issue Detection Agent]
    B -->|Category, Description, Confidence| C[Agent 2: Severity Assessment Agent]
    C -->|Urgency: Low/Medium/High/Critical & Reason| D[Agent 3: Department Routing Agent]
    D -->|Responsible Department & Reason| E[Agent 4: Complaint Generation Agent]
    E -->|Official Civic Complaint Draft| F[Citizen Dashboard Results]
```

1. **Agent 1: Issue Detection Agent (Multimodal Vision)**
   - **Role:** Analyzes the uploaded image.
   - **Task:** Identifies the issue category, creates a concise description, and returns a confidence score.
2. **Agent 2: Severity Assessment Agent**
   - **Role:** Evaluates public safety, environmental, and structural risks.
   - **Task:** Classifies the urgency as `Low`, `Medium`, `High`, or `Critical` with a detailed justification.
3. **Agent 3: Department Routing Agent**
   - **Role:** Maps the issue to municipal logistics.
   - **Task:** Assigns the responsible municipal branch (e.g., Road Maintenance, Sanitation, Water Supply, Electricity, Parks) with reasoning.
4. **Agent 4: Complaint Generation Agent**
   - **Role:** Document generation specialist.
   - **Task:** Aggregates all parameters (Issue, Location, Severity, Department, Actions) into a formal, professional civic complaint.

---

## ⚡ Tech Stack

- **Frontend:** React (Vite), Tailwind CSS (v3), Lucide Icons
- **Backend:** Node.js, Express, Multer (Memory Storage)
- **AI Engine:** Google Gemini SDK (`@google/genai`) using `gemini-2.5-flash` with responseSchema constraints.

---

## 🛠️ Local Installation & Setup

Follow these simple steps to run the application locally for your demonstration.

### Prerequisites
- Node.js (version 18 or higher)
- npm (Node Package Manager)

### Step 1: Set up the Backend
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Open the `.env` file and enter your Google Gemini API Key:
   ```env
   PORT=5000
   GEMINI_API_KEY=AIzaSy...your_real_key_here
   ```
   > [!NOTE]
   > If you do not have a Gemini API key yet, you can leave it empty. The backend will automatically trigger **Mock Demo Mode**, which simulates the multi-agent pipeline with realistic latency and mock data so your presentation is always demo-ready!

4. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend will start at `http://localhost:5000`. You can test health at `http://localhost:5000/api/health`.

### Step 2: Set up the Frontend
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will start at `http://localhost:5173`. Open this URL in your web browser.

---

## 🎨 Design Features (Aesthetics)
- **Glassmorphism Theme:** Elegant semi-transparent cards, dark mode backdrop gradients, and glowing ambient active states.
- **Visual Pipeline:** A live timeline animation showing each agent "thinking" in sequence.
- **Dynamic Severity Badges:** Colors and gauges auto-adapt (Green for low, Red with neon ping alerts for critical).
- **Clipboard Utility:** Copies the formal complaint template in one-click with live success confirmation.
