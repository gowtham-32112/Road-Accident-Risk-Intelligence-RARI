# RARI Breakdown/Run Instructions

## 🚀 How to Run

### 1. Backend (Flask)
The backend runs on port `5000`.

```bash
cd backend
pip install -r requirements.txt
python app.py
```

### 2. Frontend (React + Vite)
The frontend runs on port `5173`.

```bash
cd frontend
npm install
npm run dev
```

## 🛠 Features Implemented
- **Data Integration**: Loaded `accidents_2019.csv` with complex header parsing.
- **Risk Scoring**: Custom algorithm (40% accidents, 30% killed, 20% injured, 10% junction risk).
- **Interactive Map**: Leaflet.js visualization of all cities with risk-colored markers.
- **Route Planner**: Select Start/End cities to see risk analysis and path on map.
- **Modern UI**: Dark/Glassmorphism design with TailwindCSS.
