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
