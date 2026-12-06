import express from "express";
import Papa from "papaparse"; //npm install express papaparse
import { readFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";  //npm install express fast-xml-parser

const app = express();

app.get("/api/records", async (req, res) => {
  try {
    const csv = await readFile(
      new URL("./data/boardgames_ranks.csv", import.meta.url),
      "utf8"
    );

    const { data, meta } = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true
    });

    res.json({
      columns: meta.fields,
      rows: data,
      total: data.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});




app.listen(3001, () => {
  console.log("API running on http://localhost:3001");
});