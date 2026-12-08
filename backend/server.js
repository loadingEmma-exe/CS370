import express from 'express';
import Papa from 'papaparse'; //npm install express papaparse
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg'
import cors from 'cors'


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

let apiKey

try{
    let apiKey = (await readFile(".env.secrets", "utf8")).trim();
}catch(err){
    
}

app.post('/api/users/login', async (req,res) => {
    try{
        console.log(req.body)
        const { username, password } = req.body

        const result = await pool.query(
            `SELECT id, displayname FROM USERS WHERE username = $1 AND password = $2`,[username, password]
        );
        res.status(200).json(result.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/myCollection', async (req,res) => {
    try{
        console.log("req", req.body)
        const {userId} = req.body

        const collection = await pool.query(
            `SELECT
                owned.id AS owned_id,
                owned.user_id,
                owned.game_id,
                games.name,

                COUNT(reviews.id) AS review_count,

                ROUND(
                    AVG(reviews.rating),
                    2
                ) AS average_rating

            FROM owned

            JOIN games
                ON owned.game_id = games.id

            LEFT JOIN reviews
                ON reviews.owned_id = owned.id

            WHERE owned.user_id = $1

            GROUP BY
                owned.id,
                owned.user_id,
                owned.game_id,
                games.name

            ORDER BY games.name ASC`,
            [userId]
        )

        console.log("collection", collection.rows)
        res.status(200).json(collection.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/deleteCollection', async (req,res) => {
    try{
        const { user_id, game_id } = req.body

        const confirmation = await pool.query(
            `DELETE FROM OWNED WHERE user_id = $1 AND game_id = $2 RETURNING *`,[user_id, game_id]
        )

        res.status(200).json(confirmation.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/addCollection', async (req,res) => {
    try{
        console.log(req.body)
        const { userId, gameId } = req.body
  
        const confirmation = await pool.query(
            'INSERT INTO OWNED(user_id, game_id) VALUES ($1, $2) RETURNING *',[userId, gameId]
        )
        
        res.status(200).json(confirmation.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/aisuggestion', async (req,res) => {
    try{
        if (!apiKey){
            return
        }

        const { user_id, query_request } = req.body

        const games = await pool.query('SELECT name, bayesaverage FROM games')
        const reviews = await pool.query(
            `SELECT
                reviews.*,
                games.name
            FROM reviews
            JOIN owned
                ON reviews.owned_id = owned.id
            JOIN games
                ON owned.game_id = games.id
            WHERE owned.user_id = $1
            ORDER BY reviews.created_at DESC`,
            [user_id]
        );

        const instructions = "You are a helpful assistant who is helping users decide on what game they should try next based on what they like, and what they are interested in. I have also provided you with a list of games to chose from in your reccomendation."

        const uri = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

        const body = {
            systemInstruction: {
                parts: [
                    {
                        text: instructions
                    }
                ]
            },

            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text: JSON.stringify(reviews.rows)
                        },
                        {
                            text: query_request
                        },
                        {
                            text: JSON.stringify(games.rows)
                        }
                    ]
                }
            ],

            generationConfig: {
                maxOutputTokens: 100,
                temperature: 0
            }
        };

        const response = await fetch(uri, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },
            body: JSON.stringify(body)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error?.message || "Gemini API request failed");
        }

        const aiResponse =
            result.candidates[0].content.parts
                .map(part => part.text || "")
                .join("");

        res.status(200).json({
            response: aiResponse
        });

    } catch (error) {
        console.error("Gemini Error:", error);
        res.status(500).json({
            error: error.message
        });
    }
})
app.post('/api/othersCollection', async (req,res) => {
    try{
        console.log(req.body)
        const {userId} = req.body
        const collections = await pool.query(
            `SELECT
                owned.id AS owned_id,

                users.displayname,

                games.name,

                COUNT(reviews.id) AS review_count,

                ROUND(
                    AVG(reviews.rating),
                    2
                ) AS average_rating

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
                games.name

            ORDER BY
                users.displayname ASC,
                games.name ASC;`,[userId]
        )
        console.log(collections.rows)
        res.status(200).json(collections.rows)
    }
    catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/review/add', async (req,res) => {
    try {
        const { owned_id, review_text, review_rating } = req.body

        const review = await pool.query(
            `INSERT INTO reviews (
                owned_id,
                rating,
                review_text
            )
            VALUES ($1, $2, $3)
            RETURNING *`,
            [owned_id, review_rating, review_text]
        )

        res.status(200).json(review.rows)
    }
    catch(err) {
        console.error(err)
        res.status(500).json({
            error: err.message
        })
    }
})
app.post('/api/games', async (req,res) => {
    try {
        const { userId, searchText = "" } = req.body

        console.log("uid ",userId)
        console.log("search ",searchText)
        let query = `
            SELECT
                g.id,
                g.name,
                g.bayesaverage,
                g.is_expansion
            FROM games g
            WHERE NOT EXISTS (
                SELECT 1
                FROM owned o
                WHERE o.game_id = g.id
                AND o.user_id = $1
            )
        `
        console.log("YO!")
        let values = [userId]
        console.log("values ",values)
        if (searchText) {
            query += ` AND g.name ILIKE $2`
            values.push(`%${searchText}%`)
        }
        console.log("YIP")
        query += `
            ORDER BY g.bayesaverage DESC
            LIMIT 100
        `

        console.log("query: ",query)
        console.log("values: ",values)
        const games = await pool.query(query, values)

        res.status(200).json(games.rows)
    } catch(err) {
        res.status(500).json(err)
    }
})

app.post('/api/review/delete', async (req, res) => {
    try{
        const {review_id} = req.body

        const confirmation = pool.query('DELETE FROM reviews WHERE id = $1 RETURNING *',[review_id])

        res.status(200).json(confirmation.rows)
    }catch(err){
        res.status(500).json(err)
    }
})
app.post('/api/reviews/getall', async (req, res) => {
    try{
        const {owned_id} = req.body

        const reviews = pool.query('SELECT * FROM reviews WHERE owned_id = $1',[owned_id])

        res.status(200).json(reviews.rows)
    }catch(err){
        res.status(500).json(err)
    }
})

app.listen(3000)