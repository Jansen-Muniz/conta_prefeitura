const btnGenerate = document.querySelector("#generate-pdf");
const infosTabela = document.getElementById("infos-tabela");
const btnLimpar = document.querySelector("#btnLimpar");

let linhaDuplicar = null;
let linhaEdicao = null;

btnGenerate.addEventListener("click", async () => {
  const { jsPDF } = window.jspdf;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const content = document.querySelector("#content");
  const logo = content.querySelector(".logo");
  const titulo = content.querySelector("h1");

  const linhas = Array.from(document.querySelectorAll("#corpoTabela tr"));

  const margem = 10;
  const larguraPagina = 210;
  const centro = larguraPagina / 2;

  // Logo
  if (logo && logo.complete && logo.naturalWidth > 0) {
    const canvas = document.createElement("canvas");
    canvas.width = logo.naturalWidth;
    canvas.height = logo.naturalHeight;

    const ctx = canvas.getContext("2d");

    const raio = 12;

    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, raio);
    ctx.clip();

    ctx.drawImage(logo, 0, 0);

    ctx.drawImage(logo, 0, 0);

    const imagem = canvas.toDataURL("image/png");

    const larguraLogo = 48;
    const alturaLogo = (logo.naturalHeight / logo.naturalWidth) * larguraLogo;

    doc.addImage(
      imagem,
      "PNG",
      centro - larguraLogo / 2,
      10,
      larguraLogo,
      alturaLogo,
    );
  }

  // Título
  const alturaLogo = 38;
  const tituloY = 10 + alturaLogo + 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(22, 54, 92);

  doc.text(titulo.textContent.trim(), centro, tituloY, { align: "center" });

  // Dados da tabela
  const dados = linhas.map((linha) =>
    Array.from(linha.querySelectorAll("td")).map((celula) => {
      const valor = celula.querySelector(".valor");
      return valor ? valor.textContent.trim() : celula.textContent.trim();
    }),
  );

  // Total
  const total = document.querySelector("#total").textContent.trim();

  doc.autoTable({
    startY: tituloY + 12,
    margin: { left: margem, right: margem, top: 12, bottom: 8 },
    head: [
      [
        "QUANTIDADE",
        "DESCRIÇÃO DO PRODUTO",
        "EVENTO/LOCAL",
        "DATA",
        "VALOR R$",
      ],
    ],
    body: dados,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3,
      halign: "center",
      valign: "middle",
      textColor: [31, 41, 55],
      lineColor: [213, 219, 227],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 58, 95],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 47 },
      2: { cellWidth: 44 },
      3: { cellWidth: 31 },
      4: { cellWidth: 40 },
    },
    rowPageBreak: "avoid",
    showHead: "everyPage",
  });

  // Total somente após a última linha
  const finalY = doc.lastAutoTable.finalY + 4;

  if (finalY > 275) {
    doc.addPage();
  }

  const yTotal = finalY > 275 ? 20 : finalY;

  doc.setFillColor(226, 234, 244);
  doc.setDrawColor(184, 201, 220);
  doc.rect(margem, yTotal - 6, 190, 12, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(22, 54, 92);

  doc.text("TOTAL", 15, yTotal + 1);
  doc.text(`R$ ${total}`, 195, yTotal + 1, { align: "right" });

  doc.save("conta_prefeitura.pdf");
});

const add = (qtdParam, descParam, eventoParam, dataParam, valorParam) => {
  /* =========================
     PEGAR VALORES
  ========================= */

  let quantidade = qtdParam ?? document.getElementById("quantidade").value;
  let descricao = descParam ?? document.getElementById("descricao").value;
  let evento = eventoParam ?? document.getElementById("evento-local").value;
  let data = dataParam ?? document.getElementById("data").value;
  let valor = valorParam ?? document.getElementById("valor").value;

  if (!quantidade || !descricao || !valor) return;

  /* =========================
     FORMATAR DATA
  ========================= */

  if (data.includes("-")) {
    let [ano, mes, dia] = data.split("-");
    data = `${dia}/${mes}/${ano}`;
  }

  /* =========================
     FORMATAR VALOR
  ========================= */

  let numero = parseFloat(valor.replace(/\./g, "").replace(",", ".")) || 0;

  let valorFormatado = numero.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  /* =========================
     CRIAR ELEMENTOS
  ========================= */

  const tabela = document.getElementById("corpoTabela");

  const linha = document.createElement("tr");

  const colQtd = document.createElement("td");
  const colDesc = document.createElement("td");
  const colEvento = document.createElement("td");
  const colData = document.createElement("td");
  const colValor = document.createElement("td");

  colValor.classList.add("col-valor");

  colQtd.textContent = quantidade;
  colDesc.textContent = descricao;
  colEvento.textContent = evento;
  colData.textContent = data;

  /* =========================
     VALOR + BOTÕES (WRAPPER)
  ========================= */

  const wrapper = document.createElement("div");
  wrapper.classList.add("valor-wrapper");

  const spanValor = document.createElement("span");
  spanValor.classList.add("valor");
  spanValor.textContent = valorFormatado;

  /* ===== BOTÃO EDITAR ===== */

  const btnEditar = document.createElement("button");
  btnEditar.innerHTML = '<i class="fa-solid fa-pen"></i>';
  btnEditar.classList.add("btn", "btn-editar", "no-print");
  btnEditar.title = "Editar";

  btnEditar.addEventListener("click", () => {
    document.getElementById("quantidade").value = colQtd.textContent;
    document.getElementById("descricao").value = colDesc.textContent;
    document.getElementById("evento-local").value = colEvento.textContent;

    let [dia, mes, ano] = colData.textContent.split("/");
    document.getElementById("data").value = `${ano}-${mes}-${dia}`;

    document.getElementById("valor").value = spanValor.textContent
      .replace(/\./g, "")
      .replace(",", ".");

    linhaEdicao = linha.nextElementSibling;

    linha.remove();
    atualizarTotal();
    salvarLocalStorage();
  });

  /* ===== BOTÃO DUPLICAR ===== */

  const btnDuplicar = document.createElement("button");
  btnDuplicar.innerHTML = '<i class="fa-solid fa-copy"></i>';
  btnDuplicar.classList.add("btn", "btn-duplicar", "no-print");
  btnDuplicar.title = "Duplicar";

  btnDuplicar.addEventListener("click", () => {
    linhaDuplicar = linha;

    add(
      colQtd.textContent,
      colDesc.textContent,
      colEvento.textContent,
      colData.textContent,
      spanValor.textContent,
    );
  });

  /* ===== BOTÃO EXCLUIR ===== */

  const btnExcluir = document.createElement("button");
  btnExcluir.innerHTML = '<i class="fa-solid fa-trash"></i>';
  btnExcluir.classList.add("btn", "btn-excluir", "no-print");
  btnExcluir.title = "Excluir";

  btnExcluir.addEventListener("click", () => {
    linha.remove();
    atualizarTotal();
    salvarLocalStorage();
  });

  /* ===== MONTAR ===== */

  wrapper.appendChild(spanValor);
  wrapper.appendChild(btnDuplicar);
  wrapper.appendChild(btnEditar);
  wrapper.appendChild(btnExcluir);

  colValor.appendChild(wrapper);

  linha.append(colQtd, colDesc, colEvento, colData, colValor);

  if (linhaEdicao) {
    tabela.insertBefore(linha, linhaEdicao);
    linhaEdicao = null;
  } else if (linhaDuplicar) {
    linhaDuplicar.insertAdjacentElement("afterend", linha);
    linhaDuplicar = null;
  } else {
    tabela.appendChild(linha);
  }

  /* =========================
     FINALIZAÇÃO
  ========================= */

  document.querySelector("form").reset();

  atualizarTotal();
  salvarLocalStorage();
};

const atualizarTotal = () => {
  let soma = 0;

  document.querySelectorAll("#corpoTabela tr").forEach((linha) => {
    let valorTexto = linha.children[4].textContent;

    let numero = valorTexto
      .replace(/\./g, "") // remove milhares
      .replace(",", "."); // vírgula → ponto

    soma += parseFloat(numero) || 0;
  });

  document.getElementById("total").textContent = soma.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const limparTudo = () => {
  localStorage.removeItem("tabelaDados");
  document.getElementById("corpoTabela").innerHTML = "";
  atualizarTotal();
};

const modal = document.getElementById("modalConfirm");
const btnCancelar = document.getElementById("btnCancelar");
const btnConfirmar = document.getElementById("btnConfirmar");
const btnPopupLimpar = document.getElementById("btnLimpar"); // botão da tela

btnPopupLimpar.addEventListener("click", () => {
  modal.classList.remove("hidden");
});

btnCancelar.addEventListener("click", () => {
  modal.classList.add("hidden");
});

btnConfirmar.addEventListener("click", () => {
  limparTudo();
  modal.classList.add("hidden");
});

const salvarLocalStorage = () => {
  const dados = [];

  document.querySelectorAll("#corpoTabela tr").forEach((tr) => {
    dados.push({
      qtd: tr.children[0].textContent,
      desc: tr.children[1].textContent,
      evento: tr.children[2].textContent,
      data: tr.children[3].textContent,
      valor: tr.querySelector(".valor").textContent,
    });
  });

  localStorage.setItem("tabelaDados", JSON.stringify(dados));
};

const carregarLocalStorage = () => {
  const dados = JSON.parse(localStorage.getItem("tabelaDados")) || [];

  dados.forEach((item) => {
    add(item.qtd, item.desc, item.evento, item.data, item.valor);
  });
};

/* =========================
   MÁSCARA MOEDA (FINAL)
========================= */

const inputValor = document.getElementById("valor");

const formatarMoeda = (valor) => {
  let numeros = valor.replace(/\D/g, "");
  let numero = parseInt(numeros || 0) / 100;

  return numero.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// valor inicial
inputValor.value = formatarMoeda("0");

// enquanto digita
inputValor.addEventListener("input", (e) => {
  e.target.value = formatarMoeda(e.target.value);
});

// quando o form resetar
infosTabela.addEventListener("reset", () => {
  setTimeout(() => {
    inputValor.value = formatarMoeda("0");
  });
});

const atualizarCorValor = () => {
  if (inputValor.value === "0,00") {
    inputValor.classList.add("vazio");
  } else {
    inputValor.classList.remove("vazio");
  }
};

atualizarCorValor();

inputValor.addEventListener("input", atualizarCorValor);
infosTabela.addEventListener("reset", () => setTimeout(atualizarCorValor));

window.addEventListener("DOMContentLoaded", carregarLocalStorage);

btnLimpar.addEventListener("click", limparTudo);

infosTabela.addEventListener("submit", (event) => {
  event.preventDefault();
  add();
  document.getElementById("quantidade").focus();
});
