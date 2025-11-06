import * as User from "../models/userModel.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name } = req.body;
    const existingUser = await User.findUserByName(name);

    if (existingUser) {
      return res.status(200).json({ message: "Usuário já existente", user: existingUser });
    }

    const newUser = await User.createUser(name);
    res.status(201).json({ message: "Usuário criado com sucesso", user: newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { newName } = req.body; 
    const updatedUser = await User.updateUserName(id, newName);

    res.status(200).json({
        success: true,
        message: "Nome atualizado com sucesso",
        user: updatedUser
    });
    
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({success: false,message: "Já existe um usuário com esse nome",});
    }

    res.status(500).json({error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.deleteUser(id);
    res.json({ message: "Usuário excluído com sucesso" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
