import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor
import joblib
import random

# Generate synthetic data for training
def generate_synthetic_data(n_samples=10000):
    np.random.seed(42)
    random.seed(42)
    
    food_categories = ['Dairy Products', 'Fresh Vegetables', 'Fruits', 'Bakery Items', 'Seafood', 'Beverages']
    storage_conditions = ['Refrigerated', 'Frozen', 'Room Temperature']
    packaging_types = ['Sealed', 'Vacuum', 'Open', 'Modified Atmosphere']
    sensitivity = ['Low', 'Medium', 'High']
    abuse = ['No', 'Yes']
    
    data = []
    
    for _ in range(n_samples):
        # Randomly select categories
        food = random.choice(food_categories)
        storage = random.choice(storage_conditions)
        packaging = random.choice(packaging_types)
        
        # Generate numerical features with some logic
        temp = random.uniform(-5, 30)
        transport_time = random.uniform(0, 24)
        sensitivity_val = random.choice(sensitivity)
        abuse_val = random.choice(abuse)
        
        # Calculate risk based on factors (simplified)
        risk = 0
        
        # Food category risk
        if food in ['Seafood', 'Dairy Products']:
            risk += random.uniform(20, 40)
        elif food in ['Fresh Vegetables', 'Bakery Items']:
            risk += random.uniform(10, 30)
        else:
            risk += random.uniform(0, 20)
        
        # Storage condition
        if storage == 'Room Temperature':
            risk += random.uniform(15, 35)
        elif storage == 'Refrigerated':
            risk += random.uniform(5, 15)
        else:  # Frozen
            risk += random.uniform(0, 10)
        
        # Packaging
        if packaging == 'Open':
            risk += random.uniform(10, 25)
        elif packaging in ['Sealed', 'Vacuum']:
            risk += random.uniform(0, 10)
        
        # Temperature impact
        if temp > 15:
            risk += (temp - 15) * 2
        elif temp < 0:
            risk += abs(temp) * 0.5
        
        # Transportation time
        risk += transport_time * 1.5
        
        # Sensitivity
        if sensitivity_val == 'High':
            risk += random.uniform(10, 25)
        elif sensitivity_val == 'Medium':
            risk += random.uniform(5, 15)
        
        # Temperature abuse
        if abuse_val == 'Yes':
            risk += random.uniform(15, 30)
        
        # Add some noise
        risk += random.uniform(-5, 5)
        
        # Clamp risk
        risk = max(0, min(100, risk))
        
        data.append({
            'foodCategory': food,
            'storageCondition': storage,
            'packagingType': packaging,
            'storageTemperature': temp,
            'transportationTime': transport_time,
            'spoilageSensitivity': sensitivity_val,
            'previousTemperatureAbuse': abuse_val,
            'riskScore': risk
        })
    
    return pd.DataFrame(data)

# Map categorical variables
def encode_categorical(df):
    food_map = {cat: i for i, cat in enumerate(df['foodCategory'].unique())}
    storage_map = {cond: i for i, cond in enumerate(df['storageCondition'].unique())}
    packaging_map = {pkg: i for i, pkg in enumerate(df['packagingType'].unique())}
    sensitivity_map = {sens: i for i, sens in enumerate(df['spoilageSensitivity'].unique())}
    abuse_map = {ab: i for i, ab in enumerate(df['previousTemperatureAbuse'].unique())}
    
    df['foodCategory'] = df['foodCategory'].map(food_map)
    df['storageCondition'] = df['storageCondition'].map(storage_map)
    df['packagingType'] = df['packagingType'].map(packaging_map)
    df['spoilageSensitivity'] = df['spoilageSensitivity'].map(sensitivity_map)
    df['previousTemperatureAbuse'] = df['previousTemperatureAbuse'].map(abuse_map)
    
    return df, food_map, storage_map, packaging_map, sensitivity_map, abuse_map

# Generate data
print("Generating synthetic data...")
df = generate_synthetic_data(10000)

# Prepare features and target
X = df.drop('riskScore', axis=1)
y = df['riskScore']

# Encode categorical variables
X_encoded, food_map, storage_map, packaging_map, sensitivity_map, abuse_map = encode_categorical(X)

# Split data
X_train, X_test, y_train, y_test = train_test_split(X_encoded, y, test_size=0.2, random_state=42)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train a portable model using the dependencies declared by this project.
# The previous XGBoost artifact was saved with an incompatible sklearn version.
print("Training Random Forest model...")
model = RandomForestRegressor(
    n_estimators=200,
    max_depth=14,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train_scaled, y_train)

# Evaluate
y_pred = model.predict(X_test_scaled)
mse = np.mean((y_pred - y_test) ** 2)
print(f"Mean Squared Error: {mse:.2f}")
print(f"RMSE: {np.sqrt(mse):.2f}")
print(f"R² Score: {model.score(X_test_scaled, y_test):.4f}")

# Save model and scaler
print("Saving model and scaler...")
joblib.dump(model, 'food_expiry_risk_model.pkl')
joblib.dump(scaler, 'scaler.pkl')
print("Model and scaler saved successfully!")

# Save mappings for use in API
import json
with open('mappings.json', 'w') as f:
    json.dump({
        'food_categories': food_map,
        'storage_conditions': storage_map,
        'packaging_types': packaging_map,
        'sensitivity': sensitivity_map,
        'temperature_abuse': abuse_map
    }, f)

print("Mappings saved!")
