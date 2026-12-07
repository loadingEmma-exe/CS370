import express from 'express';
import Papa from 'papaparse'; //npm install express papaparse
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg'

const app = express();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

app.get('api/boardgames_ranks', async (req, res) => {
    try {
        const csv = await readFile(
            new URL('./data/boardgames_ranks.csv', import.meta.url),
            'utf-8'
        );

        const {data, errors, meta } = Papa.parse(csv, {
            header: true,
            skipEmptyLines: 'greedy'
        });

        if (errors.length)
        {
            throw new Error('Invalid CSV')
        }

        res.json({
            columns: meta.fields,
            rows: data,
            count: data.length
        });
    }
    catch (error) 
    {
        res.status(500).json({
            error: 'Unable to load CSV data.'
        });
    }
});

app.get('api/users/login', async (req,res) => {

})

app.listen(3001)