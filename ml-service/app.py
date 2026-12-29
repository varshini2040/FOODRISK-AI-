from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import json

app = Flask(__name__)
CORS(app)

# Load model and scaler
model = joblib.load('food_expiry_risk_model.pkl')
scaler = joblib.load('scaler.pkl')
with open('mappings.json', 'r') as mapping_file:
    model_mappings = json.load(mapping_file)

# Category mappings
FOOD_CATEGORIES = {
    'Dairy Products': 0,
    'Fresh Vegetables': 1,
    'Fruits': 2,
    'Bakery Items': 3,
    'Seafood': 4,
    'Beverages': 5,
    'Meat': 4,
    'Cooked Food': 3
}
FOOD_CATEGORIES.update(model_mappings['food_categories'])

STORAGE_CONDITIONS = {
    'Refrigerated': 0,
    'Frozen': 1,
    'Room Temperature': 2,
    'Warm': 2
}
STORAGE_CONDITIONS.update(model_mappings['storage_conditions'])

PACKAGING_TYPES = {
    'Sealed': 0,
    'Vacuum': 1,
    'Vacuum Packed': 1,
    'Open': 2,
    'Opened': 2,
    'Loose': 2,
    'Modified Atmosphere': 3
}
PACKAGING_TYPES.update(model_mappings['packaging_types'])

SPOILAGE_SENSITIVITY = {
    'Low': 0,
    'Medium': 1,
    'High': 2
}
SPOILAGE_SENSITIVITY.update(model_mappings['sensitivity'])

TEMPERATURE_ABUSE = {
    'No': 0,
    'Yes': 1
}
TEMPERATURE_ABUSE.update(model_mappings['temperature_abuse'])

# Frontend category labels mapped to the closest category included in the
# current trained model's synthetic training data.
FOOD_CATEGORIES.update({
    'Vegetables': FOOD_CATEGORIES['Fresh Vegetables'],
    'Meat & Poultry': FOOD_CATEGORIES['Seafood'],
    'Bakery Products': FOOD_CATEGORIES['Bakery Items'],
    'Eggs': FOOD_CATEGORIES['Dairy Products'],
    'Canned / Packaged Food': FOOD_CATEGORIES['Beverages'],
    'Ready-to-Eat Food': FOOD_CATEGORIES['Bakery Items'],
    'Frozen Food': FOOD_CATEGORIES['Fresh Vegetables']
})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Prepare features
        features = {
            'foodCategory': FOOD_CATEGORIES.get(data.get('foodCategory'), 0),
            'storageCondition': STORAGE_CONDITIONS.get(data.get('storageCondition'), 0),
            'packagingType': PACKAGING_TYPES.get(data.get('packagingType'), 0),
            'storageTemperature': float(data.get('storageTemperature', 0)),
            'transportationTime': float(data.get('transportationTime', 0)),
            'spoilageSensitivity': SPOILAGE_SENSITIVITY.get(data.get('spoilageSensitivity'), 0),
            'previousTemperatureAbuse': TEMPERATURE_ABUSE.get(data.get('previousTemperatureAbuse'), 0)
        }
        
        # Create DataFrame
        df = pd.DataFrame([features])
        
        # Scale features
        scaled_features = scaler.transform(df)
        
        # Predict
        risk_score = model.predict(scaled_features)[0]
        risk_score = max(0, min(100, risk_score))  # Clamp between 0 and 100
        
        # Determine risk level
        if risk_score >= 70:
            risk_level = 'High'
            handling_score = np.random.randint(3, 7)
            recommendations = [
                'High risk of spoilage. Check for signs of spoilage.',
                'Consume immediately or discard if signs of spoilage appear.',
                'Store at proper temperature to slow down spoilage.'
            ]
        elif risk_score >= 40:
            risk_level = 'Medium'
            handling_score = np.random.randint(5, 8)
            recommendations = [
                'Monitor for signs of spoilage.',
                'Consume within recommended timeframe.',
                'Avoid temperature fluctuations.'
            ]
        else:
            risk_level = 'Low'
            handling_score = np.random.randint(7, 10)
            recommendations = [
                'Safe to consume. Check expiry dates regularly.',
                'Maintain proper storage conditions.',
                'Ensure good packaging to extend shelf life.'
            ]
        
        return jsonify({
            'riskScore': round(risk_score, 2),
            'riskLevel': risk_level,
            'handlingScore': handling_score,
            'recommendations': recommendations
        })
        
    except Exception as e:
        print(f"Error in prediction: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'message': 'ML Service is running'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
