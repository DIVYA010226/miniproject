import pandas as pd
import os

# Define relative paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
CLEANED_DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "processed", "cleaned_employee_attrition.csv")
ENCODED_DATA_PATH = os.path.join(SCRIPT_DIR, "..", "..", "dataset", "processed", "encoded_employee_attrition.csv")

# Load cleaned dataset
if not os.path.exists(CLEANED_DATA_PATH):
    print(f"Error: Cleaned dataset not found at {CLEANED_DATA_PATH}")
    exit()

df = pd.read_csv(CLEANED_DATA_PATH)

print(f"Dataset Loaded from {CLEANED_DATA_PATH}")

# Convert categorical columns into numbers
df = pd.get_dummies(df, drop_first=True)

# Save encoded dataset
df.to_csv(ENCODED_DATA_PATH, index=False)

print(f"Encoding Completed. Saved to {ENCODED_DATA_PATH}")