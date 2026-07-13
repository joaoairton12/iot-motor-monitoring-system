// ========================= NODE-RED FUNCTION =========================

const raw = msg.payload.toString().trim().split(",");

// Valida quantidade de campos
if (raw.length !== 13) {
    node.error(`[ERRO] Payload inválido. Recebidos ${raw.length}, esperado 13`);
    return null;
}

// Converte campos para número
const d = raw.map(v => parseFloat(v));

// Verifica leitura inválida
function campoInvalido(v) {
    return Number.isNaN(v) || v === -1;
}

// Retorna null se o valor for inválido
function valor(v) {
    return campoInvalido(v) ? null : v;
}

// Flags de validade das fases
const valido_r = d[9] === 1;
const valido_s = d[10] === 1;
const valido_t = d[11] === 1;

// Campos enviados ao InfluxDB
let fields = {
    // Fase R
    tensao_r: valido_r ? valor(d[0]) : null,
    corrente_r: valido_r ? valor(d[1]) : null,
    potencia_r: valido_r ? valor(d[2]) : null,

    // Fase S
    tensao_s: valido_s ? valor(d[3]) : null,
    corrente_s: valido_s ? valor(d[4]) : null,
    potencia_s: valido_s ? valor(d[5]) : null,

    // Fase T
    tensao_t: valido_t ? valor(d[6]) : null,
    corrente_t: valido_t ? valor(d[7]) : null,
    potencia_t: valido_t ? valor(d[8]) : null,

    // Flags de validade
    valido_r: d[9],
    valido_s: d[10],
    valido_t: d[11],

    // RSSI
    rssi: Number.isFinite(d[12]) ? Math.round(d[12]) : null
};

// Calcula potência total somente se as três fases forem válidas
if (
    fields.potencia_r !== null &&
    fields.potencia_s !== null &&
    fields.potencia_t !== null
) {
    fields.potencia_total =
        fields.potencia_r +
        fields.potencia_s +
        fields.potencia_t;
} else {
    fields.potencia_total = null;
}

// Remove campos nulos antes de enviar ao InfluxDB
for (const key in fields) {
    if (fields[key] === null) {
        delete fields[key];
    }
}

// Tags do InfluxDB
let tags = {
    dispositivo: "ESP32_TCC_UNIAVAN",
    tipo_carga: "motor_eletrico"
};

// Saída para o nó InfluxDB
msg.payload = [fields, tags];

return msg;
