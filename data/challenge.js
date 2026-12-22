// Published scores in competition order. The metric definitions specify display precision.
// NVVSpeech-Challenge/NVVSpeech-Challenge-Leaderboard, gh-pages @ 4ca50fb.
export const results = {
  understanding: [
    {
      model: "Moss-Transcribe", handle: "OpenMOSS", rank: 1, status: "Qualified",
      values: {
        bilingual: 66.39,
        zh: 65.82, zhF1: 0.6384, zhMntd: 0.3644, zhCer: 0.1009,
        en: 66.96, enF1: 0.6530, enMntd: 0.3869, enWer: 0.1730,
      },
    },
    {
      model: "AcoustiX", handle: "yunn1", rank: 2, status: "Qualified",
      values: {
        bilingual: 64.80,
        zh: 66.02, zhF1: 0.6364, zhMntd: 0.3412, zhCer: 0.0961,
        en: 63.58, enF1: 0.6185, enMntd: 0.3988, enWer: 0.1758,
      },
    },
    {
      model: "XingChenAGI", handle: "asr-student", rank: 3, status: "Qualified",
      values: {
        bilingual: 63.72,
        zh: 62.87, zhF1: 0.6202, zhMntd: 0.3592, zhCer: 0.0961,
        en: 64.55, enF1: 0.6151, enMntd: 0.4279, enWer: 0.1694,
      },
    },
    {
      model: "SighLogger", handle: "jiasy1", rank: 4, status: "Qualified",
      values: {
        bilingual: 63.53,
        zh: 62.94, zhF1: 0.6179, zhMntd: 0.3819, zhCer: 0.1126,
        en: 64.12, enF1: 0.6178, enMntd: 0.4084, enWer: 0.1859,
      },
    },
    {
      model: "Golden", handle: "nv2026", rank: 5, status: "Qualified",
      values: {
        bilingual: 49.75,
        zh: 51.48, zhF1: 0.5002, zhMntd: 0.5019, zhCer: 0.2294,
        en: 48.02, enF1: 0.4549, enMntd: 0.5847, enWer: 0.2474,
      },
    },
    {
      model: "NVV-Gen", handle: "Organizers", rank: null, status: "Baseline",
      values: {
        bilingual: 33.32,
        zh: 34.05,
        en: 32.59,
      },
    },
    {
      model: "Gemini 3.1 Flash TTS Preview", handle: "", rank: null, status: "Commercial",
      values: {
        bilingual: 52.87,
        zh: 53.04, zhF1: 0.4969, zhMntd: 0.4760, zhCer: 0.2218,
        en: 52.70, enF1: 0.5096, enMntd: 0.5223, enWer: 0.2523,
      },
    },
    // Independent Track 1 evaluations on all 1,946 clips. No competition rank.
    {
      model: "Xing-Audio-NVVASR · 6 tags", handle: "", rank: null, status: "Open-source",
      valid: 1946,
      values: {
        bilingual: 48.51,
        zh: 46.10, zhF1: 0.3908, zhMntd: 0.4934, zhCer: 0.1382,
        en: 50.92, enF1: 0.4478, enMntd: 0.4183, enWer: 0.2059,
      },
    },
    {
      model: "Multilingual-NVASR · 6 tags", handle: "", rank: null, status: "Open-source · Diagnostic",
      valid: 1941,
      values: {
        bilingual: 32.87,
        zh: 35.21, zhF1: 0.2914, zhMntd: 0.6939, zhCer: 0.1311,
        en: 30.53, enF1: 0.2554, enMntd: 0.7401, enWer: 0.2550,
      },
    },
    {
      model: "MNV-17-Qwen2.5-Omni · 15 tags", handle: "", rank: null, status: "Open-source · Diagnostic",
      valid: 1944,
      values: {
        bilingual: 34.04,
        zh: 37.97, zhF1: 0.3456, zhMntd: 0.7197, zhCer: 0.1829,
        en: 30.12, enF1: 0.2758, enMntd: 0.7469, enWer: 0.4245,
      },
    },
    {
      model: "Qwen3-Omni-30B-A3B-Instruct", handle: "", rank: null, status: "Open-source",
      valid: 1946,
      values: {
        bilingual: 44.75,
        zh: 45.84, zhF1: 0.4172, zhMntd: 0.6017, zhCer: 0.1330,
        en: 43.65, enF1: 0.4060, enMntd: 0.6216, enWer: 0.2337,
      },
    },
    {
      model: "Step-Audio-R1.1", handle: "", rank: null, status: "Open-source",
      valid: 1946,
      values: {
        bilingual: 39.77,
        zh: 41.88, zhF1: 0.3719, zhMntd: 0.6319, zhCer: 0.1515,
        en: 37.65, enF1: 0.3460, enMntd: 0.6958, enWer: 0.2651,
      },
    },
    {
      model: "FireRedAudio", handle: "", rank: null, status: "Open-source",
      valid: 1946,
      values: {
        bilingual: 39.41,
        zh: 39.12, zhF1: 0.3885, zhMntd: 0.6590, zhCer: 0.4893,
        en: 39.70, enF1: 0.3827, enMntd: 0.6950, enWer: 0.3190,
      },
    },
    {
      model: "MOSS-Audio-8B-Instruct", handle: "", rank: null, status: "Open-source",
      valid: 1946,
      values: {
        bilingual: 27.04,
        zh: 28.09, zhF1: 0.2323, zhMntd: 0.8196, zhCer: 0.1776,
        en: 25.98, enF1: 0.2184, enMntd: 0.8436, enWer: 0.2429,
      },
    },
    {
      model: "Doubao-Seed-2.1-Lite", handle: "", rank: null, status: "Commercial",
      valid: 1946,
      values: {
        bilingual: 47.53,
        zh: 47.78, zhF1: 0.4347, zhMntd: 0.5739, zhCer: 0.1164,
        en: 47.28, enF1: 0.4519, enMntd: 0.6156, enWer: 0.2037,
      },
    },
    {
      model: "StepAudio 3 Chat Preview", handle: "", rank: null, status: "Commercial · Diagnostic",
      valid: 1945,
      values: {
        bilingual: 56.13,
        zh: 58.55, zhF1: 0.5589, zhMntd: 0.4724, zhCer: 0.1119,
        en: 53.70, enF1: 0.5208, enMntd: 0.5323, enWer: 0.2108,
      },
    },
    {
      model: "Qwen3.5-Omni-Plus", handle: "", rank: null, status: "Commercial · Diagnostic",
      valid: 1943,
      values: {
        bilingual: 47.53,
        zh: 43.93, zhF1: 0.4118, zhMntd: 0.6756, zhCer: 0.1385,
        en: 51.14, enF1: 0.4985, enMntd: 0.5833, enWer: 0.2082,
      },
    },
    {
      model: "Gemini 3.1 Pro Preview", handle: "", rank: null, status: "Commercial · Diagnostic",
      valid: 1931,
      values: {
        bilingual: 55.56,
        zh: 56.86, zhF1: 0.5347, zhMntd: 0.4426, zhCer: 0.1709,
        en: 54.26, enF1: 0.5218, enMntd: 0.4987, enWer: 0.2292,
      },
    },
    {
      model: "Gemini 3.8 Flash", handle: "", rank: null, status: "Commercial · Diagnostic",
      valid: 1945,
      values: {
        bilingual: 49.16,
        zh: 55.12, zhF1: 0.5250, zhMntd: 0.4856, zhCer: 0.1913,
        en: 43.20, enF1: 0.4085, enMntd: 0.6484, enWer: 0.2428,
      },
    },
    {
      model: "Qwen-Audio-3.1-Captioner", handle: "", rank: null, status: "Commercial · Diagnostic",
      valid: 1942,
      values: {
        bilingual: 55.22,
        zh: 53.97, zhF1: 0.5204, zhMntd: 0.5686, zhCer: 0.1089,
        en: 56.48, enF1: 0.5605, enMntd: 0.5411, enWer: 0.1933,
      },
    },
  ],
  overall: [
    {
      model: "Tencent-HY", handle: "someone111", rank: 1, status: "Official #1",
      values: {
        bilingual: 55.51,
        zh: 54.00,
        en: 57.02,
      },
    },
    {
      model: "Moss-Transcribe", handle: "OpenMOSS", rank: 2, status: "Official #2",
      values: {
        bilingual: 55.20,
        zh: 53.32,
        en: 57.07,
      },
    },
    {
      model: "NVV-Gen", handle: "Organizers", rank: 3, status: "Baseline",
      values: {
        bilingual: 53.74,
        zh: 51.31,
        en: 56.18,
      },
    },
    {
      model: "VocalMind", handle: "Organizers", rank: null, status: "Non-competing",
      values: {
        bilingual: 56.18,
        zh: 53.62,
        en: 58.74,
      },
    },
  ],
  objective: [
    {
      model: "Moss-Transcribe", handle: "OpenMOSS", rank: 1, status: "Qualified",
      values: {
        bilingual: 74.87,
        zh: 75.97, zhAccuracy: 4.3575, zhEffect: 4.3500, zhNaturalness: 3.7213, zhQuality: 3.0463, zhExpression: 4.1938,
        en: 73.77, enAccuracy: 4.4638, enEffect: 4.1300, enNaturalness: 3.5288, enQuality: 3.0750, enExpression: 3.9250,
      },
    },
    {
      model: "NVV-Gen", handle: "Organizers", rank: 2, status: "Baseline",
      values: {
        bilingual: 73.96,
        zh: 77.62, zhAccuracy: 4.5225, zhEffect: 4.4063, zhNaturalness: 3.7325, zhQuality: 3.0263, zhExpression: 4.2175,
        en: 70.30, enAccuracy: 4.3675, enEffect: 3.8963, enNaturalness: 3.3650, enQuality: 3.0800, enExpression: 3.7400,
      },
    },
    {
      model: "Tencent-HY", handle: "someone111", rank: 3, status: "Qualified",
      values: {
        bilingual: 72.94,
        zh: 76.22, zhAccuracy: 4.5125, zhEffect: 4.2938, zhNaturalness: 3.6750, zhQuality: 3.0775, zhExpression: 4.0575,
        en: 69.66, enAccuracy: 4.3638, enEffect: 3.8438, enNaturalness: 3.3325, enQuality: 3.1550, enExpression: 3.6225,
      },
    },
    {
      model: "Gemini 3.1 Flash TTS Preview", handle: "", rank: null, status: "Commercial",
      values: {
        bilingual: 83.70,
        zh: 83.50, zhAccuracy: 4.6825, zhEffect: 4.7413, zhNaturalness: 4.0275, zhQuality: 2.9613, zhExpression: 4.6775,
        en: 83.89, enAccuracy: 4.6921, enEffect: 4.7484, enNaturalness: 4.0063, enQuality: 3.0200, enExpression: 4.7134,
      },
    },
    {
      model: "ElevenLabs", handle: "", rank: null, status: "Commercial",
      values: {
        bilingual: 81.72,
        zh: 83.03, zhAccuracy: 4.8350, zhEffect: 4.6900, zhNaturalness: 3.9150, zhQuality: 3.0213, zhExpression: 4.3838,
        en: 80.41, enAccuracy: 4.8075, enEffect: 4.5413, enNaturalness: 3.6925, enQuality: 3.0713, enExpression: 4.1613,
      },
    },
    {
      model: "VocalMind", handle: "Organizers", rank: null, status: "Non-competing",
      values: {
        bilingual: 75.80,
        zh: 79.39, zhAccuracy: 4.5975, zhEffect: 4.4775, zhNaturalness: 3.8200, zhQuality: 3.0488, zhExpression: 4.3100,
        en: 72.21, enAccuracy: 4.4488, enEffect: 3.9925, enNaturalness: 3.4538, enQuality: 3.1113, enExpression: 3.8063,
      },
    },
  ],
  subjective: [
    {
      model: "Tencent-HY", handle: "someone111", rank: 1, status: "Qualified",
      values: {
        bilingual: 48.04,
        zh: 44.48,
        en: 51.60,
        biAccuracy: 2.835, biEffect: 2.485, biNaturalness: 3.233, biQuality: 3.513, biExpression: 2.919, biMean: 2.997,
      },
    },
    {
      model: "Moss-Transcribe", handle: "OpenMOSS", rank: 2, status: "Qualified",
      values: {
        bilingual: 46.76,
        zh: 43.61,
        en: 49.91,
        biAccuracy: 2.773, biEffect: 2.440, biNaturalness: 3.204, biQuality: 3.400, biExpression: 2.921, biMean: 2.948,
      },
    },
    {
      model: "NVV-Gen", handle: "Organizers", rank: 3, status: "Baseline",
      values: {
        bilingual: 45.08,
        zh: 40.03,
        en: 50.13,
        biAccuracy: 2.671, biEffect: 2.327, biNaturalness: 3.179, biQuality: 3.352, biExpression: 2.935, biMean: 2.893,
      },
    },
    {
      model: "VocalMind", handle: "Organizers", rank: null, status: "Non-competing",
      values: {
        bilingual: 47.77,
        zh: 42.57,
        en: 52.96,
        biAccuracy: 2.804, biEffect: 2.446, biNaturalness: 3.227, biQuality: 3.450, biExpression: 3.044, biMean: 2.994,
      },
    },
  ],
};
