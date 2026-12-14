"""Small supervised multinomial Naive Bayes model, trained on bundled synthetic English examples."""
from collections import Counter
from math import exp, log
import json
from pathlib import Path
import re

MODEL_VERSION = "synthetic-nb-1"
MIN_SCORE = 0.65

def features(text):
    tokens = re.findall(r"[a-z]+", text.lower())
    return tokens + [a + "_" + b for a,b in zip(tokens,tokens[1:])]

class Classifier:
    def __init__(self, examples):
        self.counts = {label: Counter(f for text in rows for f in features(text)) for label,rows in examples.items()}
        self.vocab = set().union(*(set(c) for c in self.counts.values()))
        self.totals = {label:sum(c.values()) for label,c in self.counts.items()}
        self.priors = {label:len(rows)/sum(map(len,examples.values())) for label,rows in examples.items()}

    def predict(self, text):
        known = [f for f in features(text) if f in self.vocab]
        if not known:
            return "other", 0.0
        scores = {}
        for label,counts in self.counts.items():
            denom = self.totals[label] + len(self.vocab)
            scores[label] = log(self.priors[label]) + sum(log((counts[f]+1)/denom) for f in known)
        best = max(scores,key=scores.get)
        score = 1 / sum(exp(v-scores[best]) for v in scores.values())
        return best, score

def load_examples():
    return json.loads(Path(__file__).with_name("training_data.json").read_text(encoding="utf-8"))

MODEL = Classifier(load_examples())

def classify(text, rule_category):
    predicted, score = MODEL.predict(text)
    # Preserve explicit keyword decisions when the model disagrees; weak and unknown
    # predictions also fall back to the transparent rules.
    use_model = score >= MIN_SCORE and (rule_category == "other" or predicted == rule_category)
    return {
        "category": predicted if use_model else rule_category,
        "classification_source": "ml" if use_model else "rules",
        "model_category": predicted,
        "model_score": round(score,4),
        "model_version": MODEL_VERSION,
    }
