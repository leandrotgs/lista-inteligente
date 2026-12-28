// ==========================================
// 1. REFERÊNCIAS AOS ELEMENTOS DO HTML
// ==========================================
const formItem = document.getElementById("formItem");
const nomeItem = document.getElementById("nomeItem");
const qtdItem = document.getElementById("qtdItem");
const precoItem = document.getElementById("precoItem");
const listaItens = document.getElementById("listaItens");
const totalCarrinho = document.getElementById("totalCarrinho");
const totalGeral = document.getElementById("totalGeral");

// ==========================================
// 2. ARMAZENAMENTO OFFLINE (LOCALSTORAGE)
// ==========================================
const CHAVE_STORAGE = "lista_inteligente_itens";
const CHAVE_PRECOS = "lista_inteligente_precos";

// Carrega os itens salvos ou inicia com lista vazia
let itens = JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || [];

// Carrega o mapa de preços (ex.: { "arroz 5kg": 24.9 }) ou inicia vazio
let historicoPrecos = JSON.parse(localStorage.getItem(CHAVE_PRECOS)) || {};

// Salva a lista atual no aparelho
function salvarDados() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
}

// Padroniza o nome para evitar duplicar "Arroz 5kg" e "arroz 5kg"
function normalizarNome(nome) {
  return nome.trim().toLowerCase();
}

// Registra o último preço válido pago para um produto
function registrarPreco(nome, preco) {
  if (!nome || preco <= 0) return;
  historicoPrecos[normalizarNome(nome)] = preco;
  localStorage.setItem(CHAVE_PRECOS, JSON.stringify(historicoPrecos));
}

// Formata números para Real brasileiro (R$ 0,00)
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ==========================================
// 3. RENDERIZAÇÃO DA LISTA E CÁLCULO DE TOTAIS
// ==========================================
function renderizar() {
  listaItens.innerHTML = "";

  let somaGeral = 0;
  let somaCarrinho = 0;

  itens.forEach((item) => {
    const subtotal = item.qtd * item.preco;
    somaGeral += subtotal;

    if (item.noCarrinho) {
      somaCarrinho += subtotal;
    }

    // Cartão principal do item
    const li = document.createElement("li");
    li.className = item.noCarrinho ? "item no-carrinho" : "item";

    // Checkbox: marca/desmarca se o item já foi colocado no carrinho
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = item.noCarrinho;
    check.addEventListener("change", () => {
      item.noCarrinho = check.checked;

      // Se marcou no carrinho com preço preenchido, atualiza o histórico
      if (item.noCarrinho && item.preco > 0) {
        registrarPreco(item.nome, item.preco);
      }

      salvarDados();
      renderizar();
    });

    // Informações centrais: nome, quantidade e último preço conhecido
    const info = document.createElement("div");
    info.className = "item-info";

    const ultimoPreco = historicoPrecos[normalizarNome(item.nome)];
    const tagUltimo =
      typeof ultimoPreco === "number"
        ? `<br><small>Último: ${formatarMoeda(ultimoPreco)}</small>`
        : "";

    info.innerHTML = `<strong>${item.nome}</strong> <small>(x${item.qtd})</small>${tagUltimo}`;

    // Campo editável de preço direto na prateleira
    const inputPreco = document.createElement("input");
    inputPreco.type = "number";
    inputPreco.step = "0.01";
    inputPreco.min = "0";
    inputPreco.className = "item-preco";
    inputPreco.value = item.preco || "";
    inputPreco.placeholder = "0,00";
    inputPreco.addEventListener("change", () => {
      item.preco = parseFloat(inputPreco.value) || 0;

      if (item.preco > 0) {
        registrarPreco(item.nome, item.preco);
      }

      salvarDados();
      renderizar();
    });

    // Botão para remover o item da lista
    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.className = "btn-remover";
    btnRemover.textContent = "×";
    btnRemover.addEventListener("click", () => {
      itens = itens.filter((atual) => atual.id !== item.id);
      salvarDados();
      renderizar();
    });

    li.append(check, info, inputPreco, btnRemover);
    listaItens.appendChild(li);
  });

  // Atualiza os totais no cabeçalho fixo
  totalCarrinho.textContent = formatarMoeda(somaCarrinho);
  totalGeral.textContent = formatarMoeda(somaGeral);
}

// ==========================================
// 4. SUGESTÃO AUTOMÁTICA E CADASTRO DE ITEM
// ==========================================

// Ao digitar um nome já conhecido, preenche o preço se o campo estiver vazio
nomeItem.addEventListener("input", () => {
  const chave = normalizarNome(nomeItem.value);
  if (historicoPrecos[chave] && !precoItem.value) {
    precoItem.value = historicoPrecos[chave].toFixed(2);
  }
});

// Adiciona um novo item ao enviar o formulário
formItem.addEventListener("submit", (event) => {
  event.preventDefault();

  const nome = nomeItem.value.trim();
  const qtd = parseInt(qtdItem.value, 10) || 1;
  const preco = parseFloat(precoItem.value) || 0;

  if (!nome) return;

  const novoItem = {
    id: Date.now(),
    nome,
    qtd,
    preco,
    noCarrinho: false,
  };

  itens.unshift(novoItem);

  if (preco > 0) {
    registrarPreco(nome, preco);
  }

  salvarDados();
  renderizar();

  formItem.reset();
  qtdItem.value = 1;
  nomeItem.focus();
});

// Renderização inicial ao abrir o app
renderizar();

