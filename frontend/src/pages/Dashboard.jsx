import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const axiosInstance = axios.create({
    baseURL: 'http://localhost:5000/api/v1',
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchTasks = async () => {
    try {
      const res = await axiosInstance.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      } else {
        toast.error('Failed to fetch tasks');
      }
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      fetchTasks();
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await axiosInstance.put(`/tasks/${editingTask.id}`, { title, description, status: editingTask.status });
        toast.success('Task updated!');
        setEditingTask(null);
      } else {
        await axiosInstance.post('/tasks', { title, description });
        toast.success('Task created!');
      }
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/tasks/${id}`);
      toast.success('Task deleted!');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete task');
    }
  };

  const startEditing = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
  };

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await axiosInstance.put(`/tasks/${task.id}`, { title: task.title, description: task.description, status: newStatus });
      fetchTasks();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center mb-8 border-b">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">TaskFlow</h1>
          <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded-full">{user.role}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 font-medium">{user.email}</span>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 font-semibold transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4">
        {/* Task Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-xl font-bold mb-4 text-gray-800">{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
          <form onSubmit={handleCreateOrUpdate} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Task Title"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Description (Optional)"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
                {editingTask ? 'Update Task' : 'Add Task'}
              </button>
              {editingTask && (
                <button type="button" onClick={cancelEdit} className="px-6 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Task List */}
        <div>
          <h2 className="text-xl font-bold mb-4 text-gray-800">Your Tasks</h2>
          {tasks.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 border-dashed">
              <p className="text-gray-500">No tasks found. Create one above!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {tasks.map(task => (
                <div key={task.id} className={`bg-white p-5 rounded-2xl shadow-sm border flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${task.status === 'COMPLETED' ? 'border-green-200 bg-green-50/30' : 'border-gray-100'}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className={`text-lg font-bold ${task.status === 'COMPLETED' ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                        {task.title}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold tracking-wide ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {task.status}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                    {user.role === 'Admin' && task.user && (
                      <p className="text-xs text-indigo-500 font-semibold mt-2">Owner: {task.user.email}</p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleStatus(task)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${task.status === 'COMPLETED' ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                    >
                      {task.status === 'COMPLETED' ? 'Mark Pending' : 'Mark Done'}
                    </button>
                    <button 
                      onClick={() => startEditing(task)}
                      className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-semibold transition"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(task.id)}
                      className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
