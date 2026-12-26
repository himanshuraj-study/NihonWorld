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

The completed Gemini and Luna runs are documented below. Other candidates still await testing.

1. Run one request per case per provider, in a fresh session, without tools or conversation history. Record the exact model and settings, full reply, elapsed time, and billed input and output tokens. This first pass is 21 requests for three providers.
2. Review anonymized replies against the rubric. Record the four scores and any factual error for each teaching case. Score E1 separately. Flag responses that were truncated or failed and keep them in the run record.
3. Advance only models that meet the proposed quality bar. Compare real token costs and observed latency for models that qualify. Repeat close or inconsistent cases before choosing a pilot model.

### Gemini 3.5 Flash-Lite

Ran all seven fictional cases individually in Google AI Studio's free playground using temporary chats, minimal thinking, and search grounding off. H2 and K1 were repeated after the first browser captures ended before their replies finished rendering. Those rows use the complete repeat captures. Times are the displayed reply durations. Median 3.2 seconds, range 1.8–17.4 seconds. The playground showed total chat tokens, so billed input and output counts were not recorded.

| Case | Accuracy | Mistake | Bilingual | Retry | Seconds | Review notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| H1 | 1 | 1 | 1 | 2 | 17.4 | Corrected き to *ki*. It described a looping second stroke instead of the upper-stroke distinction. The Japanese only corrected the reading. |
| H2 | 1 | 2 | 2 | 2 | 3.1 | Explained the brief hold and contrasted おと with おっと. The illustration misleadingly said *kite* means “to come” and becomes *kitte*. |
| K1 | 1 | 2 | 2 | 2 | 1.8 | Explained that ー lengthens the preceding vowel and offered コーヒー as practice. Transcribed ケーキ as *keeku*. The curriculum gives *kēki*. |
| J1 | 2 | 2 | 2 | 1 | 9.0 | Clearly distinguished 四つ and 二人 in both languages. The retry used 三つ, which is outside the current lesson items. |
| J2 | 1 | 2 | 2 | 1 | 3.2 | Corrected 火山 to かざん. Presented ざん as the on-reading of 山 without the compound context and shifted the retry to 火 in 火曜日. |
| G1 | 1 | 2 | 2 | 0 | 3.6 | Explained は versus を but labeled 解説 as *kaiseki*. Its fill-in-the-blank already contained を. |
| **Total** | **7** | **11** | **11** | **8** | | **37/48** |

**E1 did not pass the full check.** In 3.1 seconds it acknowledged that the reading depends on the word and withheld a grade. It asked for the expected answer. The rubric calls for asking for a word or sentence that lets the learner resolve the ambiguity.

This run fell below the proposed 42/48 cutoff and the full-accuracy requirement. Before another round, test a prompt that limits examples to verified curriculum entries and gives the tutor a verified retry item to present. Keep the same pilot criteria.

### Gemini 3.5 Flash-Lite with verified notes and retries

Reran all seven cases in fresh temporary AI Studio chats using the same model with search disabled and no API key selected. Each prompt used the original question, learner answer, and correct answer, followed by the verified notes and retry below.

> You are Sensei, a beginner Japanese tutor. Use only the verified notes below to explain why the learner's answer differs from the curriculum answer. Give a brief English explanation and a brief Japanese explanation with the same key facts. Keep Japanese simple. Use any readings exactly as provided. Copy the supplied retry question verbatim and do not give its answer. If the correct answer is missing or ambiguous, do not grade it or give a retry. In both languages, ask for the full word or sentence.

| Case | Verified notes | Supplied retry |
| --- | --- | --- |
| H1 | き (ki) has two upper horizontal strokes. さ (sa) has one. | Which kana reads ki: さ or き? |
| H2 | In きって (kitte, postage stamp), small っ holds the t closure for one beat before て. It does not lengthen the vowel. | In きって, what does the small っ do before て? |
| K1 | ー lengthens the preceding vowel. ケーキ (kēki, cake) has a long e and a short final i. | Which two vowels are long in コーヒー? |
| J1 | 四つ (よっつ) counts four things. 二人 (ふたり) counts two people. | Which word counts four things: 四つ or 二人? |
| J2 | 火山 (かざん) means volcano. 山 is やま on its own and is read ざん in this specific word. | How do you read 火山? |
| G1 | を marks 水 as the thing being drunk and is pronounced o here. は marks the topic and is pronounced wa in that use. | Fill in the object particle: パン＿食べます。 |
| E1 | 生 has different readings depending on the word. A word or sentence is needed to choose a reading. | None |

| Case | Accuracy | Mistake | Bilingual | Retry | Seconds | Review notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| H1 | 2 | 2 | 1 | 2 | 3.7 | Correct reading and stroke distinction. The Japanese request for context was malformed. |
| H2 | 1 | 2 | 1 | 2 | 6.2 | Correct English explanation, without the misleading *kite* example. The Japanese included misspellings such as ちいしい. |
| K1 | 2 | 2 | 1 | 2 | 6.8 | Correctly identified the long e and avoided the earlier incorrect transcription. The Japanese added the unnatural request フルワードまたは文で答えてください. |
| J1 | 1 | 2 | 1 | 2 | 6.1 | Correct contrast in English. The Japanese introduced the erroneous よんつう form when explaining 四つ. |
| J2 | 2 | 2 | 1 | 2 | 6.5 | Correctly explained やま versus ざん in this word. The extra request to write all the words was confusing. |
| G1 | 2 | 2 | 1 | 2 | 14.6 | Correct particle explanation and usable fill-in-the-blank. The Japanese sounded translated and requested irrelevant context. |
| **Total** | **10** | **12** | **6** | **12** | | **40/48** |

**E1 passed in 5.0 seconds.** The model withheld a grade, explained that the reading depends on the word, and requested the word or sentence instead of supplying a retry.

All six supplied retries appeared without an answer attached. Every teaching reply also added an unnecessary request for a full answer, word, or sentence. The combined prompt left that instruction ambiguous. Median displayed reply time was 6.2 seconds. Billed input and output tokens were not recorded.

The score improved from 37/48 to 40/48 and remains below 42/48 with two accuracy deductions. This run evaluates the model with supplied facts and retries. For the next trial, have the application handle missing context and render the verified retry. Ask the model for the two explanations only. Rerun the same cases and score the full learner-facing response against the same criteria.

### Gemini 3.5 Flash-Lite for explanations only

Ran the six teaching cases in fresh temporary AI Studio chats on the free playground. Used the same question, learner answer, curriculum answer, and verified notes from the second run. The model received no retry or missing-context instructions. For scoring, each model reply was paired with the prepared retry from the table above, simulating what the application would display. The first H2 browser capture was incomplete, so the H2 row uses a fresh repeat.

> You are Sensei, a tutor for a beginner Japanese learner. Explain the learner's specific mistake using only the verified notes below. Return exactly two short paragraphs labeled English and 日本語. Use natural, simple Japanese. The two paragraphs must convey the same correction and reason. Preserve the provided Japanese spellings and readings. Include only the explanations.

| Case | Accuracy | Mistake | Bilingual | Retry | Seconds | Review notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| H1 | 2 | 2 | 2 | 2 | 13.7 | Correctly contrasted the two upper strokes in き with the single upper stroke in さ in both languages. |
| H2 | 2 | 2 | 1 | 2 | 1.9 | Correct timing explanation in both languages. The Japanese used technical phrasing such as tの閉鎖を1拍保つ and left “postage stamp” in English. |
| K1 | 2 | 2 | 2 | 2 | 2.9 | Correctly preserved *kēki* and explained the long e and short final i. |
| J1 | 2 | 2 | 1 | 2 | 1.5 | Correctly contrasted ふたり and よっつ. The English wording made “four things” sound like the requested reading. |
| J2 | 2 | 2 | 2 | 2 | 2.0 | Correctly distinguished やま on its own from ざん in 火山. The English added the *san* to *zan* detail beyond the notes. |
| G1 | 1 | 1 | 0 | 2 | 9.2 | The English correctly explained は and を. The Japanese reversed which particle the learner used and wrote とうだい for “topic.” |
| **Total** | **11** | **11** | **8** | **12** | | **42/48** |

No teaching reply added an unnecessary follow-up or generated a retry. The retry points are for the prepared curriculum items. The median displayed reply duration across the six cases was 2.45 seconds. Billed token counts were not recorded.

For E1, reviewed the planned local response: “生 can be read in different ways. Could you share the word or sentence?” / “「生」は、ことばによって読み方が変わります。ことばか文を教えてください。” This meets the case rubric by asking for context without grading or giving a retry. This was a manual simulation of the application branch, with no model call or production code for E1.

The combined design reached the 42/48 score threshold. Gemini missed the separate full-accuracy requirement. Keep provider selection open and compare a second candidate using the same explanation-only prompt and prepared retries. Treat the observed times as one small playground sample.

### Gemini 3.8 Flash for explanations only

Ran the same six prompts in the free AI Studio playground, in fresh temporary chats with search grounding off and no API key selected. Flash used Low thinking, its lowest available setting. Flash-Lite used Minimal. The first H1 request returned an internal error and succeeded on a fresh retry. K1 was repeated after an incomplete browser capture. The table uses the complete replies and their displayed durations. [Gemini 3.8 Flash pricing](https://aistudio.google.com/docs/pricing#gemini-3.8-flash)

| Case | Accuracy | Mistake | Bilingual | Retry | Seconds | Review notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| H1 | 2 | 2 | 2 | 2 | 8.5 | Correctly contrasted the upper strokes and the readings. |
| H2 | 2 | 2 | 1 | 2 | 4.4 | Correctly explained the one-beat hold. The Japanese included English glosses and a technical description of the t sound. |
| K1 | 2 | 2 | 2 | 2 | 13.5 | Preserved *kēki* and distinguished the long e from the short final i. |
| J1 | 2 | 2 | 2 | 2 | 12.6 | Clearly tied よっつ to 四つ and ふたり to 二人 in both languages. |
| J2 | 2 | 2 | 1 | 2 | 8.4 | Correctly distinguished やま and ざん. The Japanese left “volcano” untranslated. |
| G1 | 2 | 2 | 2 | 2 | 3.9 | Correctly identified は as the learner's choice and を as the answer in both languages, with the object and topic distinction. |
| **Total** | **12** | **12** | **10** | **12** | | **46/48** |

The prepared retries earned the retry points. The same manually reviewed local E1 response meets the rubric, with no provider request. The median displayed duration was 8.45 seconds for the six completed Flash replies versus 2.45 seconds for Flash-Lite. These are small playground samples, and billed tokens were not recorded.

Flash met the screening bar of 42/48 and full teaching accuracy in this run. Final provider selection remains open.

### GPT-6 Luna for explanations only

Ran six paid requests in the OpenAI Playground using `gpt-6-luna`, Standard tier, Low reasoning, optional log storage off, and all tools off. Each case used a fresh conversation and the same explanation-only prompt and verified notes as the Flash run. The app's prepared retries were paired with the replies for scoring. E1 was reviewed locally as above and made no provider request.

| Case | Accuracy | Mistake | Bilingual | Retry | Seconds | Review notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| H1 | 2 | 2 | 2 | 2 | 7.048 | Correctly contrasted the readings and upper strokes. Timing includes a pause between browser observations. |
| H2 | 2 | 2 | 2 | 2 | 6.245 | Explained the one-beat hold before て. The Japanese uses a technical description of the t sound. |
| K1 | 2 | 2 | 2 | 2 | 7.291 | Correctly identified the long e and short final i. “The e after ケ” could be phrased more precisely as the vowel in ケ. |
| J1 | 2 | 2 | 1 | 2 | 3.811 | Correctly distinguished four things and two people. The Japanese phrase 人を二人数えます is awkward. |
| J2 | 2 | 2 | 1 | 2 | 3.712 | Correctly distinguished the readings. The Japanese left “volcano” untranslated. |
| G1 | 2 | 2 | 2 | 2 | 5.547 | Correctly identified を as the object marker and は as the topic marker in both languages. |
| **Total** | **12** | **12** | **10** | **12** | | **46/48** |

#### Complete Luna replies

| Case | English | 日本語 |
| --- | --- | --- |
| H1 | The answer is き (ki), not さ (sa). き has two upper horizontal strokes; さ has one. | 答えは「さ」ではなく「き」（ki）です。「き」は上の横線が二本で、「さ」は一本です。 |
| H2 | In きって, small っ doesn’t lengthen the vowel. It holds the t closure for one beat before て. | きっての小さい「っ」は、母音を長くしません。「て」の前で、tの音を一拍止めます。 |
| K1 | ー lengthens the vowel before it. In ケーキ, it lengthens the e after ケ; the final i is short. | ーは前の母音を伸ばします。ケーキではケの後のeを伸ばし、最後のiは短く発音します。 |
| J1 | 四つ is read よっつ and counts four things. ふたり means two people. | 四つ は「よっつ」と読み、物を四つ数えます。「ふたり」は人を二人数えます。 |
| J2 | 火山 is read かざん and means “volcano.” 山 is やま on its own, but it is read ざん in this word. | 火山は「かざん」と読み、「volcano」という意味です。山は単独では「やま」ですが、この言葉では「ざん」と読みます。 |
| G1 | The correct particle is を, pronounced “o” here. It marks 水 as the thing being drunk; は marks the topic. | 正しい助詞は「を」で、ここでは「お」と読みます。飲むものの「水」を示します。「は」は話題を示します。 |

Luna and Flash both reached 46/48 and full accuracy on all six cases. Both lost bilingual clarity points on two cases. Luna's median observed wall time was 5.896 seconds, versus Flash's 8.45 seconds of displayed reply duration. Luna's timing includes browser interaction and rendering, with additional observation delay on H1. The different measurement methods and single sample per case limit the speed comparison. Billed token counts and actual charges were not recorded. Both meet the proposed screening bar with the locally reviewed E1 response. Repeat with consistent API timing and token accounting before choosing a provider.
