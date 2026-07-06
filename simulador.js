// Referências aos inputs
const inputHoras = document.getElementById('horasOperacao');
const valHoras = document.getElementById('valHoras');
const inputOcupacao = document.getElementById('taxaOcupacao');
const valOcupacao = document.getElementById('valOcupacao');
const inputDistancia = document.getElementById('distanciaCabo');
const inputPrecoCabo = document.getElementById('precoCabo');
const inputTarifaAC = document.getElementById('tarifaAC');
const inputTarifaDC = document.getElementById('tarifaDC');

// Referências aos inputs Avançados
const inputPctPonta = document.getElementById('pctPonta');
const valPonta = document.getElementById('valPonta');
const inputTarifaRedePonta = document.getElementById('tarifaRedePonta');
const inputTarifaRedeFora = document.getElementById('tarifaRedeFora');
const inputAluguelFixo = document.getElementById('aluguelFixo');
const inputRepasseAssai = document.getElementById('repasseAssai');
const valRepasse = document.getElementById('valRepasse');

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

const CAPEX_EQUIPAMENTOS = 187371.18; // AC + DC + Roteadores
const CAPEX_OBRAS_CIVIS = 15000.00;
const CUSTO_BASE_ELETRICA_ASSAI = 19800.00; // Por 2 locais, sem cabos principais
const CUSTO_BASE_ELETRICA_AUGUSTO = 15400.00; // Por 1 local, sem cabos principais
const CUSTO_FIXO_CABEAMENTO_LOCAL = 4000.00; // Cabos menores AC, infra e terra

function calcular() {
    // 1. Coleta os valores do UI
    const horas = parseFloat(inputHoras.value);
    const ocupacao = parseFloat(inputOcupacao.value) / 100;
    const distancia = parseFloat(inputDistancia.value) || 0;
    const precoCabo = parseFloat(inputPrecoCabo.value) || 0;
    const precoAC = parseFloat(inputTarifaAC.value) || 0;
    const precoDC = parseFloat(inputTarifaDC.value) || 0;

    // Coleta dos novos inputs
    const pctPonta = parseFloat(inputPctPonta.value) / 100;
    const pctFora = 1 - pctPonta;
    const tarifaRedePonta = parseFloat(inputTarifaRedePonta.value) || 3.77;
    const tarifaRedeFora = parseFloat(inputTarifaRedeFora.value) || 0.52;
    const aluguelAugusto = parseFloat(inputAluguelFixo.value) || 0;
    const repasseAssaiPerc = parseFloat(inputRepasseAssai.value) / 100;

    // Atualiza Labels
    valHoras.textContent = horas;
    valOcupacao.textContent = (ocupacao * 100).toFixed(0);
    valPonta.textContent = (pctPonta * 100).toFixed(0);
    valRepasse.textContent = (repasseAssaiPerc * 100).toFixed(0);

    // 2. Cálculo do CAPEX Variável
    // Cabo DC 25mm usa 5 condutores
    const custoCaboMestrePorLocal = 5 * distancia * precoCabo;
    const custoCabosPorLocal = CUSTO_FIXO_CABEAMENTO_LOCAL + custoCaboMestrePorLocal;
    
    const totalEletricaAssai = CUSTO_BASE_ELETRICA_ASSAI + (2 * custoCabosPorLocal);
    const totalEletricaAugusto = CUSTO_BASE_ELETRICA_AUGUSTO + (1 * custoCabosPorLocal);
    
    const capexTotal = CAPEX_EQUIPAMENTOS + CAPEX_OBRAS_CIVIS + totalEletricaAssai + totalEletricaAugusto;

    // 3. Demanda e Energia (OPEX)
    const horasLíquidas = horas * ocupacao;
    
    const energiaACDia = POTENCIA_AC * horasLíquidas;
    const energiaDCDia = POTENCIA_DC * horasLíquidas;
    
    const consumoTotalDia = (3 * energiaACDia) + (3 * energiaDCDia); // 3 Locais
    const consumoTotalMes = consumoTotalDia * 30;

    const custoConsumoMes = consumoTotalMes * ((pctPonta * tarifaRedePonta) + (pctFora * tarifaRedeFora));
    const custoDemandaMes = 30.0 * TARIFA_DEMANDA; // Apenas Augusto
    const custoEnergiaTotal = custoConsumoMes + custoDemandaMes;
    
    const opexFixo = (6 * 30) + (3 * 50) + (3 * 500); // Soft, Net, Mnt

    // 4. Receitas
    // Assai vende por Energia (kWh)
    const receitaAssaiAC = (2 * energiaACDia * 30) * precoAC;
    const receitaAssaiDC = (2 * energiaDCDia * 30) * precoDC;
    const receitaBrutaAssai = receitaAssaiAC + receitaAssaiDC;

    // Augusto vende por Minuto (conversão da tarifa horária para minuto ou mantendo lógica aproximada)
    // Para simplificar no simulador e manter fidelidade, vendemos a fração de tempo equivalente ao preço fixo.
    // Tarifa AC Original: 0.50/min. Tarifa DC: 1.50/min. Se o usuário muda o R$/kWh no painel, adaptamos a proporção.
    // Proporção AC: R$ 2,00 = 0,50/min. DC: R$ 2,50 = 1,50/min.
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

// Adiciona Listeners em todos os inputs para recalcular
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('input', calcular);
});

// Calcula ao iniciar
calcular();
