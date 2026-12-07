import express from "express";
import Papa from "papaparse";
import { readFile } from "node:fs/promises";

const app = express();

app.get("/api/records", async (req, res) => {
  try {
    const csv = await readFile(
      new URL("./data/boardgames_ranks.csv", import.meta.url),
      "utf8"
    );

    const { data, meta, errors } = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true
    });

    if(errors.length)
    {
      throw new Error("Invalid .CSV")
    }
    const query = String(req.query.q ?? "").toLowerCase().trim();

    const filtered = data.filter((row) =>
      Object.values(row).some((value) =>
      String(value).toLowerCase().includes(query)
    ));

    res.json({
      columns: meta.fields,
      rows: filtered,
      total: filtered.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => {
  console.log("API running on http://localhost:3001");
});