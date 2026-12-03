const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const USERS_FILE = path.join(__dirname, "users.json");

function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return [];
  const data = fs.readFileSync(USERS_FILE, "utf8");
  return data.trim() ? JSON.parse(data) : [];
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  const parts = url.split("?")[0].split("/").filter(Boolean);
  const isUserRoute = parts[0] === "user";
  const id = parts[1] ? Number(parts[1]) : null;

  try {
    // add user
    if (method === "POST" && isUserRoute && parts.length === 1) {
      const { name, age, email } = await getBody(req);

      if (!name || !age || !email) {
        return sendJSON(res, 400, { message: "name, age and email are required." });
      }

      const users = readUsers();

      if (users.some((u) => u.email === email)) {
        return sendJSON(res, 409, { message: "Email already exists." });
      }

      const newId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
      users.push({ id: newId, name, age, email });
      writeUsers(users);

      return sendJSON(res, 201, { message: "User added successfully." });
    }

    // update user
    if (method === "PATCH" && isUserRoute && id !== null) {
      const body = await getBody(req);
      const users = readUsers();
      const user = users.find((u) => u.id === id);

      if (!user) {
        return sendJSON(res, 404, { message: "User ID not found." });
      }

      if (body.email && users.some((u) => u.email === body.email && u.id !== id)) {
        return sendJSON(res, 409, { message: "Email already exists." });
      }

      const updated = [];
      for (const field of ["name", "age", "email"]) {
        if (body[field] !== undefined) {
          user[field] = body[field];
          updated.push(field);
        }
      }

      if (updated.length === 0) {
        return sendJSON(res, 400, { message: "Nothing to update." });
      }

      writeUsers(users);
      return sendJSON(res, 200, { message: `User ${updated.join(", ")} updated successfully.` });
    }

    // delete user
    if (method === "DELETE" && isUserRoute && id !== null) {
      const users = readUsers();
      const index = users.findIndex((u) => u.id === id);

      if (index === -1) {
        return sendJSON(res, 404, { message: "User ID not found." });
      }

      users.splice(index, 1);
      writeUsers(users);
      return sendJSON(res, 200, { message: "User deleted successfully." });
    }

    // get all users
    if (method === "GET" && isUserRoute && parts.length === 1) {
      return sendJSON(res, 200, readUsers());
    }

    // get user by id
    if (method === "GET" && isUserRoute && id !== null) {
      const user = readUsers().find((u) => u.id === id);
      if (!user) {
        return sendJSON(res, 404, { message: "User not found." });
      }
      return sendJSON(res, 200, user);
    }

    sendJSON(res, 404, { message: "Route not found." });
  } catch (err) {
    sendJSON(res, 400, { message: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
