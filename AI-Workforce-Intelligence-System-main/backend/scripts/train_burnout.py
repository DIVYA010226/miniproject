import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

# Define relative paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "raw", "raw_data.csv")
MODEL_SAVE_PATH = os.path.join(SCRIPT_DIR, "..", "models", "burnout_model.pkl")

def train_model():
    print(f"Loading dataset from {DATA_PATH}...")
    if not os.path.exists(DATA_PATH):
        print(f"Error: Dataset not found at {DATA_PATH}")
        return

    df = pd.read_csv(DATA_PATH)
    
    # 1. Preprocessing
    # Drop rows where target is missing
    df = df.dropna(subset=['Burn Rate'])
    
    # Simple encoding for categorical variables
    df['Gender'] = df['Gender'].map({'Male': 0, 'Female': 1})
    df['Company Type'] = df['Company Type'].map({'Service': 0, 'Product': 1})
    df['WFH Setup Available'] = df['WFH Setup Available'].map({'No': 0, 'Yes': 1})
    
    # Handle missing values in features
    df['Resource Allocation'] = df['Resource Allocation'].fillna(df['Resource Allocation'].median())
    df['Mental Fatigue Score'] = df['Mental Fatigue Score'].fillna(df['Mental Fatigue Score'].median())
    
    # Define features and target
    features = [
        'Gender', 
        'Company Type', 
        'WFH Setup Available', 
        'Designation', 
        'Resource Allocation', 
        'Mental Fatigue Score'
    ]
    
    X = df[features]
    y = df['Burn Rate']
    
    print(f"Training on {len(df)} samples with features: {features}")
    
    # 2. Train Regressor
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    # 3. Save Model
    os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)
    joblib.dump(model, MODEL_SAVE_PATH)
    
    print(f"Success! Burnout model (Regressor) saved to {MODEL_SAVE_PATH}")
    print(f"Model Feature Importance: {dict(zip(features, model.feature_importances_))}")

if __name__ == "__main__":
    train_model()
