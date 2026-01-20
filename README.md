# Seva Sathi: AI-Powered Government Scheme Finder

**Seva Sathi** (formerly Auto-Gov) is a web application designed to help Indian citizens discover government schemes they are eligible for. Built with a "Google-first" philosophy, it leverages Material Design and is capable of integrating with Firebase and Vertex AI.

## 🚀 Features

- **Pan-India Support**: Filter schemes by any Indian State or Union Territory.
- **Smart Matching Logic**: Matches users based on Age, Gender, Income, Occupation, and Category.
- **Multilingual UI**: Architecture ready for multiple Indian languages.
- **Premium Design**: Built with Google Material Design 3 principles for a clean, professional look.
- **AI-Ready**: Designed to integrate with Vertex AI for simplifying scheme descriptions.

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Custom Material Theme), Vanilla JavaScript.
- **Backend (Proposed)**: Firebase Cloud Functions (Node.js).
- **Database (Proposed)**: Firestore / Realtime Database.
- **AI (Proposed)**: Google Vertex AI / Cloud Natural Language API.

## 🏃‍♂️ How to Run

1.  Clone this repository or download the source code.
2.  Open the project folder.
3.  Open `public/index.html` in your web browser.
4.  Enter your details (e.g., *Age: 25, State: Tamil Nadu*) and click **Find Schemes**.

## 📂 Project Structure

```text
auto-gover/
├── public/
│   ├── css/
│   │   └── style.css       # Material Design Theme & Styles
│   ├── js/
│   │   └── app.js          # Logic for form handling and matching
│   └── index.html          # Main application entry point
├── data/
│   └── schemes_seed.json   # Sample scheme data for prototyping
├── functions/              # Firebase Cloud Functions (Placeholder)
└── README.md               # Project Documentation
```

## 🔮 Future Roadmap

- Integrate **Vertex AI** to translate and simplify scheme details in real-time.
- Connect to a live **Firestore** database.
- Implement **Dialogflow** chatbot for conversational search.
