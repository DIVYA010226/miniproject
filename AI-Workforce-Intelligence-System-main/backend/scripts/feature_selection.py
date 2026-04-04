import pandas as pd

df = pd.read_csv("encoded_employee_attrition.csv")

X = df.drop("Attrition", axis=1)
y = df["Attrition"]

print("Features:")
print(X.columns)

print("\nTarget:")
print(y.head())

# Save features
X.to_csv("X_features.csv", index=False)
y.to_csv("y_target.csv", index=False)

print("Feature Selection Completed")