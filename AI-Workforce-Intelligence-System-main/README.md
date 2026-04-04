# AI Workforce Intelligence Platform

An advanced AI-powered HR analytics platform designed to predict employee attrition and burnout risk using machine learning.

## Project Structure

```
ai-hr-analytics/
├── backend/
│   ├── main.py            # FastAPI entry point (REST API)
│   ├── models/            # Trained ML models (.pkl)
│   │   ├── attrition_model.pkl
│   │   └── burnout_model.pkl
│   ├── scripts/           # ML Pipeline scripts (Data cleaning, training)
│   │   ├── clean_data.py
│   │   ├── data_encoding.py
│   │   ├── train_attrition.py
│   │   └── train_burnout.py
│   └── requirements.txt   # Backend dependencies
├── frontend/
│   └── react-app/         # Vite + React Dashboard
├── dataset/
│   ├── raw/               # Original HR datasets
│   └── processed/         # Cleaned and encoded data for training
└── README.md              # Project documentation
```

## Getting Started

### 1. Prerequisites
- Python 3.8+
- Node.js & npm

### 2. Backend Setup
1. Navigate to `backend/`:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
2. Start the API:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8002
   ```

### 3. Frontend Setup
1. Navigate to `frontend/react-app/`:
   ```bash
   cd frontend/react-app
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

## ML Pipeline
You can re-train models or process data using the scripts in `backend/scripts/`. All scripts use relative paths and will automatically look for data in the `dataset/` folder.

Example:
```bash
python backend/scripts/train_attrition.py
```

## Features
- **Attrition Analysis**: Predicts if an employee is likely to leave based on IBM's HR Analytics dataset.
- **Burnout Risk**: Analyzes mental fatigue and resource allocation to prevent workforce exhaustion.
- **Strategic Recommendations**: Provides AI-driven action items for HR managers.
