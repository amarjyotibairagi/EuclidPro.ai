You are a senior quantitative researcher and ML systems architect with deep expertise in:

* High-frequency / intraday trading systems
* XAUUSD (Gold) market microstructure
* Gradient boosting models (especially CatBoost)
* Feature engineering for noisy, non-stationary financial data
* Label design for trading systems (entry/exit based)

I need a **deep research-level analysis**, not generic advice.

\---

# Context

I am building a **multi-stage intraday trading system for XAUUSD**, where CatBoost is used as a **core decision model**.

Pipeline:

Market Data (M1 → aggregated to M5/M15/H1 + indicators)
→ Feature Engineering Layer
→ CatBoost Model (binary classification)
→ Threshold Calibration
→ (later) Chronos / execution logic

Goal:

* High profitability
* High precision
* Stable trade frequency (not too sparse, not too noisy)

\---

# Current Problem (CRITICAL)

Despite:

* multi-year dataset (5+ years)
* large candidate set (100K+ samples)
* engineered features (trend, volatility, structure, etc.)
* reasonable label design (ATR-based SL/TP, time-limited exits)

The CatBoost model outputs:

* probabilities tightly compressed around **\~0.50**
* extremely low variance (e.g., 0.495–0.505)
* predicted positive rate ≈ 100% at low threshold
* precision ≈ base rate (\~50%)
* recall ≈ 100%

This is consistent across:

* long and short models
* different dataset sizes
* different candidate filtering levels

\---

# Interpretation So Far

This suggests:

* The model is not finding any meaningful signal
* The learning problem may be:

  * label noise dominated
  * feature-label misalignment
  * structurally unlearnable under current design

\---

# What I Want From You

I want a **deep, structured research response** answering the following:

\---

## 1\. CatBoost Behavior in Noisy Financial Data

Explain in detail:

* How CatBoost behaves when:

  * labels are near-random
  * features have weak predictive power
* Why probability outputs collapse toward \~0.5
* Under what conditions CatBoost produces:

  * narrow probability distributions
  * high-entropy predictions
* How this relates to:

  * gradient boosting mechanics
  * loss minimization in LogLoss

\---

## 2\. Label Design for Intraday Trading (VERY IMPORTANT)

Analyze:

* What makes a label **learnable** vs **unlearnable** in financial markets
* Why SL/TP-based labels often become:

  * noisy
  * symmetric
  * uncorrelated with features
* Impact of:

  * ATR-based dynamic stops
  * RR ratios
  * time limits (bar-based exits vs EOD exits)

Provide:

* Characteristics of a **good trading label**
* Characteristics of a **bad trading label**
* Common failure modes in label design for XAUUSD

\---

## 3\. Feature Engineering for Signal Extraction

Go deep into:

* Why traditional indicators (RSI, EMA, ATR, VWAP) often fail
* Difference between:

  * state features (where price is)
  * transition features (how price is moving)
* Importance of:

  * acceleration
  * momentum decay
  * volatility expansion
  * microstructure signals

Provide:

* Exact categories of features that are known to work in intraday systems
* Examples of **high-information features** vs low-information ones
* Why many engineered features still fail to produce signal

\---

## 4\. Diagnosing Zero-Signal Models

Given a model that outputs \~0.50 probabilities:

Explain:

* How to determine whether:

  * labels are random
  * features are useless
  * model is misconfigured
* Diagnostic techniques:

  * label correlation with future returns
  * feature importance patterns
  * probability distribution analysis
  * baseline model comparisons

\---

## 5\. CatBoost Optimization Strategies (Advanced)

Focus specifically on:

* How to improve CatBoost performance in:

  * high-noise environments
  * low signal-to-noise ratio data
* Techniques such as:

  * target transformation
  * ranking objectives vs classification
  * custom loss functions
  * class weighting
  * monotonic constraints (if applicable)

Explain:

* when they help
* when they do NOT help

\---

## 6\. When CatBoost Is the Wrong Tool

Be honest:

* In what situations CatBoost is **not suitable**
* Whether:

  * classification framing is wrong
  * regression or ranking would be better
* Whether:

  * probabilistic prediction is even viable at this stage

\---

## 7\. High-Frequency XAUUSD Specific Insights

Focus on gold specifically:

* Characteristics of XAUUSD intraday behavior:

  * volatility clustering
  * liquidity zones
  * stop-hunt behavior
* Why many ML models fail on gold
* What kind of signals are actually exploitable

\---

## 8\. Practical Optimization Roadmap

Based on all of the above, give:

### A prioritized action plan:

* Top 5 highest-impact changes
* What to fix first:

  * labels
  * features
  * model
* What to ignore for now

\---

# Constraints

* No generic ML advice
* No textbook explanations
* No vague suggestions
* Everything must be tied to:

  * intraday trading
  * CatBoost behavior
  * noisy financial data

\---

# Goal

Help me transform:

> A system that outputs useless \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\~0.50 probabilities

into:

> A system that produces meaningful, separable probability distributions usable for trading decisions

\---

Be critical, technical, and precise.
