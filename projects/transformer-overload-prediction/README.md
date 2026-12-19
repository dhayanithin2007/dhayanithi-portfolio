# ⚡ TransformerGuard — AI-Based Transformer Overload Prediction

**A Python + Machine Learning + Streamlit educational prototype by Dhayanithi N.**

TransformerGuard demonstrates how transformer operating measurements can be explored with a machine-learning workflow. It provides an interactive dashboard where a user can enter loading, current, voltage and temperature values and view a model-generated risk score.

## Features

- Interactive operating-condition inputs
- Random Forest classification model
- Estimated overload-risk score and classification
- Generated sample operating dataset
- Loading-versus-temperature visualization
- Feature-importance chart
- Model evaluation on a held-out test split

## Run locally

1. Install Python 3.10 or newer.
2. Open a terminal in this folder.
3. Install the dependencies:

   `pip install -r requirements.txt`

4. Start the dashboard:

   `streamlit run app.py`

5. Open the local URL printed by Streamlit (usually `http://localhost:8501`).

## Data and model transparency

The current version generates **synthetic demonstration data** in code. The labels are created using illustrative loading and temperature rules so the full ML workflow can run without private utility records. The reported test accuracy is measured on a held-out split of that generated dataset; it is not evidence of real-world predictive performance.

For a research-grade version, replace the synthetic data with validated, anonymized transformer records. Document sensor accuracy, sampling interval, transformer rating, cooling method, load profile, ambient conditions, maintenance events and the definition of an overload event. Use time-aware train/test separation and evaluate recall, precision, false alarms and calibration.

## Important safety note

This is an educational prototype, **not a protection relay, certified monitoring system, or operational decision tool**. Do not use its output to control, switch, load or protect real electrical equipment. Follow the equipment manufacturer's limits and the utility's approved procedures.

## Planned improvements

- Import a validated CSV dataset
- Add transformer rating and per-unit loading
- Compare Logistic Regression, Random Forest and Gradient Boosting
- Add time-series trend analysis and anomaly detection
- Add explainability and downloadable reports
- Validate on real, approved operating data

## Author

**Dhayanithi N.**  
Electrical & Electronics Engineering Student · Paavai Engineering College  
GitHub: https://github.com/dhayanithin2007  
Email: dhayanithi.n2007@gmail.com

**VEXORIANT — Beyond Imagination. Into Innovation.**
