import { db, ref, get, push } from "./firebase.js";

const codigoInput = document.getElementById("codigo");
const localInput = document.getElementById("local");
const fornecedorInput = document.getElementById("fornecedor");
const btnRegistrar = document.getElementById("btnRegistrarEntrada");
const msg = document.getElementById("msg");

btnRegistrar.addEventListener("click", async () => {
  const codigo = codigoInput.value.trim();
  const local = localInput.value.trim();
  const fornecedor = fornecedorInput.value.trim();

  if (!codigo || !local || !fornecedor) {
    mostrarMensagem("⚠️ Preencha todos os campos obrigatórios.", "error");
    return;
  }

  try {
    // Busca todos os embalagens existentes
    const embalagensRef = ref(db, "embalagens");
    const snapshot = await get(embalagensRef);
    const embalagens = snapshot.val() || {};

    // Verifica se já existe um código igual
    const existente = Object.values(embalagens).find(e => e.codigo === codigo);

    if (existente) {
      mostrarMensagem("⚠️ Já existe uma embalagem com este código!", "error");
      return;
    }

    // Cria o novo registro
    await push(embalagensRef, {
      codigo,
      local,
      fornecedor,
      tipo: "entrada",
      status: "ativo",
      dataEntrada: new Date().toISOString(),
      imagem: "./assets/embalagen.png"
    });

    mostrarMensagem("✅ Embalagem registrada com sucesso!", "success");

    codigoInput.value = "";
    localInput.value = "";
    fornecedorInput.value = "";
  } catch (err) {
    console.error("Erro ao registrar entrada:", err);
    mostrarMensagem("❌ Erro ao registrar entrada. Verifique o console.", "error");
  }
});

function mostrarMensagem(texto, tipo) {
  msg.textContent = texto;
  msg.style.color = tipo === "success" ? "green" : "red";
  setTimeout(() => (msg.textContent = ""), 4000);
}

// 🔹 Clique no logo volta ao index
document.getElementById("logoEntrada").addEventListener("click", () => {
  window.location = "index.html";
});