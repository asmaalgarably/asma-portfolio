# Smart Diabetes Risk Assessment System & Medical OCR

## Overview
A clinical decision-support machine learning system built by Asma Al-Garably that combines statistical risk prediction with medical document optical character recognition (OCR). The application assesses patient health vitals, lab reports, and glucose measurements to classify diabetes risk levels and generate comprehensive clinical reports.

## Core Technical Features
- **Imbalanced Data Handling (SMOTE)**: Utilizes Synthetic Minority Over-sampling Technique (SMOTE) with Random Forest and Ensemble Classifiers to maximize recall on positive clinical risk cases.
- **Medical Image OCR Intake**: Integrates EasyOCR to extract glucose readings and test measurements directly from captured photos of medical monitors and lab slips.
- **Automated Clinical PDF Reporting**: Automatically formats patient data into downloadable multi-page medical summary PDFs with visualization charts.
- **Interactive Web Interface**: Streamlit application supporting both single-patient assessments and batch CSV analysis for clinical cohorts.

## Tech Stack
- **Language & Libraries**: Python, Scikit-Learn, Random Forest, SMOTE, EasyOCR, Pandas, NumPy
- **Application & Delivery**: Streamlit, ReportLab (PDF Generation)
- **GitHub Repository**: https://github.com/asmaalgarably/diabetes-prediction
