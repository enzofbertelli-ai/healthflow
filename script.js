function processarTriagemComplexa() {
    let pontuacaoTotal = 0;
    let temRedFlag = false;
    let sintomasContagem = 0;

    const checkboxes = document.querySelectorAll('#triageForm input[type="checkbox"]:checked');
    
    if (checkboxes.length === 0) {
        alert("Por favor, selecione pelo menos um sintoma para prosseguir com a análise.");
        return;
    }

    checkboxes.forEach((checkbox) => {
        sintomasContagem++;
        if (checkbox.dataset.redflag === "true") {
            temRedFlag = true;
        }
        pontuacaoTotal += parseInt(checkbox.value);
    });

    let resultadoFinal = {};

    if (temRedFlag) {
        resultadoFinal = {
            nivel: 'emergencia',
            titulo: 'Atendimento de Urgência Necessário',
            texto: 'Seus sintomas indicam uma condição potencialmente grave que requer avaliação médica imediata. Não se dirija a um posto de saúde.',
            destino: 'UPA 24h ou Pronto-Socorro Hospitalar',
            prioridadeTicket: 'Vermelha (Imediata)',
            tempoTicket: '0 - 10'
        };
    } else if (pontuacaoTotal >= 15) {
        resultadoFinal = {
            nivel: 'emergencia', 
            titulo: 'Avaliação de Urgência Recomendada',
            texto: 'A combinação dos seus sintomas sugere um quadro agudo que necessita de atenção rápida, embora não pareça haver risco iminente de vida.',
            destino: 'UPA 24h (Unidade de Pronto Atendimento)',
            prioridadeTicket: 'Amarela (Urgente)',
            tempoTicket: '15 - 30'
        };
    } else if (pontuacaoTotal >= 7) {
        resultadoFinal = {
            nivel: 'atencao',
            titulo: 'Atenção Básica Necessária',
            texto: 'Seu quadro é compatível com condições que devem ser tratadas em unidades básicas. Evite superlotar hospitais de emergência.',
            destino: 'UBS (Posto de Saúde) / Clínica da Família',
            prioridadeTicket: 'Verde (Pouco Urgente)',
            tempoTicket: '30 - 90'
        };
    } else {
        resultadoFinal = {
            nivel: 'leve',
            titulo: 'Sintomas Leves - Autocuidado',
            texto: 'No momento, seus sintomas não indicam necessidade de atendimento presencial. Mantenha-se hidratado e em repouso. Se piorar, refaça a triagem.',
            destino: 'Isolamento Domiciliar / Telemedicina',
            prioridadeTicket: 'Azul (Não Urgente)',
            tempoTicket: 'N/A'
        };
    }

    localStorage.setItem('resultadoTriagemHealthFlow', JSON.stringify(resultadoFinal));

    window.location.href = "resultado.html";
}

function exibirResultadoComplexo() {
    const dadosJSON = localStorage.getItem('resultadoTriagemHealthFlow');
    
    if (!dadosJSON) {
        window.location.href = "triagem.html";
        return;
    }

    const dados = JSON.parse(dadosJSON);

    const resultCard = document.getElementById('resultCard');
    const statusIcon = document.getElementById('statusIcon');
    const titulo = document.getElementById('tituloResultado');
    const texto = document.getElementById('textoResultado');
    const boxRecomendacao = document.getElementById('boxRecomendacao');
    const destino = document.getElementById('destinoFinal');
    const ticketContainer = document.getElementById('ticketContainer');
    const ticketPriority = document.getElementById('ticketPriority');
    const tempoEspera = document.getElementById('tempoEspera');
    const ticketCode = document.getElementById('ticketCode');

    resultCard.classList.remove('loading');

    resultCard.className = `result-card ${dados.nivel}`;

    let iconChar = '✅';
    if (dados.nivel === 'emergencia') iconChar = '🚨';
    else if (dados.nivel === 'atencao') iconChar = '⚠️';
    else iconChar = '🏠';

    statusIcon.innerText = iconChar;
    titulo.innerText = dados.titulo;
    texto.innerText = dados.texto;
    destino.innerText = dados.destino;
    
    boxRecomendacao.style.display = "block";
    
    if (dados.nivel !== 'leve') {
        ticketContainer.style.display = "block";
        ticketPriority.innerText = dados.prioridadeTicket;
        tempoEspera.innerText = dados.tempoTicket + " min";
        const letras = ["A", "B", "U", "E"];
        const letra = letras[Math.floor(Math.random() * letras.length)];
        const numero = Math.floor(Math.random() * 900) + 100;
        ticketCode.innerText = `#${letra}-${numero}`;
        if(dados.nivel === 'emergencia') ticketPriority.style.color = "var(--accent-red)";
        if(dados.nivel === 'atencao') ticketPriority.style.color = "var(--accent-yellow)";
    }
}

function initMap() {
    if (!document.getElementById('map')) return;

    let lat = -23.563914;
    let lng = -46.652438;
    
    const map = L.map('map').setView([lat, lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    var hospitalIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/3063/3063176.png',
        iconSize: [38, 38], 
        iconAnchor: [19, 38], 
        popupAnchor: [0, -38]
    });

    var userIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/9131/9131546.png',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
    });

    function adicionarHospitaisProximos(latitude, longitude) {
        const hospitais = [
            { nome: "Hospital das Clínicas", lat: latitude + 0.005, lng: longitude + 0.005 },
            { nome: "UPA 24h - Zona Central", lat: latitude - 0.004, lng: longitude - 0.006 },
            { nome: "UBS Integrada", lat: latitude + 0.002, lng: longitude - 0.008 }
        ];

        hospitais.forEach(hosp => {
            L.marker([hosp.lat, hosp.lng], {icon: hospitalIcon})
                .addTo(map)
                .bindPopup(`<b>${hosp.nome}</b><br>Atendimento Geral<br>Aberto agora.`);
        });
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;

                map.setView([userLat, userLng], 14);

                L.marker([userLat, userLng], {icon: userIcon})
                    .addTo(map)
                    .bindPopup("<b>Você está aqui</b>").openPopup();

                adicionarHospitaisProximos(userLat, userLng);
            },
            () => {
                adicionarHospitaisProximos(lat, lng);
                alert("Não foi possível obter sua localização. Mostrando unidades em São Paulo.");
            }
        );
    } else {
        adicionarHospitaisProximos(lat, lng);
    }
}