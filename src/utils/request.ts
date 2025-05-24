import axios, { AxiosHeaders, AxiosRequestConfig } from "axios";

class RequestUtils {
  static async post(
    url: string,
    params: any,
    data: any,
    headers?: AxiosHeaders,
    options?: AxiosRequestConfig
  ) {
    return this.request(url, "POST", params, data, headers, options);
  }

  static async request(
    url: string,
    method: "GET" | "POST",
    params: any,
    data: any,
    headers?: AxiosHeaders,
    options?: AxiosRequestConfig
  ) {
    const response = await axios({
      ...options,
      url,
      method,
      params,
      data,
      headers,
      timeout: 5000,
    });
    return response.data;
  }
}

export default RequestUtils;
