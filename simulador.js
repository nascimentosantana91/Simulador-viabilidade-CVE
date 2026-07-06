// Referências aos inputs - Operação
const inputHoras = document.getElementById('horasOperacao');
const valHoras = document.getElementById('valHoras');
const inputOcupacao = document.getElementById('taxaOcupacao');
const valOcupacao = document.getElementById('valOcupacao');
const inputTarifaAC = document.getElementById('tarifaAC');
const inputTarifaDC = document.getElementById('tarifaDC');

// Referências aos inputs - CAPEX
const inputPrecoEstacaoDC = document.getElementById('precoEstacaoDC');
const inputPrecoEstacaoAC = document.getElementById('precoEstacaoAC');
const inputObrasCivis = document.getElementById('obrasCivis');
const inputDistancia = document.getElementById('distanciaCabo');
const inputPrecoCabo = document.getElementById('precoCabo');

// Referências aos inputs - OPEX
const inputPctPonta = document.getElementById('pctPonta');
const valPonta = document.getElementById('valPonta');
const inputTarifaRedePonta = document.getElementById('tarifaRedePonta');
const inputTarifaRedeFora = document.getElementById('tarifaRedeFora');
const inputAluguelFixo = document.getElementById('aluguelFixo');
const inputRepasseAssai = document.getElementById('repasseAssai');
const valRepasse = document.getElementById('valRepasse');
const inputCustoManutencao = document.getElementById('custoManutencao');
const inputCustoSoftware = document.getElementById('custoSoftware');

// Referências aos outputs
const resCapex = document.getElementById('resCapex');
const resReceita = document.getElementById('resReceita');
const resOpex = document.getElementById('resOpex');
const resLucro = document.getElementById('resLucro');
const resPayback = document.getElementById('resPayback');
const resPaybackMeses = document.getElementById('resPaybackMeses');
const statHorasUso = document.getElementById('statHorasUso');
const statConsumo = document.getElementById('statConsumo');

// Formatador Monetário BR
const formatMoney = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

// Constantes Finais do Projeto (Baseadas no Escopo)
const POTENCIA_AC = 7.4;
const POTENCIA_DC = 30.0;
const TARIFA_DEMANDA = 44.81 * 1.25; // 56.01

const CUSTO_BASE_ELETRICA_ASSAI = 19800.00; // Por 2 locais, sem cabos principais
const CUSTO_BASE_ELETRICA_AUGUSTO = 15400.00; // Por 1 local, sem cabos principais
const CUSTO_FIXO_CABEAMENTO_LOCAL = 4000.00; // Cabos menores AC, infra e terra

function calcular() {
    // 1. Coleta os valores do UI - Operação
    const horas = parseFloat(inputHoras.value);
    const ocupacao = parseFloat(inputOcupacao.value) / 100;
    const precoAC = parseFloat(inputTarifaAC.value) || 0;
    const precoDC = parseFloat(inputTarifaDC.value) || 0;

    // Coleta - CAPEX
    const precoEstacaoDC = parseFloat(inputPrecoEstacaoDC.value) || 0;
    const precoEstacaoAC = parseFloat(inputPrecoEstacaoAC.value) || 0;
    const precoObras = parseFloat(inputObrasCivis.value) || 0;
    const distancia = parseFloat(inputDistancia.value) || 0;
    const precoCabo = parseFloat(inputPrecoCabo.value) || 0;

    // Coleta - OPEX
    const pctPonta = parseFloat(inputPctPonta.value) / 100;
    const pctFora = 1 - pctPonta;
    const tarifaRedePonta = parseFloat(inputTarifaRedePonta.value) || 3.77;
    const tarifaRedeFora = parseFloat(inputTarifaRedeFora.value) || 0.52;
    const aluguelAugusto = parseFloat(inputAluguelFixo.value) || 0;
    const repasseAssaiPerc = parseFloat(inputRepasseAssai.value) / 100;
    const manutencao = parseFloat(inputCustoManutencao.value) || 0;
    const software = parseFloat(inputCustoSoftware.value) || 0;

    // Atualiza Labels dos Sliders
    valHoras.textContent = horas;
    valOcupacao.textContent = (ocupacao * 100).toFixed(0);
    valPonta.textContent = (pctPonta * 100).toFixed(0);
    valRepasse.textContent = (repasseAssaiPerc * 100).toFixed(0);

    // 2. Cálculo do CAPEX Variável
    const totalEquipamentos = (3 * precoEstacaoDC) + (3 * precoEstacaoAC) + (3 * 600.00); // 3 locais + roteadores
    const totalObras = 3 * precoObras;

    // Cabo DC 25mm usa 5 condutores
    const custoCaboMestrePorLocal = 5 * distancia * precoCabo;
    const custoCabosPorLocal = CUSTO_FIXO_CABEAMENTO_LOCAL + custoCaboMestrePorLocal;
    
    const totalEletricaAssai = CUSTO_BASE_ELETRICA_ASSAI + (2 * custoCabosPorLocal);
    const totalEletricaAugusto = CUSTO_BASE_ELETRICA_AUGUSTO + (1 * custoCabosPorLocal);
    
    const capexTotal = totalEquipamentos + totalObras + totalEletricaAssai + totalEletricaAugusto;

    // 3. Demanda e Energia (OPEX)
    const horasLíquidas = horas * ocupacao;
    
    const energiaACDia = POTENCIA_AC * horasLíquidas;
    const energiaDCDia = POTENCIA_DC * horasLíquidas;
    
    const consumoTotalDia = (3 * energiaACDia) + (3 * energiaDCDia); // 3 Locais
    const consumoTotalMes = consumoTotalDia * 30;

    const custoConsumoMes = consumoTotalMes * ((pctPonta * tarifaRedePonta) + (pctFora * tarifaRedeFora));
    const custoDemandaMes = 30.0 * TARIFA_DEMANDA; // Apenas Augusto
    const custoEnergiaTotal = custoConsumoMes + custoDemandaMes;
    
    const opexFixo = (3 * software) + (3 * manutencao); 

    // 4. Receitas
    // Assai vende por Energia (kWh)
    const receitaAssaiAC = (2 * energiaACDia * 30) * precoAC;
    const receitaAssaiDC = (2 * energiaDCDia * 30) * precoDC;
    const receitaBrutaAssai = receitaAssaiAC + receitaAssaiDC;

    // Augusto vende por Minuto (conversão simplificada usando proporção)
    const propAC = precoAC / 2.00;
    const propDC = precoDC / 2.50;
    
    const minutosDia = horasLíquidas * 60;
    const receitaAugustoAC = (minutosDia * 30) * (0.50 * propAC);
    const receitaAugustoDC = (minutosDia * 30) * (1.50 * propDC);
    const receitaBrutaAugusto = receitaAugustoAC + receitaAugustoDC;

    const receitaBrutaTotal = receitaBrutaAssai + receitaBrutaAugusto;

    // 5. Lucros e Locação
    const revenueShareAssai = receitaBrutaAssai * repasseAssaiPerc;
    
    const opexTotal = custoEnergiaTotal + opexFixo + aluguelAugusto + revenueShareAssai;
    
    const impostos = receitaBrutaTotal * 0.10;
    const receitaLiquida = receitaBrutaTotal - impostos;
    const lucroLiquido = receitaLiquida - opexTotal;
    
    const paybackMeses = lucroLiquido > 0 ? (capexTotal / lucroLiquido) : 0;
    const paybackAnos = paybackMeses / 12;

    // 6. Atualização de Tela
    resCapex.textContent = formatMoney(capexTotal);
    resReceita.textContent = formatMoney(receitaLiquida);
    resOpex.textContent = formatMoney(opexTotal);
    resLucro.textContent = formatMoney(lucroLiquido);
    
    if (lucroLiquido <= 0) {
        resPayback.textContent = "Inviável";
        resPaybackMeses.textContent = "Lucro negativo";
        resPayback.style.color = "var(--accent-red)";
    } else {
        resPayback.textContent = `${paybackAnos.toFixed(1)} Anos`;
        resPaybackMeses.textContent = `${paybackMeses.toFixed(1)} meses`;
        resPayback.style.color = "var(--text-main)";
    }

    statHorasUso.textContent = `${horasLíquidas.toFixed(1)} h/dia`;
    statConsumo.textContent = `${consumoTotalDia.toFixed(1)} kWh/dia`;
}

// Controle de Abas
function openTab(tabId) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => content.classList.remove('active'));
    
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

// Adiciona Listeners em todos os inputs para recalcular
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('input', calcular);
});

// Calcula ao iniciar
calcular();
