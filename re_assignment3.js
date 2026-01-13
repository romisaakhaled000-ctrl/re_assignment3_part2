import fs from "node:fs"
import http from "node:http";
import { URL } from "node:url";

const USERS_FILE = "./users.json";

  //part2//
  // 


const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const parts = parsedUrl.pathname.split("/").filter(Boolean);

  //  GET ALL USERS
  if (req.method === "GET" && parsedUrl.pathname === "/user") {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(users));
  }

  //  GET USER BY ID
  if (req.method === "GET" && parts[0] === "user" && parts[1]) {
    const id = Number(parts[1]);
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    const user = users.find(u => u.id === id);

    if (!user) {
      res.writeHead(404);
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    res.writeHead(200);
    return res.end(JSON.stringify(user));
  }

  //  ADD USER
  if (req.method === "POST" && parsedUrl.pathname === "/user") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const { id,name, age, email } = JSON.parse(body);
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));

      if (users.some(u => u.email === email)) {
        res.writeHead(409);
        return res.end(JSON.stringify({ message: "Email exists" }));
      }

      users.push({ id: Date.now(),id, name, age, email });
      fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

      res.writeHead(201);
      res.end(JSON.stringify({ message: "User added" }));
    });
    return;
  }

  //  UPDATE USER
  if (req.method === "PATCH" && parts[0] === "user" && parts[1]) {
    let body = "";
    const id = Number(parts[1]);

    req.on("data", c => body += c);
    req.on("end", () => {
      const data = JSON.parse(body);
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
      const user = users.find(u => u.id === id);

      if (!user) {
        res.writeHead(404);
        return res.end(JSON.stringify({ message: "User not found" }));
      }

      Object.assign(user, data);
      fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

      res.writeHead(200);
      res.end(JSON.stringify({ message: "User updated" }));
    });
    return;
  }

  //  DELETE USER
  if (req.method === "DELETE" && parts[0] === "user" && parts[1]) {
    const id = Number(parts[1]);
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
      res.writeHead(404);
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    users.splice(index, 1);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    res.writeHead(200);
    return res.end(JSON.stringify({ message: "User deleted" }));
  }

  res.writeHead(404);
  res.end(JSON.stringify({ message: "Route not found" }));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
