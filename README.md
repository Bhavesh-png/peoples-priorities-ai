<div align="center">
  <img src="client/public/favicon.ico" alt="Logo" width="80" height="80">
  <h3 align="center">People's Priorities AI</h3>
  <p align="center">
    Turning Citizens' Voices into Actionable Development Priorities.
    <br />
    <br />
    <a href="https://github.com/your-username/peoples-priorities-ai/issues">Report Bug</a>
    ·
    <a href="https://github.com/your-username/peoples-priorities-ai/issues">Request Feature</a>
  </p>
</div>

## 🌟 About The Project

**People's Priorities AI** is a civic engagement platform built for the **Build with AI: Code for Communities Hackathon**. 

It empowers citizens to submit local development requests through multiple mediums (text, voice, images). The platform then leverages advanced AI models to analyze these submissions, detect recurring civic problems, identify geographical hotspots, and cross-reference them with demographic and infrastructure data. The end goal is to provide Members of Parliament (MPs) and local government officials with data-driven, AI-recommended priority projects.

### ✨ Key Features

* **🎙️ Multi-modal Submissions:** Citizens can submit issues using text, voice recordings, or images.
* **🧠 AI Issue Analysis:** Powered by NVIDIA NIM (LLaMA 3.1 70B & Vision models), the platform automatically extracts the problem, location, urgency, and categorizes the issue.
* **🗺️ Real-time Geolocation Heatmap:** Visualizes problem hotspots across the constituency using interactive maps.
* **📊 MP Analytics Dashboard:** A comprehensive, data-rich dashboard for government officials to track issues, view sentiment analysis, and monitor active government schemes.
* **🎯 AI Priority Recommendations:** The AI automatically generates actionable project proposals (with budget estimates and timelines) based on the most critical citizen complaints.
* **💬 AI Constituency Chatbot:** An intelligent assistant that helps officials query constituency data and development insights instantly.
* **🌍 Multilingual Support:** Built-in AI translation ensures citizens can submit issues in their native languages.

### 🛠️ Built With

* **Frontend:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
* **Styling & UI:** [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/) (Animations), [Lucide Icons](https://lucide.dev/)
* **Maps & Charts:** [React-Leaflet](https://react-leaflet.js.org/), [Recharts](https://recharts.org/)
* **AI Integration:** [NVIDIA NIM API](https://build.nvidia.com/) (Llama 3.1 70B Instruct, Llama 3.2 90B Vision)
* **Backend/Auth:** [Firebase](https://firebase.google.com/)

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites

* Node.js (v18 or higher)
* npm or yarn
* An NVIDIA API Key (for AI features)
* A Firebase Project (for Auth & Database)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/peoples-priorities-ai.git
   cd peoples-priorities-ai/client
   ```

2. **Install NPM packages**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the `client` directory and add your API keys (see `.env.example` for reference):
   ```env
   VITE_NVIDIA_API_KEY="your-nvidia-api-key"
   
   VITE_FIREBASE_API_KEY="your-firebase-api-key"
   VITE_FIREBASE_AUTH_DOMAIN="your-domain.firebaseapp.com"
   VITE_FIREBASE_PROJECT_ID="your-project-id"
   VITE_FIREBASE_STORAGE_BUCKET="your-bucket.appspot.com"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
   VITE_FIREBASE_APP_ID="your-app-id"
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser to view the application.

---

## 📱 Screenshots

*(Add your screenshots here before submitting!)*

* **Landing Page:** `![Landing Page](path-to-image)`
* **MP Dashboard:** `![Dashboard](path-to-image)`
* **Hotspot Heatmap:** `![Heatmap](path-to-image)`
* **Citizen Portal:** `![Portal](path-to-image)`

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">
  <b>Built with ❤️ for the Code for Communities Hackathon</b>
</div>
