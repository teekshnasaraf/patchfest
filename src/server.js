import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const dataFilePath = path.resolve("data.json");

function readData() {
  if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(dataFilePath, JSON.stringify({ users: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(dataFilePath, "utf-8"));
}

function writeData(data) {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
}

function createUser(name, email) {
  if (!name || !email) {
    return null;
  }

  const data = readData();

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
  };

  data.users.push(newUser);
  writeData(data);

  return newUser;
}

function getUserById(id) {
  const data = readData();
  return data.users.find((user) => user.id === id);
}

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

app.post("/users", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      error: "Missing required fields: name and email",
    });
  }

  const user = createUser(name, email);
  res.status(201).json(user);
});

app.get("/users/:id", (req, res) => {
  const { id } = req.params;

  const user = getUserById(id);

  if (!user) {
    return res.status(404).json({
      error: "User not found",
    });
  }

  res.json(user);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
