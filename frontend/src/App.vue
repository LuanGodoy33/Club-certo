<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-8"
    style="background: linear-gradient(20deg, #6a11cb, #8a2be2, #2575fc);">
    <p v-if="responseMessage" class="mb-4 text-white bg-black bg-opacity-40 rounded px-4 py-2">
      {{ responseMessage }}
    </p>

    <h1 class="text-3xl font-bold mb-6 text-white">Gerenciador de Usuários 👥</h1>

    <div class="flex gap-2 mb-6">
      <input v-model="searchName" type="text" placeholder="Digite um nome..."
        class="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring" @keyup.enter="createUser" />
      <button @click="createUser" class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
        🔍 Buscar / Criar
      </button>
    </div>

    <ul v-if="users.length" class="w-full max-w-md bg-white shadow-lg rounded-lg p-4">
      <li v-for="user in users" :key="user.id" class="flex items-center border-b last:border-none py-2">
        <div class="flex-1 mr-4">
          <span v-if="!(editing && editingUserId === user.id)" class="block text-gray-800 truncate">
            {{ user.name }}
          </span>
          <input v-else v-model="newName"
            class="w-full border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
            placeholder="Novo nome" />
        </div>

        <div class="flex gap-2 items-center">
          <button v-if="!(editing && editingUserId === user.id)" @click="startEditing(user)"
            class="bg-yellow-500 text-white px-4 py-1 rounded hover:bg-yellow-600 w-24 text-center">
            ✏️ Editar
          </button>

          <button v-else @click="saveEdit"
            class="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600 w-24 text-center">
            ✅ Salvar
          </button>

          <button @click="deleteUser(user.id)"
            class="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600 w-24 text-center">
            ❌ Excluir
          </button>
        </div>
      </li>
    </ul>

    <p v-else class="text-white">Nenhum usuário cadastrado ainda.</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "./services/api";

const users = ref([]);
const selectedUser = ref(null);
const searchName = ref("");
const editing = ref(false);
const editingUserId = ref(null);
const newName = ref("");
const responseMessage = ref("");

const showMessage = (msg) => {
  responseMessage.value = msg;
  setTimeout(() => (responseMessage.value = ""), 3000);
};
const getUsers = async () => {
  try {
    const res = await api.get("/users");
    users.value = res.data;
  } catch (err) {
    showMessage(err.response?.data?.error || `Erro ao buscar usuários: ${err.message}`);
  }
};

const createUser = async () => {
  const name = searchName.value.trim();
  if (!/^[A-Za-zÀ-ÿ\s]{3,}$/.test(name)) {
    showMessage("Por favor, digite um nome válido (mínimo 3 letras e sem números).");
    return;
  }
  try {
    const response = await api.post("/users", { name });
    selectedUser.value = response.data.user;
    if (response.data.message) {
      showMessage(response.data.message);
    }
    await getUsers();
  } catch (err) {
    showMessage(err.response?.data?.error || `Erro: ${err.message}`);
  }
};

const startEditing = (user) => {
  editing.value = true;
  editingUserId.value = user.id;
  newName.value = user.name;
};

const saveEdit = async () => {
  const name = newName.value.trim();
  if (!/^[A-Za-zÀ-ÿ\s]{3,}$/.test(name)) {
    showMessage("Digite um nome válido (mínimo 3 letras, sem números).");
    return;
  }

  try {
    const res = await api.put(`/users/${editingUserId.value}`, { newName: name });
    const data = res.data;
    showMessage(data.message);
    const userIndex = users.value.findIndex(u => u.id === editingUserId.value);

    if (userIndex !== -1) {
      users.value[userIndex].name = data.user.name;
    }

    editing.value = false;
    editingUserId.value = null;
    newName.value = "";
    await getUsers();

  } catch (err) {
    if (err.response?.status === 409) {
      showMessage(err.response.data.message || "Já existe um usuário com esse nome");
    } else {
      showMessage("Erro ao atualizar usuário");
      console.error(err);
    }
  }
};

const deleteUser = async (id) => {
  try {
    const res = await api.delete(`/users/${id}`);
    if (selectedUser.value && selectedUser.value.id === id) {
      selectedUser.value = null;
    }
    showMessage(res.data.message);
    await getUsers();
  } catch (err) {
    showMessage(err.response?.data?.error || err.message);
  }
};

onMounted(getUsers);
</script>
<style>
body {
  font-family: system-ui, sans-serif;
}
</style>
