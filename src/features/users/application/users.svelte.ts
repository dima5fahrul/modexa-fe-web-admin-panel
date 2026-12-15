// The users list and invite form of P:pages/UsersPage.tsx, on the shared list-plus-create state.
import { inviteUser, USERS_PATH } from "../data/usersRepository";
import type { AdminUser } from "../domain/users";
import { createSimpleCrud } from "./simpleCrud.svelte";

export const createUsers = () => createSimpleCrud<AdminUser>(() => USERS_PATH, inviteUser);
