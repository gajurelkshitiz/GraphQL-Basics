# GraphQL Apollo Client - React Application

This is a React application that demonstrates GraphQL integration using Apollo Client. The project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Apollo Client Setup

### Installation
```bash
npm install @apollo/client graphql
```

### Client Configuration
Apollo Client is configured to connect to the GraphQL server and manage data fetching, caching, and state management.

```javascript
import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';

const client = new ApolloClient({
  uri: 'http://localhost:4000/graphql', // GraphQL server endpoint
  cache: new InMemoryCache()
});

// Wrap your app with ApolloProvider
<ApolloProvider client={client}>
  <App />
</ApolloProvider>
```

## Using Apollo Client Hooks

### useQuery Hook
The `useQuery` hook is used to fetch data from the GraphQL server.

```javascript
import { useQuery, gql } from '@apollo/client';

const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      email
    }
  }
`;

function Users() {
  const { loading, error, data } = useQuery(GET_USERS);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <ul>
      {data.users.map(user => (
        <li key={user.id}>{user.name} - {user.email}</li>
      ))}
    </ul>
  );
}
```

### useMutation Hook
The `useMutation` hook is used to modify data on the server.

```javascript
import { useMutation, gql } from '@apollo/client';

const ADD_USER = gql`
  mutation AddUser($name: String!, $email: String!) {
    addUser(name: $name, email: $email) {
      id
      name
      email
    }
  }
`;

function AddUser() {
  const [addUser, { data, loading, error }] = useMutation(ADD_USER);

  const handleSubmit = (e) => {
    e.preventDefault();
    addUser({ 
      variables: { 
        name: 'John Doe', 
        email: 'john@example.com' 
      } 
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit" disabled={loading}>
        Add User
      </button>
    </form>
  );
}
```

### useLazyQuery Hook
Execute queries on demand rather than immediately when component renders.

```javascript
import { useLazyQuery, gql } from '@apollo/client';

const GET_USER_BY_ID = gql`
  query GetUserById($id: ID!) {
    user(id: $id) {
      id
      name
      email
    }
  }
`;

function UserProfile() {
  const [getUser, { loading, data, error }] = useLazyQuery(GET_USER_BY_ID);

  const handleGetUser = (userId) => {
    getUser({ variables: { id: userId } });
  };

  return (
    <div>
      <button onClick={() => handleGetUser('1')}>
        Get User 1
      </button>
      {loading && <p>Loading...</p>}
      {data && <p>{data.user.name}</p>}
    </div>
  );
}
```

## Advanced Features

### Error Handling
```javascript
import { useQuery, gql } from '@apollo/client';

function Component() {
  const { loading, error, data } = useQuery(GET_DATA, {
    errorPolicy: 'all', // Show partial data along with errors
    onError: (error) => {
      console.log('GraphQL Error:', error);
    }
  });
}
```

### Caching and Cache Updates
```javascript
const [addUser] = useMutation(ADD_USER, {
  update(cache, { data: { addUser } }) {
    const { users } = cache.readQuery({ query: GET_USERS });
    cache.writeQuery({
      query: GET_USERS,
      data: { users: [...users, addUser] }
    });
  }
});
```

### Polling and Refetching
```javascript
const { data, refetch } = useQuery(GET_USERS, {
  pollInterval: 5000, // Poll every 5 seconds
});

// Manual refetch
const handleRefresh = () => {
  refetch();
};
```

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

### `npm test`
Launches the test runner in interactive watch mode.

### `npm run build`
Builds the app for production to the `build` folder.

### `npm run eject`
**Note: This is a one-way operation!**

## Project Structure
```
src/
  ├── components/          # React components
  ├── graphql/            # GraphQL queries and mutations
  ├── hooks/              # Custom Apollo hooks
  ├── utils/              # Utility functions
  └── App.js              # Main App component with ApolloProvider
```

## Best Practices

1. **Query Organization**: Keep queries in separate files
2. **Error Boundaries**: Use React error boundaries with Apollo
3. **Loading States**: Always handle loading states
4. **Cache Management**: Understand Apollo's caching mechanism
5. **Type Safety**: Consider using TypeScript with GraphQL Code Generator

## Learn More

- [Apollo Client Documentation](https://www.apollographql.com/docs/react/)
- [GraphQL Specification](https://graphql.org/learn/)
- [React Documentation](https://reactjs.org/)