# AI Workforce Intelligence System - Advanced Tiered Model Optimization
import pandas as pd
import numpy as np
import os
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report, precision_score, recall_score, f1_score

# Define relative paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ENCODED_DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "processed", "encoded_employee_attrition.csv")
MODEL_SAVE_PATH = os.path.join(SCRIPT_DIR, "..", "models", "attrition_model.pkl")

# Step 6: Load Encoded Dataset
print(f"Loading Encoded Dataset from {ENCODED_DATA_PATH}...")
if not os.path.exists(ENCODED_DATA_PATH):
    print(f"Error: Encoded dataset not found at {ENCODED_DATA_PATH}")
    exit()

df = pd.read_csv(ENCODED_DATA_PATH)
print("\nDataset Loaded Successfully")

# --- LEVEL 1 ADDITION: Attrition Distribution Analysis ---
print("\nAnalyzing Attrition Distribution...")
plt.figure(figsize=(6,4))
sns.countplot(data=df, x="Attrition", palette="viridis")
plt.title("Attrition Distribution (0: Stay, 1: Leave)")
plt.show()

# Step 7: Feature Selection
features = [
    "Age",
    "DistanceFromHome",
    "JobSatisfaction",
    "EnvironmentSatisfaction",
    "WorkLifeBalance",
    "MonthlyIncome",
    "JobInvolvement",
    "YearsAtCompany",
    "OverTime_Yes"
]
X = df[features]
y = df["Attrition"]
print("\nFeatures Selected Successfully")

# Step 8: Train Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print("Train Test Split Completed")

# --- PHASE 1: BASELINE TOURNAMENT (Train all 3) ---
print("\n===== Phase 1: Baseline Tournament (LR, DT, RF) =====")

# Baseline models with class_weight='balanced'
baseline_models = {
    "Logistic Regression": LogisticRegression(max_iter=1000, class_weight='balanced', random_state=42),
    "Decision Tree": DecisionTreeClassifier(class_weight='balanced', random_state=42),
    "Random Forest": RandomForestClassifier(n_estimators=100, class_weight='balanced', random_state=42)
}

baseline_results = []
for name, model in baseline_models.items():
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    
    baseline_results.append({
        "Model": name,
        "Accuracy (%)": round(acc * 100, 2),
        "F1-Score (%)": round(f1 * 100, 2)
    })

comparison_df = pd.DataFrame(baseline_results)
print(comparison_df.sort_values(by="F1-Score (%)", ascending=False))

# --- PHASE 2: TOP 2 SELECTION ---
top_2_names = comparison_df.sort_values(by="F1-Score (%)", ascending=False)["Model"].head(2).tolist()
print(f"\nTop 2 Models selected for tuning: {top_2_names}")

# --- PHASE 3: ELITE TUNING (GridSearchCV for top 2) ---
print("\n===== Phase 2: Elite Hyperparameter Tuning =====")

# Pre-defined parameter grids
param_grids = {
    "Logistic Regression": {
        'C': [0.01, 0.1, 1, 10], 
        'solver': ['liblinear', 'lbfgs']
    },
    "Decision Tree": {
        'max_depth': [None, 5, 10, 15], 
        'min_samples_split': [2, 5, 10]
    },
    "Random Forest": {
        'n_estimators': [50, 100, 150], 
        'max_depth': [None, 10, 20], 
        'min_samples_split': [2, 5]
    }
}

tuned_candidates = {}

for name in top_2_names:
    print(f"\nTuning {name} with GridSearchCV...")
    base_model = baseline_models[name]
    grid = GridSearchCV(base_model, param_grids[name], cv=3, scoring='f1', n_jobs=-1)
    grid.fit(X_train, y_train)
    
    tuned_candidates[name] = {
        "model": grid.best_estimator_,
        "f1": f1_score(y_test, grid.best_estimator_.predict(X_test))
    }

# --- PHASE 4: FINAL CHAMPIONSHIP SELECTION ---
print("\n===== Phase 3: Final Model Championship =====")

# Compare the two tuned models
winner_name = max(tuned_candidates, key=lambda k: tuned_candidates[k]["f1"])
final_model = tuned_candidates[winner_name]["model"]
final_f1 = tuned_candidates[winner_name]["f1"]

print(f"\nWINNER: {winner_name} (F1-Score: {round(final_f1 * 100, 2)}%)")
print("Selected for Production and Interactive Predictions")

# Evaluate the Final Winning Model
final_pred = final_model.predict(X_test)
accuracy = accuracy_score(y_test, final_pred)
print("\nFinal Model Evaluation Metrics:")
print(f"Accuracy: {round(accuracy * 100, 2)}%")
print("\nClassification Report:\n")
print(classification_report(y_test, final_pred))

# Confusion Matrix for the winner
cm = confusion_matrix(y_test, final_pred)
plt.figure()
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
            xticklabels=["Stay", "Leave"], yticklabels=["Stay", "Leave"])
plt.title(f"Confusion Matrix ({winner_name})")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.show()

# --- DYNAMIC IMPACT VISUALIZATION ---
# Logic to handle both Coefficients (LR) and feature_importances_ (Trees)
if winner_name == "Logistic Regression":
    importance = np.abs(final_model.coef_[0])
else:
    importance = final_model.feature_importances_

importance_pct = (importance / importance.sum()) * 100
feat_df = pd.DataFrame({'Feature': features, 'Impact (%)': importance_pct})
feat_df = feat_df.sort_values(by='Impact (%)', ascending=False)

print("\n===== Attrition Driving Factors (%) =====")
print(feat_df)

plt.figure(figsize=(8,5))
plt.barh(feat_df['Feature'], feat_df['Impact (%)'], color='teal')
plt.gca().invert_yaxis()
plt.title(f"Key Factors Contributing to Attrition ({winner_name})")
plt.xlabel("Impact Score (%)")
plt.show()

# Step 12: Save the Absolute Winner
os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)
joblib.dump(final_model, MODEL_SAVE_PATH)
print(f"\nOptimized {winner_name} Saved as {MODEL_SAVE_PATH}")

# Step 13: Advanced Attrition Prediction System
print("\n===== Employee Attrition Prediction System =====")
# ... CLI prediction logic remains same but uses final_model ...