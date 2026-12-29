# 🧠 FoodRisk AI

FoodRisk AI is a machine-learning-based web application designed to
predict food expiry/spoilage risk based on food characteristics,
storage conditions, temperature, packaging, handling and other factors.

## Features

- Food expiry risk prediction
- Low, Medium and High risk classification
- Risk score calculation
- Prediction history
- User authentication
- Dashboard analytics
- Food safety recommendations
- MongoDB prediction storage

## Technologies Used

### Frontend
- React.js
- Vite
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- JWT Authentication

### Machine Learning
- Python
- Flask
- Pandas
- NumPy
- Scikit-learn
- Joblib

## Project Structure

foodrisk-ai/
├── frontend/
├── backend/
├── ml-service/
├── dataset/
└── README.md

## How to Run

### 1. Clone Repository

git clone <repository-url>

cd foodrisk-ai

### 2. Start ML Service

cd ml-service

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

python app.py

ML service runs on:

http://127.0.0.1:5001

### 3. Start Backend

Open another terminal:

cd backend

npm install

npm run dev

### 4. Start Frontend

Open another terminal:

cd frontend

npm install

npm run dev

Open the application in your browser.

## Machine Learning Inputs

The model uses food and storage-related parameters such as:

- Food Category
- Storage Condition
- Storage Temperature
- Humidity
- Packaging Type
- Handling Score
- Transportation Time
- Spoilage Sensitivity
- Previous Temperature Abuse
- Days Since Purchase
- Days Until Expiry

## Prediction Output

FoodRisk AI predicts:

- Low Risk
- Medium Risk
- High Risk

along with a risk score and food safety recommendations.

## Dataset

The dataset used for model training is available in the `dataset`
directory.

## Author

Developed as an academic machine learning and full-stack web project.
