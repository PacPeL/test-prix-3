import { db, ref, get, update, push } from "./firebase.js";

const codigoInput = document.getElementById("codigo");
const localInput = document.getElementById("local");
const btnRegistrar = document.getElementById("btnRegistrarManutencao");
const msg = document.getElementById("msg");

btnRegistrar.addEventListener("click", async () => {
  const codigo = codigoInput.value.trim();
  const local = localInput.value.trim();

  if (!codigo || !local) {
    mostrarMensagem("⚠️ Preencha todos os campos obrigatórios.", "error");
    return;
  }

  try {
    const embalagensRef = ref(db, "embalagens");
    const snapshot = await get(embalagensRef);
    const embalagens = snapshot.val() || {};

    const registro = Object.entries(embalagens).find(([id, e]) => e.codigo === codigo);

    if (!registro) {
      mostrarMensagem("❌ Código não encontrado no sistema!", "error");
      return;
    }

    const [id, embalagem] = registro;

    // Se já saiu, não pode ir para manutenção
    if (embalagem.tipo === "saida" || embalagem.status === "inativo") {
      mostrarMensagem("⚠️ Esta embalagem já saiu e não pode ir para manutenção.", "error");
      return;
    }

    // Alternar estado manutenção <-> ativo
    let novoStatus = embalagem.status === "manutencao" ? "ativo" : "manutencao";
    let acao = novoStatus === "manutencao" ? "enviada para manutenção" : "retornada e reativada";

    await update(ref(db, "embalagens/" + id), {
      status: novoStatus,
      local,
      dataManutencao: new Date().toISOString()
    });

    // Log de manutenção
    const manutencaoRef = ref(db, "manutencao");
    await push(manutencaoRef, {
      codigo,
      local,
      status: novoStatus,
      data: new Date().toISOString()
    });

    mostrarMensagem(`✅ Embalagem ${acao} com sucesso!`, "success");

    codigoInput.value = "";
    localInput.value = "";
  } catch (err) {
    console.error("Erro ao registrar manutenção:", err);
    mostrarMensagem("❌ Erro ao registrar manutenção. Verifique o console.", "error");
  }
});

function mostrarMensagem(texto, tipo) {
  msg.textContent = texto;
  msg.style.color = tipo === "success" ? "green" : "red";
  setTimeout(() => (msg.textContent = ""), 4000);
}

// 🔹 Clique no logo volta ao index
document.getElementById("logoManutencao").addEventListener("click", () => {
  window.location = "index.html";
});