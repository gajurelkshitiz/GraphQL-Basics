import './App.css';
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

const GET_TODOS = gql`
  query getTodos {
    getTodos {
      id
      title
      completed
      user {
        name
      }
    }
  }
`;

function DisplayData() {
  const { loading, error, data } = useQuery(GET_TODOS);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      <p className="ml-4 text-lg text-gray-600">Loading todos...</p>
    </div>
  );
  
  if (error) return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      <strong>Error:</strong> {error.message}
    </div>
  );

  console.log(data.getTodos);

  return (
    <div className="container mx-auto p-6 ml-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
          <h2 className="text-2xl font-bold text-white"> 📝 Todo List </h2>
          <p className="text-blue-100 mt-1">Total: {data.getTodos.length} todos found.</p>
        </div>
        
        <div className="overflow-x-auto pl-8">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  #
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Assigned To
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {data.getTodos.map((todo, index) => (
                <tr key={todo.id} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="max-w-xs">
                      <p className={`font-medium ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {todo.title}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      todo.completed 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      <span className={`w-2 h-2 rounded-full mr-2 ${
                        todo.completed ? 'bg-green-400' : 'bg-red-400'
                      }`}></span>
                      {todo.completed ? "✅ Completed" : "❌ Pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{todo.user.name}</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.getTodos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No todos found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🚀 My GraphQL Apollo App
          </h1>
          {/* <p className="text-gray-600">Manage your todos with style</p> */}
        </div>
        <DisplayData />
      </div>
    </div>
  );
}
