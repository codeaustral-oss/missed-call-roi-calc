# Missed-Call ROI Calculator

[![CI](https://github.com/codeaustral-oss/missed-call-roi-calc/actions/workflows/ci.yml/badge.svg)](https://github.com/codeaustral-oss/missed-call-roi-calc/actions/workflows/ci.yml)

Zero-dependency **SMB & home-services missed-call revenue leakage and AI receptionist payback calculator** with presets for HVAC, plumbing, roofing, dental, legal, and medspa practices.

- **Live App:** https://codeaustral-oss.github.io/missed-call-roi-calc/
- **Companion AI Receptionist:** [CallTurbo](https://callturbo.com/)

## Usage (Node ESM)

```js
import { calculateMissedCallRoi, INDUSTRY_PRESETS } from "./calc.mjs";

console.log(calculateMissedCallRoi({ ...INDUSTRY_PRESETS.hvac, monthlySystemCost: 149 }));
```

## License

MIT — CodeAustral LLC
