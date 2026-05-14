const OPENROUTER_API_KEY = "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";
const OPENROUTER_MODEL = "google/gemini-2.0-flash-exp:free";

export const getAIInsight = async (data) => {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://localhost:3000",
        "X-Title": "Seaweed Management App",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": OPENROUTER_MODEL,
        "messages": [
          {
            "role": "system",
            "content": "Anda adalah asisten ahli budidaya rumput laut di Indonesia. Berikan nasihat singkat (maksimal 2 kalimat) dalam bahasa Indonesia berdasarkan data cuaca dan kondisi tanaman."
          },
          {
            "role": "user",
            "content": `Suhu: ${data.temp}°C, Cuaca: ${data.condition}, Berat: ${data.weight}kg. Apa saran Anda?`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter Error:", errorText);
      return "Cuaca saat ini terpantau normal. Pastikan pembersihan tali dilakukan secara rutin.";
    }

    const result = await response.json();
    if (result.choices && result.choices.length > 0) {
      return result.choices[0].message.content;
    }
    
    return "Lanjutkan pemantauan rutin untuk menjaga kualitas rumput laut.";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Lanjutkan pemantauan rutin untuk menjaga kualitas rumput laut.";
  }
};
