import pandas as pd
import os

# Define relative paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "raw", "WA_Fn-UseC_-HR-Employee-Attrition.csv")
PROCESSED_DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "processed", "cleaned_employee_attrition.csv")

# Step 1: Load Dataset
if not os.path.exists(RAW_DATA_PATH):
    print(f"Error: Original dataset not found at {RAW_DATA_PATH}")
    exit()

df = pd.read_csv(RAW_DATA_PATH)

print("Dataset Loaded")
print(df.head())

# Step 2: Check Missing Values
print("\nMissing Values:")
print(df.isnull().sum())

# Step 3: Remove Duplicate Rows
df = df.drop_duplicates()

# Step 4: Remove Unnecessary Columns
df = df.drop(['EmployeeCount', 'EmployeeNumber', 'Over18', 'StandardHours'], axis=1)

# Step 5: Convert Attrition Yes/No to 1/0
df['Attrition'] = df['Attrition'].replace({'Yes':1, 'No':0})

# Step 6: Save Cleaned Dataset
os.makedirs(os.path.dirname(PROCESSED_DATA_PATH), exist_ok=True)
df.to_csv(PROCESSED_DATA_PATH, index=False)

print(f"\nCleaned Dataset Saved Successfully to {PROCESSED_DATA_PATH}")
print("Dataset Cleaning Completed")
