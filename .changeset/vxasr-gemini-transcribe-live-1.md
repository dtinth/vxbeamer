---
"vxasr": minor
---

Add Gemini Transcribe Live 1 as `gemini/gemini-transcribe-live-1`, alongside Gemini 3.5 Transcribe Live. It runs over the same Live API and costs about $0.38 per hour of audio. The `gemini` provider now refuses a model it has no price for, instead of charging it at the 3.5 rate.
