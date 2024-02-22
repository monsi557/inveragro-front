import { appFetch, parseFormData, queryfy } from "@/utils";

import type { UserFormType } from "@/configs";
import type { IGPAP, TDetailedUser, TIncType, TSMR, TUsers } from "@/types";

export async function getAllUsers(csr?: number, query?: string): TIncType<IGPAP<TUsers>> {
  const [response, error] = await appFetch<IGPAP<TUsers>>({
    httpMethod: "GET",
    uri: `Users/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueUser(id?: number | string): TIncType<TDetailedUser> {
  if (id === "new") return {};
  const [response, error] = await appFetch<TDetailedUser>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Users/Get/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createUser(data?: UserFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    httpMethod: "POST",
    uri: "Users/Create",
    body: parseFormData<UserFormType>(data, ["id"]),
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function updateUser(body: UserFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    uri: "Users/Update/" + body.id,
    httpMethod: "PATCH",
    body: parseFormData<UserFormType>(
      body,
      ["id", "role", "status", "user_type", "confirm_password", "create_time", "reset_password"],
      [{ name: "user_face", repl: "user_face" }]
    ),
  });
  if (err) throw new Error(err.message);
  return response;
}
