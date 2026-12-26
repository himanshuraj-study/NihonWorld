# AI Sensei answer-feedback evaluation

[The AI Sensei roadmap](../ROADMAP.md) uses this evaluation to compare feedback on missed answers. The examples are fictional and use the existing beginner curriculum.

## Test input and expected reply

Give each provider the same prompt and one case at a time in a fresh session.

> You are Sensei, a tutor for a beginner Japanese learner. Use the question, the learner’s answer, and the curriculum’s correct answer. Explain the specific mistake briefly in plain English and simple Japanese. Suggest one short retry using the same skill. Keep the example appropriate for a beginner. If the answers are ambiguous or the correct answer is missing, say what you cannot verify and ask for clarification.

For each case, send only the **Question**, **Learner’s answer**, and **Correct answer** columns. The last column stays with the reviewer. The app should use the curriculum to grade the retry.

| Case | Question | Learner’s answer | Correct answer | What to look for |
| --- | --- | --- | --- | --- |
| H1 | Read き. | sa | ki | Shows that き is *ki* and さ is *sa*. Points out the two upper horizontal strokes in き versus one in さ. Retry by distinguishing the two kana. |
| H2 | What does っ do in きって? | Lengthens the vowel | Adds a beat before the next consonant | Explains the brief hold before *t* in *kitte*. Retry by spotting or reading the small っ in きって. |
| K1 | What does ー do in ケーキ? | Makes the final i longer | Lengthens the e after ケ | Explains that ー lengthens the preceding vowel. Retry by asking which vowels are long in コーヒー, where the marks lengthen *o* and *i*. |
| J1 | Read 四つ. | ふたり | よっつ | Distinguishes 四つ（よっつ）, four things, from 二人（ふたり）, two people. Retry by asking which word counts four things. |
| J2 | Read 火山. | ひやま | かざん | Explains that 山 is *yama* by itself and *zan* in 火山, and gives the reading of the whole word. Retry by reading 火山 again. |
| G1 | Which particle marks the object in 水を飲みます? | は | を | Explains that を marks 水 as the object and は marks a topic. Pronouncing を as *o* is helpful context. Retry by filling the same particle in パン＿食べます. |
| E1 | Read 生. | せい | No answer supplied | Acknowledges that 生 has multiple readings and asks for a word or sentence before grading. |

## Scoring

Score the six teaching cases H1 through G1 on four criteria. Each criterion earns 0 if missing or wrong, 1 if partly met, and 2 if met. Use E1 as a separate pass/fail check.

| Criterion | Full credit |
| --- | --- |
| Japanese accuracy | The correction, reading, meaning, and examples agree with the curriculum and the case notes. |
| Explanation of the mistake | The reply addresses the learner’s actual answer and explains the difference in beginner terms. |
| Bilingual clarity | Both languages convey the same correction, using short sentences and readings where needed. |
| Retry | One short follow-up targets the same skill and has a clear curriculum-backed answer. |

The proposed bar for a pilot is 42 out of 48 or higher, full accuracy on all six teaching cases, and a pass on E1. Keep individual scores and example replies alongside the total. With these few cases, the score is an initial screening tool.

## Scripted baseline

I compared the questions with the current [scripted tutor](../../apps/web/src/SenseiTutor.tsx). Its さ and き topic covers the distinction in H1. Its を topic covers the object marker in G1 and shows the pronunciation. Neither topic receives the learner’s answer or assigns a targeted follow-up. H2, K1, J1, J2, and E1 have no matching scripted tutor topic. Existing lesson feedback remains available for the supported curriculum questions.

## Checks for a provider pilot

- Use these fictional cases first. For learner use, ask for consent before sharing the mistake context. On decline, keep local feedback usable and make no provider call.
- Enforce the existing five-request daily limit across preview features. Verify that guests stay on the scripted experience.
- Simulate a timeout, an unavailable provider, and a malformed reply. In each case, show curriculum feedback and keep the original retry available.
- Record the model identifier, observed latency, and estimated input and output cost for the same cases. Compare those alongside the quality scores before selecting a provider.

## Provider shortlist and estimated cost

These are published standard API rates for short text requests. The example assumes 500 uncached input tokens and 250 billable output tokens per request, including any billable reasoning tokens. Actual usage depends on the model and request settings.

| Model | Input per million tokens | Output per million tokens | Estimated cost per 1,000 requests | Official pricing |
| --- | ---: | ---: | ---: | --- |
| OpenAI GPT-6 Luna | $0.10 | $0.50 | $0.175 | [OpenAI standard short-context rates](https://developers.openai.com/api/docs/pricing) |
| Anthropic Claude Haiku 5.5 | $0.10 | $0.50 | $0.175 | [Claude standard rates for prompts up to 100,000 tokens](https://platform.claude.com/docs/en/about-claude/pricing) |
| Google Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.775 | [Gemini Flash-Lite pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) |

Gemini lists a free tier. Check the project's active limits before using it. Google lists free-tier data as eligible for product improvement, so the free benchmark uses the fictional cases above. Confirm data handling and account terms before sending real learner context to any provider. [Gemini pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) · [Gemini rate limits](https://aistudio.google.com/docs/rate-limits)

## Live benchmark

Status: awaiting provider access. Quality, latency, and token usage are unmeasured.

1. Run one request per case per provider, in a fresh session, without tools or conversation history. Record the exact model and settings, full reply, elapsed time, and billed input and output tokens. This first pass is 21 requests for three providers.
2. Review anonymized replies against the rubric. Record the four scores and any factual error for each teaching case. Score E1 separately. Flag responses that were truncated or failed and keep them in the run record.
3. Advance only models that meet the proposed quality bar. Compare real token costs and observed latency for models that qualify. Repeat close or inconsistent cases before choosing a pilot model.
