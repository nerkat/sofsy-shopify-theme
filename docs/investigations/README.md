# Investigation Reports

This directory contains detailed technical investigations and root cause analyses for issues in the Sofsy Shopify theme.

---

## Current Investigations

### iOS Pinch Zoom Crash Investigation (2025-11-13)

**⚠️ CRITICAL UPDATE:** Initial investigation was partially incorrect. Real root cause identified through testing.

**Issue:** Pinch zooming on iOS causes page reload and crashes specifically on product-related pages.

**Root Cause:** CSS `animation__zoom-in` transform on anchor tags containing product images conflicts with iOS native pinch zoom gestures.

**Documents:**

1. **[🔴 CRITICAL UPDATE](./ios-pinch-zoom-CRITICAL-UPDATE.md)** ⚠️ **READ THIS FIRST**
   - Real root cause identified
   - Correct fix (remove animation class)
   - Why viewport fix didn't work

2. **[Quick Reference Guide](./ios-pinch-zoom-quick-reference.md)** ⚡ (UPDATED)
   - Updated with correct fix
   - 2-minute read
   - Action items and checklist

3. **[Full Investigation Report](./ios-pinch-zoom-crash-investigation.md)** 📋 (OUTDATED)
   - Comprehensive analysis (30-minute read)
   - ⚠️ Note: Viewport meta tag theory was incorrect
   - Still useful for understanding memory and other factors
   - 10+ root causes analyzed
   - Testing matrix and device-specific findings

4. **[Technical Diagrams](./ios-pinch-zoom-technical-diagrams.md)** 📊 (OUTDATED)
   - ⚠️ Based on incorrect viewport theory
   - Visual flow diagrams
   - Memory breakdowns still relevant

5. **[Implementation Guide](./ios-pinch-zoom-implementation-guide.md)** 🛠️ (OUTDATED)
   - ⚠️ Viewport-focused approach was wrong
   - Refer to CRITICAL UPDATE for correct implementation

**Status:** ✅ Root Cause Identified - CSS Animation Conflict

**Priority:** 🔴 Critical - Remove `animation__zoom-in` from `card-product.liquid:53`

**Priority:** 🔴 Critical

**Affected Users:** iOS Safari/Chrome users, especially on iPhone 6/7/8

---

## How to Use These Reports

### If you're a developer fixing the issue:
1. Read the [Quick Reference](./ios-pinch-zoom-quick-reference.md) first
2. Follow the [Implementation Guide](./ios-pinch-zoom-implementation-guide.md) step-by-step
3. Refer to the [Full Report](./ios-pinch-zoom-crash-investigation.md) for additional context
4. Use [Technical Diagrams](./ios-pinch-zoom-technical-diagrams.md) to understand the flow

### If you're a project manager:
1. Read the Executive Summary in the [Full Report](./ios-pinch-zoom-crash-investigation.md)
2. Review the Priority Actions in the [Quick Reference](./ios-pinch-zoom-quick-reference.md)
3. Plan implementation phases (4 weeks recommended)

### If you're a QA tester:
1. Review Test Scenarios in the [Full Report](./ios-pinch-zoom-crash-investigation.md), Section 5
2. Follow the Device Testing Matrix
3. Check Success Criteria

---

## Investigation Methodology

Each investigation follows this structure:

1. **Problem Statement**
   - Clear description of the issue
   - Reproduction steps
   - Affected areas

2. **Root Cause Analysis**
   - Deep dive into technical causes
   - Code analysis
   - Evidence gathering

3. **Mitigation Strategies**
   - Ranked by priority and impact
   - Implementation guidance
   - Risk assessment

4. **Testing & Validation**
   - Test scenarios
   - Success criteria
   - Monitoring approach

5. **Documentation**
   - Code references
   - Diagrams
   - Next steps

---

## Contributing to Investigations

When adding a new investigation:

1. Create a new directory: `docs/investigations/[issue-name]/`
2. Include at minimum:
   - Quick reference guide
   - Full investigation report
   - Any relevant diagrams or data

3. Update this README with:
   - Link to your investigation
   - Brief description
   - Status and priority

4. Follow the naming convention:
   - `[issue-name]-quick-reference.md`
   - `[issue-name]-investigation.md`
   - `[issue-name]-diagrams.md` (if applicable)

---

## Templates

See example structure in the iOS Pinch Zoom investigation for best practices.

---

**Last Updated:** 2025-11-13  
**Maintained by:** Development Team
