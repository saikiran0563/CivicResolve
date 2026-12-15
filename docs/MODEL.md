# CivicResolve model card — synthetic-nb-1

## Intended use
Advisory classification of community-maintenance complaints into water, roads, sanitation, electricity, drainage and other. Never use it for emergency response or automated enforcement. The user-visible suggestion is not a verified assessment.

## Algorithm
Supervised multinomial Naive Bayes: ASCII English word unigrams and adjacent bigrams, class-specific counts, Laplace smoothing and log posterior scores. Unknown features are ignored. The six classes have equal training sample counts. A score of at least 0.65 is required to use the model; a conflicting explicit keyword category takes precedence. For entirely unknown text the model returns other with score zero, triggering rule fallback. Priority is still rule-based and duplicate detection still uses distance and token overlap.

## Data
72 manually authored synthetic English training texts (12 per class), and 12 separate manually authored holdout texts (2 per class). No user records, personal data or external data sources. These small curated sets are not representative and can have vocabulary overlap.

## Evaluation
Run `python evaluate.py` from the intelligence service directory, or `docker compose exec intelligence python evaluate.py`. The output reports raw model accuracy, hybrid accuracy, coverage above the score threshold and a raw-model confusion matrix. This is a demonstration evaluation, not independently validated real-world performance. Scores are uncalibrated.

## Limitations
No Telugu/Hindi model support, robust out-of-distribution detection, calibrated confidence, human-labeled field evaluation or drift monitoring. The fallback may also be incorrect; existing category and priority suggestions require human review. Production usage would require a consented, representative labeled dataset, meaningful validation and correction workflow, and monitoring.

## Recorded local evaluation

The 2026-12-15 local evaluation of `synthetic-nb-1` reported raw model accuracy 11/12 (91.67%), hybrid accuracy 7/12 (58.33%), and 3/12 raw predictions above the threshold. The raw model misclassified one water example as other. The conservative hybrid fallback reduced accuracy on this tiny holdout; investigate using a separate development set and larger independent labeled evaluation before changing the threshold or guard. These figures are not representative real-world performance.
