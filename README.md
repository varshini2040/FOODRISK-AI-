# FoodRisk AI

FoodRisk AI estimates food spoilage and expiry risk from food and storage details. The React frontend calls an Express API. The backend requests risk predictions from a Flask machine-learning service and stores prediction data in MongoDB. It has a local fallback risk calculation when the ML service is unavailable.

The current ML model accepts structured, tabular inputs; it does not classify images. `dataset/perishable_goods_management.csv` is included, but the current training script generates synthetic examples and does not train from that CSV.

## Project structure

```text
FoodRisk-AI/
|-- .github/                          # Repository tooling
|-- backend/
|   |-- server.js                     # Express process entry point
|   |-- Dockerfile
|   |-- package.json
|   |-- package-lock.json
|   `-- src/
|       |-- app.js                    # Middleware, DB startup, and API mounts
|       |-- config/database.js        # MongoDB connection
|       |-- controllers/
|       |   |-- authController.js     # Authentication and current-user handlers
|       |   `-- predictionController.js # Prediction, history, dashboard handlers
|       |-- middleware/auth.js        # JWT authentication
|       |-- models/
|       |   |-- User.js
|       |   `-- Prediction.js
|       `-- routes/
|           |-- authRoutes.js
|           `-- predictionRoutes.js
|-- dataset/
|   `-- perishable_goods_management.csv
|-- frontend/
|   |-- index.html
|   |-- vite.config.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env                          # VITE_API_URL
|   |-- Dockerfile
|   |-- nginx.conf
|   `-- src/
|       |-- index.jsx                 # React entry point
|       |-- App.jsx                   # Page selection and prediction flow
|       |-- components/
|       |   |-- Navbar.jsx
|       |   |-- icons.js
|       |   `-- shared.jsx
|       |-- pages/
|       |   |-- Home.jsx
|       |   |-- Prediction.jsx
|       |   |-- Results.jsx
|       |   |-- Dashboard.jsx
|       |   |-- History.jsx
|       |   `-- About.jsx
|       `-- styles/                   # Global, responsive, and page styles
|-- ml-service/
|   |-- app.py                        # Flask predict and health endpoints
|   |-- model.py                      # Synthetic data generation and training
|   |-- food_expiry_risk_model.pkl    # Trained model
|   |-- scaler.pkl                    # Feature scaler
|   |-- mappings.json                 # Encoded category mappings
|   |-- requirements.txt
|   `-- Dockerfile
|-- docker-compose.yml
`-- README.md
```

## Requirements

Local development requires Node.js 18 or newer, Python 3.11 or newer, and MongoDB 6 or newer. Docker Desktop with Docker Compose is also supported.

## Run locally

Start MongoDB first. To run the MongoDB service from this project's Compose file:

```powershell
docker compose up -d mongodb
```

Create or update `backend/.env` for that Compose MongoDB instance:

```dotenv
PORT=5000
MONGO_URI=mongodb://admin:password@localhost:27017/Food_Risk?authSource=admin
JWT_SECRET=replace-with-a-local-secret
ML_SERVICE_URL=http://localhost:5001
```

The `admin` / `password` values match the development credentials in `docker-compose.yml`. If you use a separate MongoDB instance without authentication, set `MONGO_URI=mongodb://localhost:27017/Food_Risk` instead.

Set `frontend/.env` to point the frontend at the backend:

```dotenv
VITE_API_URL=http://localhost:5000
```

Start the ML service in one PowerShell terminal:

```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Start the backend in a second terminal:

```powershell
cd backend
npm install
npm run dev
```

Start the frontend in a third terminal:

```powershell
cd frontend
npm install
npm run dev
```

Local URLs: frontend `http://localhost:3001`, backend `http://localhost:5000`, and ML service `http://localhost:5001`.

## Run with Docker Compose

From the project root, build and start all services:

```powershell
docker compose up --build
```

Compose exposes the frontend at `http://localhost:3000`, backend at `http://localhost:5000`, ML service at `http://localhost:5001`, and MongoDB on port `27017`. Stop the services with `docker compose down`. MongoDB data is kept in the `mongodb_data` volume.

## API endpoints

### Backend

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Authenticate a user |
| `GET` | `/api/auth/me` | Get the authenticated user |
| `POST` | `/api/predictions` | Create and save a prediction |
| `GET` | `/api/predictions` | Read prediction history |
| `GET` | `/api/predictions/stats/dashboard` | Read dashboard statistics |
| `GET` | `/api/predictions/:id` | Read one saved prediction |

The frontend currently includes Home, Prediction, Results, Dashboard, History, and About pages. Authentication endpoints remain available in the backend, but the frontend does not currently have Login or Register pages.

### ML service

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | ML service health check |
| `POST` | `/predict` | Estimate risk from food and storage fields |

## Train the model

From the `ml-service` directory, run:

```powershell
python model.py
```

Training uses generated synthetic examples and writes `food_expiry_risk_model.pkl`, `scaler.pkl`, and `mappings.json` in `ml-service`. It prints MSE, RMSE, and R-squared metrics for its held-out split.
