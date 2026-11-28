import axios from 'axios';

const apiUrl = "http://localhost:5226"
axios.defaults.baseURL = apiUrl;

axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token)
    config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(error)
    if (error.response && error.response.status === 401 && error.config.url !== '/login' && error.config.url !== '/register') {
      localStorage.removeItem('token');
      window.location.reload();
    }
    return Promise.reject(error)
  }
);

export default {
  getTasks: async () => {
    const result = await axios.get(`/items`)
    return result.data;
  },

  addTask: async (name) => {
    console.log('addTask', name)
    const res = await axios.post(`/items`, { name, isComplete: false })
    return res.data;
  },

  setCompleted: async (id, isComplete) => {
    console.log('setCompleted', { id, isComplete })
    const res = await axios.put(`/items/${id}`, { isComplete })
    return res.data;
  },

  deleteTask: async (id) => {
    console.log('deleteTask')
    const res = await axios.delete(`/items/${id}`)
    return res.data;
  },
  register: async (username, password) => {
    const res = await axios.post('/register', { username, password });
    return res.data;
  },

  login: async (username, password) => {
    const res = await axios.post('/login', { username, password });
    localStorage.setItem('token', res.data.token);
    return res.data;
  },

  logout: () => {
    localStorage.removeItem('token');
  }
};
