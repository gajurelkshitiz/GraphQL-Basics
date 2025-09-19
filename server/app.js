import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';

import express from "express";
import http from "http";
import cors from "cors";


// The GraphQL Schema:
const typeDefs = `
    type Query {
        hello: String,
    }
`

// A map of functions which returns data form the schema,
const resolvers = {
    Query : {
        hello: () => 'world',
    }
};

const app = express();
const httpServer = http.createServer(app);

// Setup Apollo Server
const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [ ApolloServerPluginDrainHttpServer({ httpServer })],
});

await server.start()

app.use(
    cors(),
    express.json(),
    expressMiddleware(server),
);


await new Promise ( (resolve) => httpServer.listen({ port: 5000 }, resolve));
console.log(`Server is ready at http:\\localhost:5000`);