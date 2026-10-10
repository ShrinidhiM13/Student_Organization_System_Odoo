# Incident: Receipt OCR & DeepSeek API Integration Degradation

## Purpose
Operational recovery procedure when the DeepSeek AI API used for Receipt-to-Books expense parsing fails, times out, or returns invalid JSON schema responses.

## Impact
- Automatic merchant name, date, invoice number, and total amount extraction fails on uploaded receipt images.
- Submitter or Treasurer must manually enter receipt details.
- Duplicate receipt hash matching continues operating independently (uses cryptographic SHA-256 hash).

## Symptoms
- Backend console reports:
  - `[DeepSeek API Error] 401 Unauthorized: Invalid API key`
  - `[DeepSeek API Error] 429 Too Many Requests: Rate limit exceeded`
  - `[DeepSeek API Error] Request timed out after 10000ms`
  - `Failed to parse DeepSeek response into ReceiptOCRData schema`
- Submitting an expense claim succeeds, but `ocrExtractedData` in the database contains fallback raw extraction or empty fields.

## Severity
P2 — Graceful degradation (core business expense submission functions normally with manual field entry).

## Immediate Actions
1. Verify if DeepSeek API key in `.env` (`DEEPSEEK_API_KEY`) is populated and valid.
2. Check DeepSeek platform status at `status.deepseek.com` or inspect response code.
3. Confirm that the fallback parser in `src/modules/finance/finance.service.ts` successfully handled the request without crashing.

## Diagnosis
1. Inspect the DeepSeek client configuration in `finance.service.ts`.
2. Test a direct curl/fetch request against DeepSeek endpoint:
   ```powershell
   cd backend
   npx ts-node -e "import axios from 'axios'; axios.get('https://api.deepseek.com').then(r => console.log('DeepSeek Status:', r.status)).catch(e => console.log('DeepSeek Err:', e.message));"
   ```
3. Check if image uploaded to Cloudinary is publicly accessible via URL for the vision model.

## Recovery
1. **Fallback Parser Execution**:
   - `finance.service.ts` includes an integrated fallback mechanism that uses regex pattern matching for invoice keywords (`Total`, `GST`, `Merchant`, `₹`) if the AI API fails.
   - Users are prompted in the UI to confirm or adjust the pre-filled fields.
2. **Key Expiry / Quota Exhaustion**:
   - Replenish account credit on the DeepSeek developer console or update `DEEPSEEK_API_KEY` in `.env`.
   - Restart the backend process.

## Validation
1. Upload a sample receipt image through `/api/finance/upload-receipt`.
2. Verify that extracted JSON contains `merchantName`, `amount`, `date`, and `taxAmount`.

## Rollback
- No rollback required; fallback operates automatically on HTTP error codes from the external AI API.

## Escalation
- Escalate to Club Treasurer (`anishbarke9741@gmail.com`) if manual audit backlog accumulates.

## Do Not
- DO NOT block expense submissions if OCR parsing fails; manual entry is always supported.
- DO NOT disable SHA-256 duplicate receipt hash checks.

## Root Cause Follow-Up
- Cache frequent vendor patterns and tax formats locally to reduce external API dependency.
