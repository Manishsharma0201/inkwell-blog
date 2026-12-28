import conf from "../conf/conf";
import {
  Client,
  ID,
  Databases,
  Storage,
  Query,
  Permission,
  Role,
} from "appwrite";
const client = new Client()
  .setEndpoint(conf.appwriteUrl)
  .setProject(conf.appwriteProjectId);
const db = new Databases(client);
const files = new Storage(client);
const collection = [conf.appwriteDatabaseId, conf.appwriteCollectionId];
const bucket = conf.appwriteBucketId;

async function request(operation) {
  try {
    return await operation;
  } catch (error) {
    if (error.code === 401) window.dispatchEvent(new Event("session-expired"));
    throw error;
  }
}
function permissions(userId, status) {
  const author = Role.user(userId);
  return [
    Permission.read(status === "active" ? Role.users() : author),
    Permission.update(author),
    Permission.delete(author),
  ];
}
export default {
  async list(mine, userId) {
    const result = [];
    const filter = mine
      ? Query.equal("userId", userId)
      : Query.equal("status", "active");
    let page;
    do {
      const queries = [filter, Query.orderDesc("$createdAt"), Query.limit(100)];
      if (result.length) queries.push(Query.cursorAfter(result.at(-1).$id));
      page = await request(db.listDocuments(...collection, queries));
      result.push(...page.documents);
    } while (page.documents.length === 100);
    return result.filter((post) =>
      mine ? post.userId === userId : post.status === "active",
    );
  },
  getPost(id) {
    return request(db.getDocument(...collection, id));
  },
  save(id, data) {
    const access = permissions(data.userId, data.status);
    return request(
      id
        ? db.updateDocument(...collection, id, data, access)
        : db.createDocument(...collection, ID.unique(), data, access),
    );
  },
  deletePost(id) {
    return request(db.deleteDocument(...collection, id));
  },
  uploadFile(file, userId, status) {
    return request(
      files.createFile(bucket, ID.unique(), file, permissions(userId, status)),
    );
  },
  setAccess(id, userId, status) {
    return request(
      files.updateFile(bucket, id, undefined, permissions(userId, status)),
    );
  },
  deleteFile(id) {
    return request(files.deleteFile(bucket, id));
  },
  getFileView(id) {
    return files.getFileView(bucket, id).toString();
  },
};
