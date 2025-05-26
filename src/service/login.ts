import RequestUtils from "../utils/request";
import dofService from "./dof";

class LoginService {
  async register(username: string, password: string) {
    const serverIp = await dofService.load0627ServerIp();
    const response = await RequestUtils.post(
      `http://${serverIp}/register`,
      JSON.stringify({
        username,
        password,
      })
    );
    return response;
  }

  async login(username: string, password: string) {
    const serverIp = await dofService.load0627ServerIp();
    const response = await RequestUtils.post(
      `http://${serverIp}/login`,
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
