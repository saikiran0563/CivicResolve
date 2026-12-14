from fastapi import FastAPI
from pydantic import BaseModel, Field
from engine import analyze
from hotspots import clusters
from classifier import MODEL_VERSION, MIN_SCORE, MODEL

app=FastAPI(title="CivicResolve Intelligence",version="0.6.0")

class Candidate(BaseModel):
    id: str
    title: str = Field(max_length=120)
    description: str = Field(max_length=2000)
    latitude: float = Field(ge=-90,le=90)
    longitude: float = Field(ge=-180,le=180)
    category: str

class Report(BaseModel):
    title: str = Field(min_length=5,max_length=120)
    description: str = Field(min_length=10,max_length=2000)
    latitude: float = Field(ge=-90,le=90)
    longitude: float = Field(ge=-180,le=180)
    candidates: list[Candidate] = Field(default_factory=list,max_length=50)

@app.get("/health")
def health():
    return {"status":"ok"}

@app.get("/model")
def model_info():
    return {"version":MODEL_VERSION,"algorithm":"multinomial naive Bayes","classes":sorted(MODEL.counts),"score_threshold":MIN_SCORE,"training_data":"synthetic English examples","calibrated":False}

@app.post("/analyze")
def analyze_report(report: Report):
    return analyze(report.title,report.description,report.latitude,report.longitude,[c.model_dump() for c in report.candidates])

class HotspotPoint(BaseModel):
    id: str = Field(max_length=64)
    latitude: float = Field(ge=-90,le=90)
    longitude: float = Field(ge=-180,le=180)
    category: str = Field(max_length=64)
    priority: int = Field(ge=1,le=5)

class HotspotInput(BaseModel):
    points: list[HotspotPoint] = Field(max_length=100)

@app.post("/hotspots")
def hotspot_report(data: HotspotInput):
    return {"clusters":clusters([p.model_dump() for p in data.points]),"sample_count":len(data.points),"link_radius_m":150,"minimum_reports":3}
