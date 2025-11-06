import { db, ref, get, update, push } from "./firebase.js";

const codigoInput = document.getElementById("codigo");
const localInput = document.getElementById("local");
const fornecedorInput = document.getElementById("fornecedor");
const btnRegistrar = document.getElementById("btnRegistrarSaida");
const msg = document.getElementById("msg");

// 🔹 Registrar nova saída
btnRegistrar.addEventListener("click", async () => {
  const codigo = codigoInput.value.trim();
  const local = localInput.value.trim();
  const fornecedor = fornecedorInput.value.trim();

  if (!codigo || !local || !fornecedor) {
    mostrarMensagem("⚠️ Preencha todos os campos obrigatórios.", "error");
    return;
  }

  try {
    const embalagensRef = ref(db, "embalagens");
    const snapshot = await get(embalagensRef);
    const embalagens = snapshot.val() || {};

    // Verifica se o código existe
    const registro = Object.entries(embalagens).find(([id, e]) => e.codigo === codigo);

    if (!registro) {
      mostrarMensagem("❌ Código não encontrado no sistema!", "error");
      return;
    }

    const [id, embalagem] = registro;

    // Verifica se está em manutenção
    if (embalagem.status === "manutencao") {
      mostrarMensagem("⚠️ Esta embalagem está em manutenção e não pode sair!", "error");
      return;
    }

    // Verifica se já saiu
    if (embalagem.tipo === "saida" || embalagem.status === "inativo") {
      mostrarMensagem("⚠️ Esta embalagem já foi marcada como saída!", "error");
      return;
    }

    // Atualiza o registro original
    await update(ref(db, "embalagens/" + id), {
      tipo: "saida",
      local,
      fornecedor,
      status: "inativo",
      dataSaida: new Date().toISOString()
    });

    // Salva log de saídas
    const saidasRef = ref(db, "saidas");
    await push(saidasRef, {
      codigo,
      local,
      fornecedor,
      data: new Date().toISOString()
    });

    mostrarMensagem("✅ Saída registrada com sucesso!", "success");

    codigoInput.value = "";
    localInput.value = "";
    fornecedorInput.value = "";
  } catch (err) {
    console.error("Erro ao registrar saída:", err);
    mostrarMensagem("❌ Erro ao registrar saída. Verifique o console.", "error");
  }
});

// 🔹 Exibir mensagens visuais
function mostrarMensagem(texto, tipo) {
  msg.textContent = texto;
  msg.style.color = tipo === "success" ? "green" : "red";
  setTimeout(() => (msg.textContent = ""), 4000);
}

// 🔹 Logo volta ao index
document.getElementById("logoSaida").addEventListener("click", () => {
  window.location = "index.html";
});