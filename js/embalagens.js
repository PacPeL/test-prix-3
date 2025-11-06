import { db, ref, onValue } from "./firebase.js";

const embalagensList = document.getElementById("embalagensList");
const searchInput = document.getElementById("searchInput");
const filterTipo = document.getElementById("filterTipo");
const filterEquipe = document.getElementById("filterEquipe");
const filterStart = document.getElementById("filterStart");
const filterEnd = document.getElementById("filterEnd");
const btnLimparFiltros = document.getElementById("btnLimparFiltros");

let embalagens = {};

// 🔹 Cargar embalagens en tiempo real
onValue(ref(db, "embalagens"), snapshot => {
  embalagens = snapshot.val() || {};
  renderEmbalagens();
});

// 🔹 Formatear fechas ISO
function formatarData(emb) {
  const dataIso = emb.dataEntrada || emb.dataSaida || emb.dataManutencao;
  if (!dataIso) return "—";

  const data = new Date(dataIso);
  if (isNaN(data)) return "Data inválida";

  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// 🔹 Normaliza start/end para incluir todo el día
function parseDateInputAsRange(dateValue, isEnd = false) {
  if (!dateValue) return null;
  const parts = dateValue.split("-");
  if (parts.length !== 3) return null;
  const [y, m, d] = parts.map(Number);
  if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
  return isEnd
    ? new Date(y, m - 1, d, 23, 59, 59, 999)
    : new Date(y, m - 1, d, 0, 0, 0, 0);
}

// 🔹 Renderizar embalagens con nuevo filtro de manutenção
function renderEmbalagens() {
  embalagensList.innerHTML = "";

  const query = (searchInput.value || "").toLowerCase();
  const tipoFiltro = (filterTipo.value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const equipe = (filterEquipe.value || "").toLowerCase();
  const start = parseDateInputAsRange(filterStart.value, false);
  const end = parseDateInputAsRange(filterEnd.value, true);

  const list = Object.entries(embalagens).filter(([id, e]) => {
    // Normaliza tipo y status del registro
    const tipoRegistro = (e.tipo || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const statusRegistro = (e.status || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // 🔸 Lógica de filtro de tipo/status
    let matchesTipo = true;
    if (tipoFiltro === "entrada" || tipoFiltro === "saida") {
      matchesTipo = tipoRegistro === tipoFiltro;
    } else if (tipoFiltro === "manutencao") {
      // Filtra por status “em manutencao” o “em manutenção”
      matchesTipo = statusRegistro.includes("manutencao");
    }

    const matchesEquipe = !equipe || (e.local && e.local.toLowerCase().includes(equipe));
    const matchesSearch =
      (e.codigo && e.codigo.toLowerCase().includes(query)) ||
      (e.local && e.local.toLowerCase().includes(query)) ||
      (e.fornecedor && e.fornecedor.toLowerCase().includes(query));

    // 🔸 Fecha relevante
    const dataIso = e.dataEntrada || e.dataSaida || e.dataManutencao;
    if ((start || end) && !dataIso) return false;

    const dataRef = dataIso ? new Date(dataIso) : null;
    if (dataRef && isNaN(dataRef)) if (start || end) return false;

    const matchesDate =
      (!start || !dataRef || dataRef >= start) &&
      (!end || !dataRef || dataRef <= end);

    return matchesTipo && matchesEquipe && matchesSearch && matchesDate;
  });

  if (!list.length) {
    embalagensList.innerHTML = "<p>Nenhum embalagen encontrado.</p>";
    return;
  }

  list.forEach(([id, e]) => {
    embalagensList.innerHTML += `
      <div class="embalagens-item">
        <img src="${e.imagem || './assets/embalagen.png'}" alt="embalagem">
        <div class="embalagens-info">
          <strong>Código:</strong> ${e.codigo}<br>
          <small><b>Local:</b> ${e.local || '-'} | <b>Tipo:</b> ${e.tipo}</small><br>
          <small><b>Status:</b> ${e.status || 'ativo'} | <b>Fornecedor:</b> ${e.fornecedor || '-'}</small><br>
          <small><b>Data:</b> ${formatarData(e)}</small>
        </div>
      </div>
    `;
  });
}

// 🔹 Eventos
[searchInput, filterTipo, filterEquipe, filterStart, filterEnd].forEach(el => {
  el.addEventListener("input", renderEmbalagens);
});

btnLimparFiltros.addEventListener("click", () => {
  searchInput.value = "";
  filterTipo.value = "todos";
  filterEquipe.value = "";
  filterStart.value = "";
  filterEnd.value = "";
  renderEmbalagens();
});

// 🔹 Logo recarga
document.getElementById("logoHome").addEventListener("click", () => {
  window.location.reload();
});