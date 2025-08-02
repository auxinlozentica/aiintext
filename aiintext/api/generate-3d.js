// api/generate-3d.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const { prompt } = req.body || {};
  const r8_FMEIFpIe1CofEyHdZPjI3HUESF8CTbo33mwMv = process.env.r8_FMEIFpIe1CofEyHdZPjI3HUESF8CTbo33mwMv;

  if (!r8_FMEIFpIe1CofEyHdZPjI3HUESF8CTbo33mwMv) {
    res.status(500).json({ error: "API token is not configured on the server. Please check Vercel project environment variables." });
    return;
  }
  const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
  try {
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${r8_FMEIFpIe1CofEyHdZPjI3HUESF8CTbo33mwMv}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: "5957069d5c509126a73c7cb68abcddbb985ae503a43a7530-fe168d3a7769991a",
        input: { prompt: prompt, save_mesh: true },
      }),
    });
    let prediction = await response.json();
    if (response.status !== 201) {
      res.status(response.status).json({ error: prediction.detail });
      return;
    }
    while (prediction.status !== "succeeded" && prediction.status !== "failed") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const pollResponse = await fetch(prediction.urls.get, {
        headers: { "Authorization": `Token ${REPLICATE_API_TOKEN}` },
      });
      prediction = await pollResponse.json();
    }
    if (prediction.status === "failed") {
      res.status(500).json({ error: "Model generation failed. Try a simpler prompt." });
      return;
    }
    const glbUrl = prediction.output.find(url => url.endsWith('.glb'));
    if (!glbUrl) {
      res.status(500).json({ error: "AI did not produce a valid .glb model file." });
      return;
    }
    res.status(200).json({ modelUrl: glbUrl });
  } catch (error) {
    res.status(500).json({ error: `An unexpected error occurred: ${error.message}` });
  }
}
