FROM postgres:16

COPY init.sql /docker-entrypoint-initdb.d/
COPY boardgames_ranks.csv /docker-entrypoint-initdb.d/