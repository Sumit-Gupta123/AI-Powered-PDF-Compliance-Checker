# 🦙 AI-Powered PDF Compliance Checker (Local)

A **privacy-focused**, local-first web application that audits PDF documents against custom rules using **Meta's Llama 3.1** (running via Ollama).

This app allows users to upload a PDF (contracts, invoices, reports), define rules in plain English (e.g., *"The document must mention a warranty period"*), and receive an instant Pass/Fail analysis with supporting evidence—all without your data ever leaving your computer.

## 🚀 Features

  * **100% Local & Free:** Runs entirely on your machine using Ollama. No API fees, no data privacy concerns.
  * **Smart PDF Parsing:** Extracts text from uploaded documents (optimized for 2–10 pages).
  * **Llama 3.1 Intelligence:** Uses the latest open-source model for high-accuracy reasoning and JSON extraction.
  * **Evidence Extraction:** The AI quotes the specific sentence in the document that triggered the decision.
  * **Modern UI:** Built with **Next.js 14/15** and **Tailwind CSS** for a clean, responsive experience.

-----

## 🛠️ Tech Stack

### **Frontend**

  * **Framework:** Next.js (React)
  * **Language:** TypeScript
  * **Styling:** Tailwind CSS
  * **Network:** Fetch API (Multipart Form Data)

### **Backend**

  * **Framework:** FastAPI (Python)
  * **PDF Engine:** `pypdf`
  * **AI Engine:** Ollama (Local Inference)
  * **Interface:** OpenAI Python SDK (configured for local `localhost:11434`)

-----

## 📋 Prerequisites

Before running the app, ensure you have the following installed:

1.  **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2.  **Python** (v3.8 or higher) - [Download](https://www.python.org/)
3.  **Ollama** - [Download from ollama.com](https://ollama.com/)

-----

## ⚙️ Installation & Setup

### 1\. Prepare the AI Model

Open your terminal and download the Llama 3.1 model. This may take a few minutes (it is approx 4.7GB).

```bash
ollama pull llama3.1
```

### 2\. Backend Setup (Python)

Navigate to your project folder and set up the Python environment.

```bash
# 1. Create a virtual environment (Recommended)
python -m venv venv

# 2. Activate the environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# 3. Install dependencies
pip install fastapi uvicorn python-multipart pypdf openai
```

*Note: We use the `openai` library because Ollama is compatible with the OpenAI API format, making integration easy.*

### 3\. Frontend Setup (Next.js)

Open a **new** terminal window in the project root.

```bash
# Install Node modules
npm install
```

-----

## 🏃‍♂️ How to Run

You need **three** terminal processes running simultaneously for the app to work.

### Terminal 1: The AI Server (Ollama)

```bash
ollama serve
```

*If Ollama is already running in your system tray (Mac/Windows), you can skip this step.*

### Terminal 2: The Backend API

```bash
python main.py
```

*The server will start at `http://localhost:8000`*

### Terminal 3: The Frontend UI

```bash
npm run dev
```

*The app will open at `http://localhost:3000`*

-----

## 📖 Usage Guide

1.  **Open App:** Go to `http://localhost:3000` in your browser.
2.  **Upload:** Click "Choose File" and select a PDF (e.g., a rental agreement).
3.  **Define Rules:** Enter up to 3 rules in plain English.
      * *Example:* "The document must state the monthly rent amount."
      * *Example:* "The document must be signed by both parties."
4.  **Check:** Click "Check Document".
5.  **Wait:** Llama 3.1 (8B) usually takes **10–40 seconds** depending on your computer's speed (GPU vs CPU).
6.  **Review:** The table will show Pass/Fail status along with the exact quote from the PDF.

-----

## ⚡ Performance Tips

**Is Llama 3.1 too slow?**
Llama 3.1 (8B) is a powerful model, but it can be slow on laptops without dedicated graphics cards.

**To speed it up (3x Faster):**

1.  Stop the backend.
2.  Run `ollama pull llama3.2` in your terminal.
3.  Edit `main.py`:
    ```python
    MODEL_NAME = "llama3.2"
    ```
4.  Restart `main.py`.

-----

## 🐛 Troubleshooting

| Error Message | Cause | Fix |
| :--- | :--- | :--- |
| `Connection refused` | Ollama is not running | Run `ollama serve` in a terminal. |
| `Model not found` | You haven't downloaded the model | Run `ollama pull llama3.1`. |
| `JSON Decode Error` | Llama hallucinated non-JSON text | Try running the check again, or switch to `llama3.2`. |
| `Network Error` (Frontend) | Backend is off | Ensure `python main.py` is running on port 8000. |

-----

## 📜 License

This project is open-source and available for personal and educational use.