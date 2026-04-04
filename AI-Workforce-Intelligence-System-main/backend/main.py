import pandas as pd
import joblib
import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="AI HR Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ATTRITION_MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "attrition_model.pkl")
BURNOUT_MODEL_PATH   = os.path.join(os.path.dirname(__file__), "models", "burnout_model.pkl")

try:
    attrition_model = joblib.load(ATTRITION_MODEL_PATH)
except Exception as e:
    print(f"Error loading attrition model: {e}")
    attrition_model = None

try:
    burnout_model = joblib.load(BURNOUT_MODEL_PATH)
except Exception as e:
    print(f"Error loading burnout model: {e}")
    burnout_model = None


class AttritionInput(BaseModel):
    Age: int
    DistanceFromHome: int
    JobSatisfaction: int
    WorkLifeBalance: int
    MonthlyIncome: int
    OverTime_Yes: int
    YearsAtCompany: int
    EnvironmentSatisfaction: int = 3
    JobInvolvement: int = 3

class BurnoutInput(BaseModel):
    Gender: str
    Company_Type: str
    WFH_Setup_Available: str
    Designation: int
    Resource_Allocation: float
    Mental_Fatigue_Score: float

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    api_key: str
    context: Optional[str] = None


@app.post("/predict-attrition")
async def predict_attrition(data: AttritionInput):
    if not attrition_model:
        raise HTTPException(status_code=500, detail="Attrition model not loaded")
    try:
        input_df = pd.DataFrame([data.model_dump()])
        cols = ["Age", "DistanceFromHome", "JobSatisfaction", "EnvironmentSatisfaction",
                "WorkLifeBalance", "MonthlyIncome", "JobInvolvement", "YearsAtCompany", "OverTime_Yes"]
        input_df = input_df[cols]
        prediction  = attrition_model.predict(input_df)[0]
        probability = attrition_model.predict_proba(input_df)[0][1]
        risk = "High" if prediction == 1 else "Low"
        recommendations = []
        if prediction == 1:
            if data.WorkLifeBalance <= 2:
                recommendations.append("Improve work-life balance")
            if data.OverTime_Yes == 1:
                recommendations.append("Reduce overtime")
            if not recommendations:
                recommendations.append("Increase employee engagement")
        else:
            recommendations.append("Maintain current satisfaction levels")
        return {"prediction": f"{risk} Attrition Risk", "probability": f"{round(probability * 100, 2)}%", "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict-burnout")
async def predict_burnout(data: BurnoutInput):
    if not burnout_model:
        raise HTTPException(status_code=500, detail="Burnout model not loaded")
    try:
        gender_encoded  = 0 if data.Gender == 'Male' else 1
        company_encoded = 0 if data.Company_Type == 'Service' else 1
        wfh_encoded     = 1 if data.WFH_Setup_Available == 'Yes' else 0
        features = [gender_encoded, company_encoded, wfh_encoded,
                    data.Designation, data.Resource_Allocation, data.Mental_Fatigue_Score]
        burn_rate = burnout_model.predict([features])[0]
        risk = "High" if burn_rate > 0.5 else "Low"
        recommendations = []
        if burn_rate > 0.5:
            if data.Mental_Fatigue_Score > 7:
                recommendations.append("Immediate mental health leave advised.")
            if data.Resource_Allocation > 7:
                recommendations.append("Over-allocated: Redistribute tasks immediately.")
            if data.WFH_Setup_Available == 'No':
                recommendations.append("Consider allowing remote work to reduce commute stress.")
        else:
            if data.Resource_Allocation > 6:
                recommendations.append("Keep an eye on workload, currently manageable.")
            else:
                recommendations.append("Employee balance looks stable.")
        return {"prediction": f"{risk} Burnout Risk", "probability": f"{round(burn_rate * 100, 2)}%", "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


SYSTEM_PROMPT = """You are an expert HR AI assistant embedded in the AI Workforce Intelligence Platform.
You help HR managers and team leads understand:
- Employee attrition risk and what drives it
- Burnout prevention strategies
- How to interpret prediction results from this platform
- General HR best practices, workforce analytics, and retention strategies

The platform has two prediction tools:
1. Attrition Analysis: predicts employee likelihood to leave based on age, income, job satisfaction, work-life balance, overtime, distance from home, years at company.
2. Burnout Risk: predicts burnout rate based on gender, company type, WFH availability, designation level, resource allocation, mental fatigue score.

Be concise, practical, and empathetic. Use bullet points when listing strategies.
Keep responses under 200 words unless asked for more detail."""

@app.post("/chat")
async def chat(req: ChatRequest):
    system = SYSTEM_PROMPT
    if req.context:
        system += f"\n\n[Current prediction context: {req.context}]"

    gemini_contents = [
        {"role": "user",  "parts": [{"text": system}]},
        {"role": "model", "parts": [{"text": "Understood. I am your HR Intelligence Assistant ready to help with workforce analytics, attrition, and burnout insights."}]},
    ]
    for m in req.messages:
        gemini_role = "model" if m.role == "assistant" else "user"
        gemini_contents.append({"role": gemini_role, "parts": [{"text": m.content}]})

    payload = {
        "contents": gemini_contents,
        "generationConfig": {"maxOutputTokens": 500, "temperature": 0.7}
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={req.api_key}"

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(url, json=payload)
        data = response.json()
        if response.status_code != 200:
            detail = data.get("error", {}).get("message", "Gemini API error")
            raise HTTPException(status_code=response.status_code, detail=detail)
        reply = data["candidates"][0]["content"]["parts"][0]["text"]
        return {"reply": reply}
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Request to Gemini timed out.")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
def read_root():
    return {"message": "AI HR Analytics API is running"}