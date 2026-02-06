# Impairments-Assist: AI-Powered Multi-Modal Accessibility Platform

**A submission for the NTU IEEE Hackathon 2026**

Impairments-Assist is a proactive accessibility tool designed to bridge the digital gap for users with Visual, Auditory, and Cognitive impairments. By leveraging **Google Gemini AI** and **Three.js**, the platform transforms standard web content into accessible formats in real-time.

---

## ✨ Core Features

### 🤟 Auditory Mode (SGSL Integration)
- **3D Sign Language Avatar:** Uses a custom-built Three.js humanoid model to sign Singapore Sign Language (SGSL) glosses based on text input.
- **Originality:** Unlike video-based solutions, this is a real-time 3D rendered model, allowing for dynamic interaction and lower bandwidth usage.

### 🧠 Cognitive Mode (Gemini AI)
- **Proactive Assistance:** Tracks user interactions to detect "stuck" states (e.g., rapid hovering or lack of progress) and offers AI-powered guidance.
- **Easy-Read Transformation:** Uses the Gemini 1.5 Flash model to simplify complex language into "plain English" or bullet points for easier processing.

### 👁️ Visual Mode
- **High-Contrast Narrator:** Integrated Text-to-Speech (TTS) with synchronized word highlighting to assist users with low vision or dyslexia.

---

## 🛠️ Tech Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **3D Engine:** Three.js
- **Intelligence:** Google Gemini API (Generative AI SDK)
- **Icons:** Lucide React

---

## 🚀 Setup & Installation for Judges

To run the project locally and verify the implementation, please follow these steps:

### 1. Clone & Install
```bash
git clone https://github.com/ayman-rshd1711/Hackathon001.git
cd Hackathon001
npm install
```

### 2. Environment Configuration
```bash
For security, the API key is not included in the repository.

Create a file named .env.local in the root folder.

Copy the variable name from .env.example:

Plaintext
VITE_API_KEY=your_actual_gemini_api_key_here
Save the file
```

### 3. Launch Development Server
```bash
Bash
npm run dev
Open http://localhost:5173 in your browser.
```