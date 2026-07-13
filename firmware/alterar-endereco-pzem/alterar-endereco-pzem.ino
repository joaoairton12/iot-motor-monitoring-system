#include <PZEM004Tv30.h>

// =================== CONFIGURAÇÕES ===================
#define PZEM_RX_PIN     16
#define PZEM_TX_PIN     17
#define PZEM_SERIAL     Serial2

#define ENDERECO_ATUAL  0xF8      // Endereço de fábrica
#define NOVO_ENDERECO   0x03      // Alterar o endereço para cada módulo

PZEM004Tv30 pzem(PZEM_SERIAL, PZEM_RX_PIN, PZEM_TX_PIN, ENDERECO_ATUAL);
// ====================================================

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("=== INICIANDO ALTERAÇÃO DE ENDEREÇO ===");

  Serial.print("Endereço atual do sensor: 0x");
  Serial.println(pzem.readAddress(), HEX);

  Serial.println("Tentando alterar endereço...");

  if (pzem.setAddress(NOVO_ENDERECO)) {
    Serial.println("Sucesso! Endereço alterado.");
    Serial.print(" Novo endereço: 0x");
    Serial.println(NOVO_ENDERECO, HEX);
  } else {
    Serial.println("Falha ao alterar endereço.");
    Serial.println("Verifique as conexões e alimentação.");
  }

  delay(1000);

  Serial.print("Endereço lido: 0x");
  Serial.println(pzem.readAddress(), HEX);
  Serial.println("=== FIM DO PROCESSO ===");
}

void loop() {
  // Não faz nada
}