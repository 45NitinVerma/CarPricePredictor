from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

# Load model and data
model = pickle.load(open('LinearRegressionModel.pkl', 'rb'))
car = pd.read_csv('Cleaned_Car_data.csv')

# Get dropdown options
@app.route('/api/options', methods=['GET'])
def get_options():
    companies = sorted(car['company'].unique())
    models = sorted(car['name'].unique())
    years = sorted(car['year'].unique(), reverse=True)
    fuel_types = sorted(car['fuel_type'].unique())

    return jsonify({
        'companies': list(companies),     # Ensure it's a list
        'models': list(models),           # Ensure it's a list
        'years': [int(y) for y in years], # Convert to Python int
        'fuel_types': list(fuel_types)    # Ensure it's a list
    })

# Predict endpoint
@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.get_json()

    company = data['company']
    car_model = data['model']
    year = int(data['year'])
    fuel_type = data['fuel_type']
    driven = int(data['kms_driven'])

    input_df = pd.DataFrame(columns=['name', 'company', 'year', 'kms_driven', 'fuel_type'],
                            data=[[car_model, company, year, driven, fuel_type]])

    prediction = model.predict(input_df)
    return jsonify({'predicted_price': float(prediction[0])})  # Convert to Python float

if __name__ == '__main__':
    app.run(debug=True)