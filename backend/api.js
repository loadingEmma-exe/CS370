import express from 'express';
import Papa from 'papaparse'; //npm install express papaparse
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg'

const app = express() 

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
const client = await pool.connect()

app.get('api/users/login', async (req,res) => {
    try{
        const { username, password } = req.body

        const result = await client.query(
            `SELECT id FROM USERS WHERE username = '$1' AND password = '$1'`,[username, password]
        );

        res.status(200).json(result.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.get('api/myCollection', async (req,res) => {
    try{
        const { id } = req.body

        const collection = await client.query(
            `SELECT
                owned.*,
                games.name,
                AVG(reviews.rating) AS average_rating
            FROM owned
            JOIN games
                ON owned.game_id = games.id
            LEFT JOIN reviews
                ON reviews.owned_id = owned.id
            WHERE owned.user_id = $1
            GROUP BY
                owned.id,
                games.name
            ORDER BY games.name ASC`,
            [id]
        )

        res.status(200).json(collection.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.get('api/deleteCollection', async (req,res) => {
    try{
        const { user_id, game_id } = req.body

        const confirmation = await client.query(
            `DELETE FROM OWNED WHERE user_id = $1 AND game_id = $2`,[user_id, game_id]
        )

        res.status(200).json(confirmation.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.get('api/addCollection', async (req,res) => {
    try{
        const { user_id, game_id } = req.body

        const confirmation = await client.query(
            'INSERT INTO OWNED(user_id, game_id) VALUES ($1, $2) RETURNING *',[user_id, game_id]
            
        )
        res.status(200).json(confirmation.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.get('api/aisuggestion', async (req,res) => {
    try{
        const { user_id, query_request } = req.body

        
    }
})
app.get('api/othersCollection', async (req,res) => {
    try{
        const { user_id } = req.body
        const collections = await client.query(
            `SELECT
                owned.id,
                users.displayname,
                games.title,
                AVG(reviews.rating) AS average_rating
            FROM owned
            JOIN users
                ON owned.user_id = users.id
            JOIN games
                ON owned.game_id = games.id
            LEFT JOIN reviews
                ON reviews.owned_id = owned.id
            WHERE owned.user_id != $1
            GROUP BY
                owned.id,
                users.displayname,
                games.title
            ORDER BY users.displayname ASC;`,[user_id]
        )

        res.status(200).json(collections.rows)
    }
    catch(err){
        res.status(500).json(err)
    }
})

app.listen(3000)