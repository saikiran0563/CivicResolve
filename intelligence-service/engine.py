"""Hybrid trained text categorization and transparent rule-based triage."""
from classifier import classify
from math import radians, sin, cos, asin, sqrt
import re

KEYWORDS = {
    "water": {"water", "leak", "leakage", "pipe", "burst", "tap"},
    "roads": {"pothole", "road", "crack", "pavement"},
    "sanitation": {"garbage", "trash", "waste", "litter", "dump"},
    "electricity": {"streetlight", "light", "electric", "wire", "power"},
    "drainage": {"drain", "drainage", "sewage", "blocked", "flood"},
}
URGENT = {"exposed", "sparking", "flood", "burst", "danger", "overflow"}
STOP = {"the", "a", "an", "is", "at", "on", "near", "and", "of", "in", "to"}

def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOP

def category(text):
    tokens = words(text)
    counts = {name: len(tokens & terms) for name, terms in KEYWORDS.items()}
    best = max(counts, key=counts.get)
    return best if counts[best] else "other"

def distance_m(lat1, lon1, lat2, lon2):
    p1,p2 = radians(lat1), radians(lat2)
    dp,dl = p2-p1, radians(lon2-lon1)
    a = sin(dp/2)**2 + cos(p1)*cos(p2)*sin(dl/2)**2
    return 2*6371000*asin(sqrt(min(1.0,max(0.0,a))))

def similarity(a,b):
    x,y = words(a),words(b)
    return len(x & y)/len(x | y) if x | y else 0.0

def analyze(title, description, latitude, longitude, candidates):
    text = title + " " + description
    classification = classify(text, category(text))
    kind = classification['category']
    priority = min(5, 2 + 2*bool(words(text) & URGENT))
    duplicates = []
    for item in candidates:
        if (item["category"] == kind
            and distance_m(latitude,longitude,item["latitude"],item["longitude"]) <= 100
            and similarity(text,item["title"]+" "+item["description"]) >= 0.4):
            duplicates.append(item["id"])
    if duplicates:
        priority = min(5, priority+1)
    return {**classification,"priority":priority,"duplicate_ids":duplicates}
