# GraphQL Server Setup with Apollo Server

This is a GraphQL server implementation using Apollo Server and Express.js that provides a complete backend solution for GraphQL API.

## Installation

```bash
npm init -y
npm install apollo-server-express express graphql
npm install -D nodemon
```

## Server Configuration

### Basic Server Setup (index.js)

```javascript
const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { typeDefs, resolvers } = require('./app');

async function startServer() {
  const app = express();
  
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      // Add authentication, database connections, etc.
      return {
        user: req.user,
        // db: database connection
      };
    }
  });

  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}${server.graphqlPath}`);
  });
}

startServer().catch(error => {
  console.error('Error starting server:', error);
});
```

## GraphQL Schema Definition

### Type Definitions (app.js)

```javascript
const { gql } = require('apollo-server-express');

const typeDefs = gql`
  # Scalar types
  scalar Date

  # Object types
  type User {
    id: ID!
    name: String!
    email: String!
    age: Int
    posts: [Post!]!
    createdAt: Date!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
    published: Boolean!
    createdAt: Date!
  }

  # Input types
  input CreateUserInput {
    name: String!
    email: String!
    age: Int
  }

  input UpdateUserInput {
    name: String
    email: String
    age: Int
  }

  input CreatePostInput {
    title: String!
    content: String!
    authorId: ID!
  }

  # Root types
  type Query {
    # User queries
    users: [User!]!
    user(id: ID!): User
    userByEmail(email: String!): User
    
    # Post queries
    posts: [Post!]!
    post(id: ID!): Post
    postsByUser(userId: ID!): [Post!]!
  }

  type Mutation {
    # User mutations
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User!
    deleteUser(id: ID!): Boolean!
    
    # Post mutations
    createPost(input: CreatePostInput!): Post!
    updatePost(id: ID!, title: String, content: String): Post!
    deletePost(id: ID!): Boolean!
    publishPost(id: ID!): Post!
  }

  type Subscription {
    userAdded: User!
    postAdded: Post!
    postUpdated: Post!
  }
`;

module.exports = { typeDefs };
```

## Resolvers Implementation

### Resolver Functions

```javascript
// Mock database (in production, use real database)
let users = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 30, createdAt: new Date() },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 25, createdAt: new Date() }
];

let posts = [
  { 
    id: '1', 
    title: 'GraphQL Basics', 
    content: 'Learning GraphQL...', 
    authorId: '1', 
    published: true, 
    createdAt: new Date() 
  }
];

const resolvers = {
  // Query resolvers
  Query: {
    users: () => users,
    user: (parent, { id }) => users.find(user => user.id === id),
    userByEmail: (parent, { email }) => users.find(user => user.email === email),
    posts: () => posts,
    post: (parent, { id }) => posts.find(post => post.id === id),
    postsByUser: (parent, { userId }) => posts.filter(post => post.authorId === userId)
  },

  // Mutation resolvers
  Mutation: {
    createUser: (parent, { input }) => {
      const newUser = {
        id: String(users.length + 1),
        ...input,
        createdAt: new Date()
      };
      users.push(newUser);
      return newUser;
    },

    updateUser: (parent, { id, input }) => {
      const userIndex = users.findIndex(user => user.id === id);
      if (userIndex === -1) throw new Error('User not found');
      
      users[userIndex] = { ...users[userIndex], ...input };
      return users[userIndex];
    },

    deleteUser: (parent, { id }) => {
      const userIndex = users.findIndex(user => user.id === id);
      if (userIndex === -1) return false;
      
      users.splice(userIndex, 1);
      return true;
    },

    createPost: (parent, { input }) => {
      const newPost = {
        id: String(posts.length + 1),
        ...input,
        published: false,
        createdAt: new Date()
      };
      posts.push(newPost);
      return newPost;
    }
  },

  // Field resolvers
  User: {
    posts: (parent) => posts.filter(post => post.authorId === parent.id)
  },

  Post: {
    author: (parent) => users.find(user => user.id === parent.authorId)
  }
};

module.exports = { resolvers };
```

## Advanced Features

### Authentication & Authorization

```javascript
const jwt = require('jsonwebtoken');

const resolvers = {
  Query: {
    me: (parent, args, context) => {
      if (!context.user) throw new Error('Not authenticated');
      return context.user;
    }
  },

  Mutation: {
    login: async (parent, { email, password }) => {
      const user = users.find(u => u.email === email);
      if (!user) throw new Error('Invalid credentials');
      
      // Verify password (use bcrypt in production)
      const token = jwt.sign({ userId: user.id }, 'SECRET_KEY');
      return { token, user };
    }
  }
};
```

### Database Integration

```javascript
// With MongoDB/Mongoose
const User = require('./models/User');

const resolvers = {
  Query: {
    users: async () => await User.find(),
    user: async (parent, { id }) => await User.findById(id)
  },

  Mutation: {
    createUser: async (parent, { input }) => {
      const user = new User(input);
      return await user.save();
    }
  }
};
```

### Error Handling

```javascript
const { AuthenticationError, ForbiddenError, UserInputError } = require('apollo-server-express');

const resolvers = {
  Mutation: {
    deleteUser: (parent, { id }, context) => {
      if (!context.user) {
        throw new AuthenticationError('Must be logged in');
      }
      
      if (context.user.role !== 'admin') {
        throw new ForbiddenError('Must be admin');
      }
      
      const user = users.find(u => u.id === id);
      if (!user) {
        throw new UserInputError('User not found');
      }
      
      // Delete user logic
    }
  }
};
```

### Subscriptions Setup

```javascript
const { PubSub } = require('apollo-server-express');
const pubsub = new PubSub();

const resolvers = {
  Mutation: {
    createUser: (parent, { input }) => {
      const newUser = { id: generateId(), ...input };
      users.push(newUser);
      
      // Publish subscription
      pubsub.publish('USER_ADDED', { userAdded: newUser });
      
      return newUser;
    }
  },

  Subscription: {
    userAdded: {
      subscribe: () => pubsub.asyncIterator(['USER_ADDED'])
    }
  }
};
```

## Environment Configuration

### Package.json Scripts

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest"
  }
}
```

### Environment Variables

```bash
# .env file
PORT=4000
DATABASE_URL=mongodb://localhost:27017/graphql
JWT_SECRET=your-secret-key
NODE_ENV=development
```

## GraphQL Playground

Access GraphQL Playground at `http://localhost:4000/graphql` for:

- Schema exploration
- Query testing
- Documentation browsing
- Real-time query execution

### Example Queries

```graphql
# Query
query GetUsers {
  users {
    id
    name
    email
    posts {
      id
      title
    }
  }
}

# Mutation
mutation CreateUser {
  createUser(input: {
    name: "Alice Johnson"
    email: "alice@example.com"
    age: 28
  }) {
    id
    name
    email
  }
}
```

## Best Practices

1. **Schema Design**: Keep schema flat and intuitive
2. **Resolver Organization**: Separate resolvers by domain
3. **Error Handling**: Use proper GraphQL error types
4. **Authentication**: Implement proper auth middleware
5. **Caching**: Use DataLoader for N+1 query problems
6. **Validation**: Validate inputs before processing
7. **Documentation**: Document your schema thoroughly

## Production Considerations

- Use environment variables for configuration
- Implement proper logging
- Add rate limiting
- Use database connection pooling
- Implement query complexity analysis
- Add monitoring and metrics

## Learn More

- [Apollo Server Documentation](https://www.apollographql.com/docs/apollo-server/)
- [GraphQL Best Practices](https://graphql.org/learn/best-practices/)
- [Schema Design Guide](https://www.apollographql.com/docs/apollo-server/schema/schema/)