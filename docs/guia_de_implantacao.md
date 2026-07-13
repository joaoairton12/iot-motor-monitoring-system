# Guia de Implantação do Projeto

Este documento apresenta o procedimento completo para reprodução e implantação do sistema IoT para monitoramento elétrico de motores. O guia contempla desde a montagem física do protótipo até a configuração dos serviços responsáveis pela transmissão, processamento, armazenamento e visualização dos dados.

---

## 1. Pré-Requisitos

Antes de iniciar, é necessário possuir:

* ESP32;
* Módulos PZEM-004T v4.0;
* Cabos para conexão;
* Fonte de alimentação 5V;
* Computador com Docker Desktop instalado;
* Arduino IDE instalada;
* Conta no HiveMQ Cloud;
* Acesso à internet;
* Repositório do projeto clonado localmente.

---

## 2. Montagem Física do Protótipo

A primeira etapa consiste na montagem física do protótipo responsável pela aquisição dos dados elétricos.

O protótipo utiliza o ESP32 como unidade principal de processamento e comunicação, enquanto os módulos PZEM-004T realizam a medição das grandezas elétricas.

<p align="center">
  <img src="prototipo.png" width="600">
</p>

---

## 3. Conexões Elétricas

Todos os módulos PZEM-004T são fornecidos de fábrica com o endereço Modbus padrão `0xF8`. Para que três módulos operem simultaneamente no mesmo barramento UART, cada um deve receber um endereço único. Essa configuração é realizada uma única vez por módulo, antes da montagem final.

O procedimento deve ser executado com **apenas um módulo PZEM conectado ao ESP32 por vez**. Se dois ou mais módulos estiverem conectados durante a alteração, todos receberão o mesmo endereço, invalidando a configuração.

### Procedimento

1. Conectar apenas o primeiro módulo PZEM ao ESP32 (pinos RX2 e TX2).
2. Abrir a Arduino IDE e carregar o sketch abaixo.
3. Desconectar o módulo configurado.
4. Conectar o próximo módulo e repetir o processo alterando o endereço.

```cpp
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
}
```

<p align="center">
  <img src="circuito_eletrico.png" width="600">
</p>

Antes de energizar o circuito, é necessário conferir:

* polaridade da alimentação;
* conexão dos pinos RX e TX;
* isolamento das conexões elétricas;
* alimentação adequada do ESP32.

> **Atenção:** medições em corrente alternada envolvem risco elétrico. A montagem deve ser realizada com o circuito desenergizado e com os devidos cuidados de segurança.

---

## 4. Preparação do Ambiente de Desenvolvimento

O firmware foi desenvolvido utilizando a Arduino IDE, ambiente responsável pela edição, compilação e gravação do código no ESP32.

### 4.1 Instalação da Arduino IDE

1. Faça o download da Arduino IDE no site oficial.
2. Execute o instalador e conclua a instalação utilizando as opções padrão.
3. Após a instalação, abra a Arduino IDE.

### 4.2 Instalação do Suporte ao ESP32

Por padrão, a Arduino IDE não possui suporte às placas ESP32. Portanto, é necessário adicionar o repositório de placas da Espressif.

1. Acesse **Arquivo → Preferências**.
2. No campo **URLs do Gerenciador de Placas Adicionais**, adicione o endereço abaixo:

```text
https://dl.espressif.com/dl/package_esp32_index.json
```

3. Clique em **OK** para salvar as alterações.

<p align="center">
  <img src="config_esp32.png" width="900">
</p>

4. Acesse **Ferramentas → Placa → Gerenciador de Placas**.
5. Pesquise por **ESP32**.
6. Localize o pacote **esp32 by Espressif Systems**.
7. Clique em **Instalar**.
8. Aguarde a conclusão da instalação.

<p align="center">
  <img src="config_esp32-2.png" width="900">
</p>

Após esse procedimento, a Arduino IDE estará preparada para compilar programas para o ESP32.

### 4.3 Instalação das Bibliotecas Necessárias

O firmware utiliza as bibliotecas listadas abaixo.

```text
WiFi.h, WiFiClientSecure.h, PubSubClient.h e PZEM004Tv30.h
```

`WiFi.h` e `WiFiClientSecure.h` são instaladas automaticamente juntamente com o pacote do ESP32.

Para instalar as demais bibliotecas:

1. Acesse **Ferramentas → Gerenciar Bibliotecas**.
2. Pesquise por **PubSubClient**.
3. Instale a biblioteca desenvolvida por **Nick O'Leary**.
4. Pesquise por **PZEM004Tv30**.
5. Instale a biblioteca desenvolvida por **mandulaj**.


Após a instalação de todas as dependências, o ambiente estará pronto para compilação e gravação do firmware.

---

## 5. Configuração do Broker MQTT HiveMQ Cloud

O broker MQTT utilizado no projeto é o HiveMQ Cloud.

### 5.1 Criação da Instância

1. acessar o HiveMQ Cloud;
2. criar uma conta;
3. criar uma instância gratuita;

Após a criação da instância HiveMQ Cloud, é necessário criar as credenciais que serão utilizadas pelo ESP32 para autenticação no broker.

1. Acesse a instância criada no HiveMQ Cloud.
2. Abra a aba **Access Management**.
3. Na seção **Authentication**, clique em **Add Credentials**.

<p align="center">
  <img src="config_hivemq.png" width="900">
</p>

4. Informe um nome de usuário para autenticação.
5. Defina uma senha segura.
6. Selecione o tipo de permissão
7. Clique em **Save** para concluir o cadastro.

As credenciais criadas serão utilizadas posteriormente no arquivo `secrets.h` do firmware.

---

## 6. Firmware

Abrir o firmware localizado em:

```text
firmware/monitoramento/telemetria_motor_v1.0.ino
```

Editar o arquivo de credenciais:

```text
firmware/monitoramento/secrets.h
```

Exemplo de estrutura:

```cpp
const char* WIFI_SSID = "rede_wi-fi";
const char* WIFI_PASSWORD = "senha";

#define MQTT_HOST     "************************.s1.eu.hivemq.cloud"
#define MQTT_PORT     8883
#define MQTT_USER     "usuario"
#define MQTT_PASS     "senha"
```

---

## 7. Gravação do Firmware no ESP32

Com o ESP32 conectado ao computador:

1. abrir o arquivo `.ino` na Arduino IDE;
2. selecionar a placa ESP32 correta;
3. selecionar a porta serial correspondente;
4. compilar o firmware;
5. gravar o código no ESP32;
6. abrir o monitor serial para verificar os logs de conexão.

A comunicação estará funcionando corretamente quando o monitor serial indicar conexão Wi-Fi ativa e conexão MQTT estabelecida.

---

## 9. Implantação da Infraestrutura com Docker Compose

A infraestrutura utilizada no projeto é composta pelos serviços Node-RED, InfluxDB e Grafana, executados em contêineres Docker.

Toda a configuração necessária para criação dos serviços está definida no arquivo `docker-compose.yml`, localizado na raiz do projeto.

Antes de prosseguir, certifique-se de que o Docker Desktop esteja em execução e que o terminal esteja aberto na pasta raiz do projeto.

Para iniciar toda a infraestrutura, execute o comando:

```bash
docker compose up -d
```

Ao executar esse comando, o Docker Compose realizará automaticamente:

- download das imagens necessárias (caso ainda não estejam disponíveis localmente);
- criação da rede Docker utilizada pelos serviços;
- criação dos volumes persistentes;
- criação e inicialização dos contêineres do Node-RED, InfluxDB e Grafana;
- configuração da comunicação entre os serviços.

Após a conclusão da implantação, verifique se todos os contêineres estão em execução utilizando o comando:

```bash
docker ps
```

A saída deverá apresentar os seguintes contêineres:

```text
CONTAINER ID   IMAGE                  NAME
xxxxxxxxxxxx   influxdb:2.7           influxdb
xxxxxxxxxxxx   nodered/node-red       nodered
xxxxxxxxxxxx   grafana/grafana        grafana
```

Caso todos os contêineres estejam em execução, a infraestrutura estará pronta para as etapas de configuração do InfluxDB, Node-RED e Grafana.

Os serviços poderão ser acessados pelos seguintes endereços:

| Serviço | Endereço |
|---------|----------|
| InfluxDB | http://localhost:8086 |
| Node-RED | http://localhost:1880 |
| Grafana | http://localhost:3000 |

Para interromper todos os serviços, execute:

```bash
docker compose down
```

Caso seja necessário reiniciar a infraestrutura posteriormente, basta executar novamente:

```bash
docker compose up -d
```

---

### 10. Acesso ao InfluxDB

Acessar no navegador:

```text
http://localhost:8086
```

Realizar a configuração inicial informando:

* usuário administrador;
* senha;
* organização;
* bucket.

O bucket utilizado no projeto é:

```text
monitoramento_motores
```

<p align="center">
  <img src="influx-config.png" width="900">
</p>

---

## 11. Geração do Token no InfluxDB

Após a configuração inicial, criar um token de acesso.

1. No menu lateral, selecionar a opção **API Tokens**.

Esse token será utilizado pelo Node-RED para gravar dados no banco e pelo Grafana para autenticação, portanto deve ser armazenado.

<p align="center">
  <img src="api-token-influx.png" width="900">
</p>

---

## 12. Instalação do Nó do InfluxDB no Node-RED

No Node-RED:

1. acessar o menu lateral;
2. selecionar `Manage palette`;
3. acessar a aba `Install`;
4. pesquisar por:

```text
node-red-contrib-influxdb
```

5. instalar o pacote.

<p align="center">
  <img src="instalacao-no.png" width="900">
</p>

---

## 13. Importação do Fluxo Node-RED

Importar o fluxo localizado em:

```text
node-red/flows.json
```

No Node-RED:

1. acessar o menu lateral;
2. selecionar `Import`;
3. selecionar o arquivo `flows.json`;
4. confirmar a importação;
5. clicar em `Deploy`.

<p align="center">
  <img src="importar-flow.png" width="900">
</p>

---

## 14. Configuração do Nó MQTT

Editar o nó MQTT do fluxo importado e preencher com as informações do broker HiveMQ Cloud criadas anteriormente:

```text
Host
Porta
Usuário
Senha
TLS habilitado
```

Após a configuração, o Node-RED deverá conseguir receber as mensagens publicadas pelo ESP32.

<p align="center">
  <img src="editar-no.png" width="900">
</p>

---

## 15. Configuração do Nó InfluxDB

Editar o nó InfluxDB no Node-RED e configurar:

```text
URL
Organização
Bucket
Token
```

Quando o Node-RED estiver no mesmo ambiente Docker que o InfluxDB, utilizar:

```text
http://influxdb:8086
```

<p align="center">
  <img src="editar-no-influx.png" width="900">
</p>

---

## 16. Tratamento dos Dados no Node-RED

O fluxo do Node-RED recebe o payload publicado pelo ESP32, realiza validações e converte os dados para o formato adequado ao InfluxDB.

Os script utilizado para tratamento está disponível em:

```text
node-red/tratamento_dos_dados.js
node-red/lwt.js
```

---

### 17. Acesso ao Grafana

Acessar no navegador:

```text
http://localhost:3000
```

Credenciais padrão:

```text
Usuário: admin
Senha: admin
```

Após o primeiro acesso, o Grafana solicitará a alteração da senha.

---

## 18. Configuração da Fonte de Dados no Grafana

No Grafana:

1. acessar `Connections`;
2. selecionar `Data sources`;
3. escolher `InfluxDB`;
4. configurar a conexão com o banco.

Informar:

```text
Linguagem Flux
URL
Organização
Bucket
Token
```

Quando o Grafana estiver na mesma rede Docker do InfluxDB, utilizar:

```text
http://influxdb:8086
```

<p align="center">
  <img src="config-grafana.png" width="900">
</p>

---

## 19. Importação do Dashboard

Importar o dashboard localizado em:

```text
grafana/dashboard.json
```

No Grafana:

1. acessar `Dashboards`;
2. selecionar `New`;
3. selecionar `Import`;
4. carregar o arquivo `dashboard.json`;
6. concluir a importação.

As consultas que foram utilizadas em cada painel estão disponíveis no arquivo :

💻 **[Consultas Flux](../influxdb/readme.md)**

---

## Problemas Comuns

| Problema                       | Possível causa                        | Solução                              |
| ------------------------------ | ------------------------------------- | ------------------------------------ |
| ESP32 não conecta ao Wi-Fi     | SSID ou senha incorretos              | Conferir o arquivo `secrets.h`       |
| ESP32 não conecta ao MQTT      | Host, porta ou credenciais incorretas | Revisar dados do HiveMQ              |
| Node-RED não recebe mensagens  | Tópico MQTT incorreto / autenticação  | Revisar configurações do nó Mqtt     |
| Node-RED não grava no InfluxDB | Token ou bucket incorreto             | Revisar configuração do nó InfluxDB  |
| Grafana não exibe dados        | Fonte de dados incorreta              | Testar conexão com o InfluxDB        |
| Dados aparecem vazios          | Intervalo de tempo incorreto          | Ajustar o filtro do dashboard        |

---