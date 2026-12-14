import axios, { type AxiosRequestConfig } from "axios";
import { useAuthStore } from "@/Store/AuthStore";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

class APICLIENT<TRequest, TResponse> {
  endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  getAll = (config?: AxiosRequestConfig) =>
    axiosInstance.get<TResponse[]>(this.endpoint, config).then((res) => res.data);

  get = (id: string | number, config?: AxiosRequestConfig) =>
    axiosInstance.get<TResponse>(`${this.endpoint}/${id}`, config).then((res) => res.data);

  getCustom = <TResult = TResponse>(path: string, config?: AxiosRequestConfig) =>
    axiosInstance.get<TResult>(`${this.endpoint}/${path}`, config).then((res) => res.data);

  create = (entity: TRequest) =>
    axiosInstance.post<TResponse>(this.endpoint, entity).then((res) => res.data);

  update = (id: string | number, entity: TRequest) =>
    axiosInstance.put<TResponse>(`${this.endpoint}/${id}`, entity).then((res) => res.data);

  delete = (id: string | number) =>
    axiosInstance.delete(`${this.endpoint}/${id}`).then((res) => res.data);

  login = (entity: TRequest) =>
    axiosInstance.post<TResponse>(`${this.endpoint}/login`, entity).then((res) => res.data);

  signUp = (entity: TRequest) =>
    axiosInstance.post<TResponse>(this.endpoint, entity).then((res) => res.data);

  patch = <TPatchRequest, TPatchResponse>(
    id: string | number,
    entity: TPatchRequest
  ) =>
    axiosInstance.patch<TPatchResponse>(`${this.endpoint}/${id}`, entity).then((res) => res.data);
}

export default APICLIENT;
