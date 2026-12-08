CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    displayname VARCHAR(50) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS games (
    
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    yearpublished INTEGER,
    rank INTEGER,
    bayesaverage NUMERIC(6,3),
    average NUMERIC(6,3),
    usersrated INTEGER,
    is_expansion BOOLEAN,
    abstracts_rank INTEGER,
    cgs_rank INTEGER,
    childrensgames_rank INTEGER,
    familygames_rank INTEGER,
    partygames_rank INTEGER,
    strategygames_rank INTEGER,
    thematic_rank INTEGER,
    wargames_rank INTEGER
);

CREATE TABLE IF NOT EXISTS owned (
    id SERIAL PRIMARY KEY,

    game_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,

    FOREIGN KEY (game_id)
        REFERENCES owned(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (game_id, user_id)
);

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,

    owned_id INTEGER NOT NULL,

    rating INTEGER NOT NULL
        CHECK (rating BETWEEN 1 AND 10),

    review_text TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (owned_id)
        REFERENCES owned(id)
        ON DELETE CASCADE,

    UNIQUE (owned_id)
);


INSERT INTO users (displayname, username, password)
VALUES
    ('alice', 'alice', 'password'),
    ('bob', 'bob', 'password'),
    ('charlie', 'charlie', 'password'),
    ('dave', 'dave', 'password')
ON CONFLICT (username) DO NOTHING;
ON CONFLICT (displayname) DO NOTHING;

COPY games(
    id,
    name,
    yearpublished,
    rank,
    bayesaverage,
    average,
    usersrated,
    is_expansion,
    abstracts_rank,
    cgs_rank,
    childrensgames_rank,
    familygames_rank,
    partygames_rank,
    strategygames_rank,
    thematic_rank,
    wargames_rank
)
FROM '/docker-entrypoint-initdb.d/boardgames_ranks.csv'
DELIMITER ','
CSV HEADER;