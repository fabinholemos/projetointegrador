function moeda(valor) {
  return valor.toLocaleString("pt-BR", {style: "currency", currency: "BRL"});
}

function validar(texto, tipo) {
  const entrada = texto.trim().replace(",", ".");
  const numero = Number(entrada);
  if (tipo === "inteiro") {
    if (!/^\d+$/.test(entrada) || numero < 1 || numero > 1000000)
      throw Error("Informe um número inteiro de 1 a 1.000.000.");
  } else if (tipo === "taxa" || tipo === "desconto") {
    if (!/^\d+([.]\d+)?$/.test(entrada) || !Number.isFinite(numero))
      throw Error("Informe um percentual válido, sem o sinal de %.");
    if (tipo === "desconto" && numero > 100) throw Error("O desconto máximo é 100%.");
  } else {
    if (!/^\d+([.]\d{1,2})?$/.test(entrada) || numero > 1e12)
      throw Error("Informe um valor de 0 a 1 trilhão, como 1200,50.");
    if (tipo === "positivo" && numero === 0) throw Error("O valor deve ser maior que zero.");
  }
  return numero;
}

function precoFinal(preco, desconto) {
  const centavos = Math.round(preco * 100);
  return (centavos - Math.round(centavos * desconto / 100)) / 100;
}

function dividir(total, quantidade) {
  return total / quantidade;
}

// Distribui os centavos restantes para evitar diferenças na soma.
function detalharDivisao(total, quantidade) {
  const centavos = Math.round(total * 100);
  const resto = centavos % quantidade;
  const base = Math.floor(dividir(centavos, quantidade));
  if (resto === 0) return moeda(base / 100);
  return resto + " × " + moeda((base + 1) / 100) + " e " +
    (quantidade - resto) + " × " + moeda(base / 100);
}

function simular(inicial, aporte, taxa, meses) {
  let saldo = inicial;
  for (let mes = 1; mes <= meses; mes++) {
    saldo += saldo * taxa / 100;
    saldo += aporte;
    if (!Number.isFinite(saldo)) throw Error("Reduza o prazo ou a taxa.");
  }
  const investido = inicial + aporte * meses;
  return {saldo, investido, rendimento: saldo - investido};
}

function resultadoDesconto(preco, desconto) {
  const final = precoFinal(preco, desconto);
  return "Preço original: " + moeda(preco) + "\nDesconto: " + desconto + "%" +
    "\nEconomia: " + moeda(preco - final) + "\nPreço final: " + moeda(final);
}

function resultadoParcelas(total, parcelas) {
  return "Total: " + moeda(total) + "\nParcelas (" + parcelas + "): " +
    detalharDivisao(total, parcelas);
}

function resultadoInvestimento(inicial, aporte, taxa, meses) {
  const resultado = simular(inicial, aporte, taxa, meses);
  return "Total investido: " + moeda(resultado.investido) +
    "\nRendimento: " + moeda(resultado.rendimento) + "\nSaldo final: " + moeda(resultado.saldo);
}

function pedir(campo, tipo) {
  while (true) {
    const texto = prompt(campo);
    if (texto === null) throw Error("Operação cancelada.");
    try {
      return validar(texto, tipo);
    } catch (erro) {
      alert(erro.message);
    }
  }
}

function executar(opcao) {
  try {
    switch (opcao) {
      case 1:
        alert(resultadoDesconto(pedir("Preço original", "positivo"), pedir("Desconto (%)", "desconto")));
        break;
      case 2:
        alert(resultadoParcelas(pedir("Total da compra", "positivo"), pedir("Parcelas", "inteiro")));
        break;
      case 3:
        alert(resultadoInvestimento(pedir("Valor inicial"), pedir("Aporte mensal"),
          pedir("Rendimento mensal (%)", "taxa"), pedir("Meses", "inteiro")));
        break;
      case 4:
        despesas();
        break;
    }
  } catch (erro) {
    alert(erro.message);
  }
}

function somar(lista) {
  let total = 0;
  for (const despesa of lista) total += Math.round(despesa.valor * 100);
  return total / 100;
}

function resumo(lista, pessoas) {
  const total = somar(lista);
  return "Total: " + moeda(total) + "\nPessoas: " + pessoas +
    "\nPor pessoa: " + detalharDivisao(total, pessoas);
}

function despesas() {
  const lista = [];
  do {
    const descricao = prompt("Descrição da despesa");
    if (descricao === null) return;
    if (!descricao.trim()) {
      alert("Preencha a descrição.");
      continue;
    }
    const valor = pedir("Valor da despesa", "positivo");
    lista.push({descricao: descricao.trim(), valor});
    if (!confirm("Adicionar outra despesa?")) break;
  } while (true);
  const pessoas = pedir("Quantas pessoas?", "inteiro");
  let itens = "";
  for (const item of lista) itens += item.descricao + ": " + moeda(item.valor) + "\n";
  alert(itens + "\n" + resumo(lista, pessoas));
}
