"""Evaluate the raw classifier on a separate synthetic holdout set."""
from classifier import MODEL, MODEL_VERSION, MIN_SCORE
from engine import category
from classifier import classify
from pathlib import Path
import json

def evaluate():
    rows=json.loads(Path(__file__).with_name("evaluation_data.json").read_text(encoding="utf-8"))
    labels=sorted(rows)
    matrix={label:{p:0 for p in labels} for label in labels}
    hybrid_correct=0
    confident=0
    for label,examples in rows.items():
        for text in examples:
            predicted,score=MODEL.predict(text)
            matrix[label][predicted]+=1
            confident+=score>=MIN_SCORE
            hybrid_correct+=classify(text,category(text))["category"]==label
    total=sum(map(len,rows.values()))
    correct=sum(matrix[l][l] for l in labels)
    return {"model_version":MODEL_VERSION,"dataset":"synthetic holdout, not real-world validation","samples":total,"raw_accuracy":correct/total,"hybrid_accuracy":hybrid_correct/total,"raw_predictions_above_threshold":confident,"confusion_matrix":matrix}

if __name__=="__main__":
    print(json.dumps(evaluate(),indent=2))
