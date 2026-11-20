# Project Case Study: Fatoorah AI (InvoiceX-Automation)
<!-- الكلمات الدلالية: فاتورة، فواتير، ضريبة، زكاة، السعودية، أتمتة، قراءة النصوص، fatoorah, invoice, zatca, vat -->

## Project Metadata
- **Project Name:** Fatoorah AI (InvoiceX-Automation)
- **Target Market:** Saudi Arabia (ZATCA compliance) & Gulf Cooperation Council (GCC)
- **Role:** AI Integration Engineer & Automation Specialist
- **Core Stack:** Python, OpenCV, Tesseract OCR, LLM Information Extraction, UiPath RPA, REST APIs.

## Executive Summary
Fatoorah AI is an intelligent invoice intake, validation, and Robotic Process Automation (RPA) pipeline tailored for Saudi Arabian and Gulf business compliance standards. It eliminates error-prone manual data entry by extracting unstructured invoice data from scanned documents, validating calculations against Saudi ZATCA (Zakat, Tax and Customs Authority) rules, and automatically injecting clean records into accounting software via UiPath.

## Problem Statement
Enterprises handling high volumes of supplier invoices face severe bottlenecks:
1. Invoices arrive as varied, non-standardized PDFs, scans, or mobile photos with varying lighting, skew, and layout.
2. Clerical errors in calculating and auditing the standard 15% Saudi VAT (Value-Added Tax) can lead to severe regulatory fines from ZATCA.
3. Manual data entry into legacy ERP systems is slow, tedious, and prone to duplicate entries.

## Architectural Pipeline
1. **Intake & Computer Vision Preprocessing:**
   - Ingests incoming invoice files via automated inbox listeners or webhooks.
   - Uses OpenCV to apply grayscale conversion, Otsu binarization, adaptive thresholding, and deskewing algorithms to maximize character contrast for OCR engines.

2. **Optical Character Recognition (OCR) & AI Extraction:**
   - Runs Tesseract OCR with dual Arabic and English language models (`ara+eng`).
   - Uses structured LLM prompting with JSON schema enforcement to parse key fields:
     - Supplier Commercial Registration (CR) and 15-digit Tax Identification Number (TIN).
     - Invoice Number, Issue Date, and Supply Date.
     - Line items (descriptions, unit prices, quantities, discounts).
     - Net Taxable Amount, 15% VAT Amount, and Gross Total.

3. **Deterministic Mathematical & ZATCA Validation:**
   - Executes automated deterministic validation in Python:
     - Checks that `abs((Taxable_Subtotal * 0.15) - Total_VAT) < 0.05` to account for valid half-cent rounding rules.
     - Verifies `Taxable_Subtotal + Total_VAT == Grand_Total`.
     - Validates the 15-digit format and check-digit compliance of the Saudi Tax Identification Number.
     - Flags any discrepancy or missing mandatory ZATCA field immediately before down-stream processing.

4. **UiPath RPA Orchestration:**
   - Successfully validated JSON payloads are dispatched via REST webhook to a UiPath unattended robot.
   - The robot logs into the ERP/accounting system, opens the Accounts Payable ledger, inputs line items, attaches the source document, and marks the invoice as verified.

## Measurable Business Impact
- **Extraction Accuracy:** Achieved 98.4% field extraction accuracy across multi-lingual English/Arabic invoices.
- **Processing Time:** Reduced invoice processing time from 8 minutes per invoice down to under 25 seconds.
- **Compliance:** 100% elimination of mathematical VAT discrepancies submitted to tax ledgers.
