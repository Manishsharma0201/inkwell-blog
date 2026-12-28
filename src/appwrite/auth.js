import conf from "../conf/conf";
import { Client, Account, ID } from "appwrite";

const client = new Client()
  .setEndpoint(conf.appwriteUrl)
  .setProject(conf.appwriteProjectId);
const account = new Account(client);

export default {
  async createAccount({ email, password, name }) {
    await account.create(ID.unique(), email, password, name);
    return this.login({ email, password });
  },
  login({ email, password }) {
    return account.createEmailSession(email, password);
  },
  async getCurrentUser() {
    try {
      return await account.get();
    } catch (error) {
      if (error.code === 401) return null;
      throw error;
    }
  },
  async logout() {
    try {
      await account.deleteSession("current");
    } catch (error) {
      if (error.code !== 401) throw error;
    }
  },
};
