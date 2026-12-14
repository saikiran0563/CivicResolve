import unittest
from classifier import MODEL, classify, load_examples
from evaluate import evaluate

class ClassifierTests(unittest.TestCase):
    def test_classes(self):
        self.assertEqual(set(MODEL.counts),{"water","roads","sanitation","electricity","drainage","other"})
        self.assertEqual(sum(map(len,load_examples().values())),72)
    def test_unknown_fallback(self):
        result=classify("xyzzy qqq zzz","other")
        self.assertEqual(result["category"],"other")
        self.assertEqual(result["classification_source"],"rules")
        self.assertEqual(result["model_score"],0)
    def test_known_water(self):
        result=classify("water pipe burst leaking water near gate","water")
        self.assertEqual(result["category"],"water")
        self.assertTrue(0<=result["model_score"]<=1)
    def test_eval(self):
        result=evaluate()
        self.assertEqual(result["samples"],12)
        self.assertTrue(0<=result["raw_accuracy"]<=1)
        self.assertTrue(0<=result["hybrid_accuracy"]<=1)
