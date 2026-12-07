import express from 'express';
import Papa from 'papaparse'; //npm install express papaparse
import { readFile } from 'node:fs/promises';

const app = express();

app.get('api/boardgames_ranks', async (requestAnimationFrame, res) => {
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
            total: data.length
        });
    }
    catch (error) 
    {
        res.status(500).json({
            error: 'Unable to load CSV data.'
        });
    }
});

app.listen(3001)