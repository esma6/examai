import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

export default api;

export const authApi = {
  register: (data: any) => api.post("/api/auth/register", data),
  login: (email: string, password: string) =>
    api.post("/api/auth/login", new URLSearchParams({ username: email, password }), {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    }),
  me: () => api.get("/api/auth/me"),
  resetPassword: (email: string, new_password: string) =>
    api.post("/api/auth/reset-password", { email, new_password }),
};

export const examApi = {
  create: (data: any) => api.post("/api/exams", data),
  myExams: () => api.get("/api/exams/my"),
  getExam: (id: number) => api.get(`/api/exams/${id}`),
  publish: (id: number) => api.patch(`/api/exams/${id}/publish`),
  delete: (id: number) => api.delete(`/api/exams/${id}`),
  getSubmissions: (id: number) => api.get(`/api/exams/${id}/submissions`),

  // Öğrenci
  publishedExams: () => api.get("/api/exams/published"),
  takeExam: (id: number) => api.get(`/api/exams/take/${id}`),
  submitExam: (id: number, answers: any[]) =>
    api.post(`/api/exams/${id}/submit`, { answers }),
  mySubmissions: () => api.get("/api/exams/my-submissions"),
};
