// index.js
import express from "express";
import { SessionsClient } from "@google-cloud/dialogflow";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const sessionClient = new SessionsClient({
  keyFilename: path.join(__dirname, "key.json"), // तुझी JSON key फाईल
});

app.post("/webhook", async (req, res) => {
  const { message, sessionId = "12345" } = req.body;

  const sessionPath = sessionClient.projectAgentSessionPath(
    "travelplanneragent-loxy", // तुझा Dialogflow Project ID
    sessionId
  );

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text: message,
        languageCode: "en",
      },
    },
  };

  try {
    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult;
    res.json({ reply: result.fulfillmentText });
  } catch (error) {
    console.error("Dialogflow Error:", error);
    res.status(500).json({ error: "Dialogflow request failed" });
  }
});

app.get("/", (req, res) => {
  res.send("Travel Planner Backend running 🚀");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));








const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const app = express();

app.use(bodyParser.json());

app.post("/webhook", async (req, res) => {
  const intent = req.body.queryResult.intent.displayName;

  if (intent === "Check_Weather") {
    const city = req.body.queryResult.parameters['geo-city'] || req.body.queryResult.parameters['city'];

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      console.error("Missing API Key!");
      return res.json({
        fulfillmentText: "Weather service not configured properly.",
      });
    }

    try {
      const weatherRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
      );
      const temp = weatherRes.data.main.temp;
      const desc = weatherRes.data.weather[0].description;

      return res.json({
        fulfillmentText: `The weather in ${city} is ${desc} with a temperature of ${temp}°C.`,
      });
    } catch (error) {
      console.error("API Error:", error.message);
      return res.json({
        fulfillmentText: "Sorry, I couldn’t get the weather details right now.",
      });
    }
  }

  res.json({
    fulfillmentText: "I didn’t understand that. Can you rephrase?",
  });
});

app.listen(3000, () => console.log("Server started"));
