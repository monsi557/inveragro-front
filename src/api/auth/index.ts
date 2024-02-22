import Cookies from "universal-cookie";
import { appFetch } from "@/utils";

import type { TIncType, IUser, TSMR } from "@/types";
import type { ForgotFormType, LoginFormType } from "@/configs";

/**
 * Async Function for Login into the App, this function encrypts the params for security
 * @param data TLoginForm type Check Types
 * @returns void
 */
export async function LogIn(data: LoginFormType): TIncType<IUser> {
  const [response, err] = await appFetch<IUser>({
    uri: "Auth/login",
    httpMethod: "POST",
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });

  if (err) throw new Error(err.message);

  if (response) new Cookies().set("auth-cookie", response.JWT, { sameSite: "lax" });

  return response;
}

/**
 * Async Function for Getting an email for password forgotten
 * @param { password } string string
 * @returns void
 */
export async function ForgotPassword({ email }: ForgotFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    httpMethod: "POST",
    uri: `Auth/forgot`,
    body: JSON.stringify({ email }),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });

  if (err) throw new Error(err.message);

  return response;
}
