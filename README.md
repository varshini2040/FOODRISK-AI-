# FoodRisk AI

FoodRisk AI is a web application for estimating food spoilage and expiry risk from food and storage details. The React frontend calls an Express API, which stores predictions in MongoDB and requests a risk estimate from a Flask machine-learning service. The backend has a local fallback calculation when the ML service is unavailable.

The current model uses structured, tabular inputs. It does not classify food from images. `dataset/perishable_goods_management.csv` is included in the project, but `ml-service/model.py` currently trains on generated synthetic data rather than that CSV.

## Project structure

```text
FoodRisk-AI/
|-- .github/                            # Repository tooling and automation
|-- backend/
|   |-- server.js                       # Express server entry point
|   |-- Dockerfile
|   |-- package.json
|   |-- package-lock.json
|   `-- src/
|       |-- app.js                      # Middleware, database startup, API mounts
|       |-- config/database.js          # MongoDB connection
|       |-- controllers/
|       |   |-- authController.js       # Register, login, current-user handlers
|       |   `-- predictionController.js # Prediction, history, and dashboard handlers
|       |-- middleware/auth.js          # JWT authentication helpers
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
|   |-- .env                            # VITE_API_URL configuration
|   |-- Dockerfile
|   |-- nginx.conf
|   `-- src/
|       |-- index.jsx                  # React entry point
|       |-- App.jsx                    # Page selection and prediction flow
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
|       `-- styles/
|           |-- About.css
|           |-- App.css
|           |-- Dashboard.css
|           |-- Global.css
|           |-- History.css
|           |-- Home.css
|           |-- Navbar.css
|           |-- Prediction.css
|           |-- Responsive.css
|           `-- Results.css
|-- ml-service/
|   |-- app.py                         # Flask prediction and health API
|   |-- model.py                       # Synthetic data generation and model training
|   |-- food_expiry_risk_model.pkl     # Trained model
|   |-- scaler.pkl                     # Feature scaler
|   |-- mappings.json                  # Encoded category mappings
|   |-- requirements.txt
|   `-- Dockerfile
|-- docker-compose.yml
`-- README.md
```

## Requirements

For local development, install Node.js 18 or newer, Python 3.11 or newer, and MongoDB 6 or newer. Docker Desktop with Docker Compose can run the full stack instead.

## Run locally

Run MongoDB first. You can use a local MongoDB instance or start only the database from the project root:

```powershell
docker compose up -d mongodb
```

The Compose MongoDB service uses the `admin` / `password` development credentials shown in `docker-compose.yml`. Create or update `backend/.env` with these local settings:

```dotenv
PORT=5000
MONGO_URI=mongodb://admin:password@localhost:27017/Food_Risk?authSource=admin
JWT_SECRET=replace-with-a-local-secret
ML_SERVICE_URL=http://localhost:5001
```

If you use a separate MongoDB instance without authentication, set `MONGO_URI=mongodb://localhost:27017/Food_Risk` instead.

The frontend reads `frontend/.env`. Set the API URL to the backend address:

```dotenv
VITE_API_URL=http://localhost:5000
```

Start the ML service in one terminal:

```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Start the backend in another terminal:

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

Vite serves the local frontend at `http://localhost:3001`. The backend listens on port `5000`, and the ML service listens on port `5001`.

## Run with Docker Compose

From the project root, build and start the services:

```powershell
docker compose up --build
```

The Compose setup exposes the frontend at `http://localhost:3000`, the backend at `http://localhost:5000`, the ML service at `http://localhost:5001`, and MongoDB at port `27017`. Stop the services with `docker compose down`. MongoDB data is stored in the named `mongodb_data` volume.

## API endpoints

### Backend

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Authenticate a user |
| `GET` | `/api/auth/me` | Get the authenticated user |
| `POST` | `/api/predictions` | Create and save a risk prediction |
| `GET` | `/api/predictions` | Read prediction history |
| `GET` | `/api/predictions/stats/dashboard` | Read dashboard statistics |
| `GET` | `/api/predictions/:id` | Read a saved prediction |

The current frontend includes Home, Prediction, Results, Dashboard, History, and About pages. Authentication endpoints are available in the backend, but Login and Register pages are not currently included in the frontend.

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

Training uses generated synthetic examples and writes `food_expiry_risk_model.pkl`, `scaler.pkl`, and `mappings.json` in the `ml-service` directory. The training script also prints MSE, RMSE, and R-squared evaluation metrics.
