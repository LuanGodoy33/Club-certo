import db from "../config/db.js";

export const getAllUsers = async () => {
  const [rows] = await db.query("SELECT * FROM users");
  return rows;
};

export const findUserByName = async (name) => {
  const [rows] = await db.query("SELECT * FROM users WHERE name = ?", [name]);
  return rows[0];
};

export const createUser = async (name) => {
  const [result] = await db.query("INSERT INTO users (name) VALUES (?)", [name]);
  return { id: result.insertId, name, active: true };
};

export const updateUserName = async (id, newName) => {
  const [result] = await db.query("UPDATE users SET name = ? WHERE id = ?", [newName, id]);
  if (result.affectedRows === 0) return null;
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0];
};

export const deleteUser = async (id) => {
  await db.query("DELETE FROM users WHERE id = ?", [id]);
};