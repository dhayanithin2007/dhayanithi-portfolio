import numpy as np
import pandas as pd
import streamlit as st
import plotly.express as px
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

st.set_page_config(page_title="TransformerGuard | VEXORIANT Labs", page_icon="⚡", layout="wide")

st.markdown("""
<style>
  .stApp {background: linear-gradient(145deg,#07111f 0%,#0c1c2e 55%,#10263a 100%); color:#e8f3ff;}
  [data-testid="stMetric"] {background:#10283b;border:1px solid #24445b;padding:16px;border-radius:14px;}
  div[data-testid="stMetricValue"] {color:#75f0d0;}
  .hero {padding:26px 30px;border:1px solid #28506a;border-radius:20px;background:linear-gradient(110deg,#102d42,#102238);margin-bottom:18px;}
  .hero h1 {color:#7cf2d2;margin:0;font-size:2.4rem;}
  .hero p {color:#b7cddd;margin:8px 0 0;}
  .small-note {color:#9db5c7;font-size:.86rem;}
</style>
""", unsafe_allow_html=True)

@st.cache_data
def make_demo_data(n=2400, seed=42):
    """Create illustrative synthetic operating data; not field measurements."""
    rng = np.random.default_rng(seed)
    ambient = rng.uniform(20, 46, n)
    load = rng.uniform(25, 125, n)
    voltage = rng.normal(433, 11, n)
    oil_temp = 28 + 0.43 * ambient + 0.34 * load + rng.normal(0, 5, n)
    current = load * 1.38 + rng.normal(0, 5, n)
    # Transparent demonstration label: high loading and/or elevated temperature.
    risk = ((load >= 100) | ((load >= 85) & (oil_temp >= 78)) | (oil_temp >= 92)).astype(int)
    return pd.DataFrame({
        "load_percent": load.round(1),
        "current_amp": current.round(1),
        "voltage_volt": voltage.round(1),
        "oil_temp_c": oil_temp.round(1),
        "ambient_temp_c": ambient.round(1),
        "overload_risk": risk
    })

data = make_demo_data()
features = ["load_percent", "current_amp", "voltage_volt", "oil_temp_c", "ambient_temp_c"]
X_train, X_test, y_train, y_test = train_test_split(
    data[features], data["overload_risk"], test_size=0.2, random_state=42, stratify=data["overload_risk"]
)
model = RandomForestClassifier(n_estimators=180, max_depth=8, min_samples_leaf=3, random_state=42, class_weight="balanced")
model.fit(X_train, y_train)
accuracy = accuracy_score(y_test, model.predict(X_test))

st.markdown("""
<div class="hero">
  <p class="small-note">VEXORIANT LABS · POWER SYSTEM INTELLIGENCE</p>
  <h1>⚡ TransformerGuard</h1>
  <p>AI-assisted transformer loading and thermal-risk screening dashboard</p>
</div>
""", unsafe_allow_html=True)

m1, m2, m3, m4 = st.columns(4)
m1.metric("Demo records", f"{len(data):,}")
m2.metric("Model test accuracy", f"{accuracy:.1%}")
m3.metric("Input features", str(len(features)))
m4.metric("Model", "Random Forest")

st.caption("Educational prototype using generated synthetic data. It is not trained on utility/field records and must not be used for protection, switching or operational decisions.")
st.divider()

left, right = st.columns([1, 1.25], gap="large")
with left:
    st.subheader("Live operating-condition check")
    load = st.slider("Transformer loading (%)", 20, 140, 92)
    current = st.slider("Load current (A)", 20, 250, 145)
    voltage = st.slider("Line voltage (V)", 350, 480, 433)
    oil_temp = st.slider("Oil temperature (°C)", 20, 120, 76)
    ambient = st.slider("Ambient temperature (°C)", 10, 55, 34)
    sample = pd.DataFrame([[load, current, voltage, oil_temp, ambient]], columns=features)
    probability = float(model.predict_proba(sample)[0][1])
    predicted = int(model.predict(sample)[0])

with right:
    st.subheader("Prediction summary")
    c1, c2 = st.columns(2)
    c1.metric("Estimated overload-risk score", f"{probability:.0%}")
    c2.metric("Model classification", "Elevated risk" if predicted else "Lower risk")
    st.progress(probability)
    if predicted:
        st.warning("The model flags this combination for review. Check loading, cooling, temperature trends and approved operating limits.")
    else:
        st.success("The model does not flag this input as elevated risk. Continue normal monitoring and follow approved operating procedures.")
    st.info("This is a screening demonstration only. A model output is not an alarm threshold or a substitute for transformer protection.")

st.divider()
st.subheader("Explore the generated operating data")
a, b = st.columns(2)
with a:
    fig = px.scatter(data.sample(500, random_state=7), x="load_percent", y="oil_temp_c",
                     color=data.sample(500, random_state=7)["overload_risk"].map({0:"Lower-risk label",1:"Elevated-risk label"}),
                     labels={"color":"Synthetic label","load_percent":"Loading (%)","oil_temp_c":"Oil temperature (°C)"},
                     title="Loading vs. oil temperature")
    fig.update_layout(template="plotly_dark", paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)")
    st.plotly_chart(fig, use_container_width=True)
with b:
    importance = pd.DataFrame({"Feature": features, "Importance": model.feature_importances_}).sort_values("Importance")
    fig2 = px.bar(importance, x="Importance", y="Feature", orientation="h", title="Random Forest feature importance")
    fig2.update_layout(template="plotly_dark", paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)")
    st.plotly_chart(fig2, use_container_width=True)

with st.expander("View sample records and model evaluation"):
    st.dataframe(data.head(20), use_container_width=True)
    st.write("Classification report on the held-out synthetic test split")
    st.code(classification_report(y_test, model.predict(X_test), zero_division=0))

st.caption("Project by Dhayanithi N. · Electrical & Electronics Engineering · VEXORIANT")
