import RequestUtils from "../utils/request";

class LoginService {
  async register(username: string, password: string) {
    const response = await RequestUtils.post(
      `${import.meta.env.VITE_GATEWAY_URL}/register`,
      JSON.stringify({
        username,
        password,
      })
    );
    return response;
  }

  async login(username: string, password: string) {
    const response = await RequestUtils.post(
      `${import.meta.env.VITE_GATEWAY_URL}/login`,
      JSON.stringify({
        username,
        password,
      })
    );
    return response;
  }
}

const loginService = new LoginService();
export default loginService;
