// const {ApolloServer} = require('@apollo/server');
// const {startStandaloneServer} = require('@apollo/server/standalone');

import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import axios from "axios";




const typeDefs = `
    type User {
        id: ID!,
        name: String,
        username: String,
        email: String,
        phone: String,
        website: String,
    }

    type Todo {
        id: ID!,
        title: String,
        completed: Boolean,
    }

    type Query {
        todos: [Todo]
        users: [User]
        getUser(id: ID!): User
    }
`


const resolvers = {

  Query: {
    // yaha axios bata data lim
    todos: async() => (await axios.get(`https://jsonplaceholder.typicode.com/todos`)).data,

    users: async() => (await axios.get(`https://jsonplaceholder.typicode.com/users`)).data,

    getUser: async(parent, { id }) => (await axios.get(`https://jsonplaceholder.typicode.com/users/${id}`)).data

  },

};


const server = new ApolloServer({
    typeDefs,
    resolvers,
});

const {url} = await startStandaloneServer(server, {
    listen: {port : 4000}
})

console.log(`🚀  Server ready at: ${url}`);