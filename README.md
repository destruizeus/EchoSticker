
<div align="center">
  <img src="docs/logo.png" alt="EchoSticker" width="230">

  <h1>EchoSticker</h1>
  <p><strong>Dê som às suas figurinhas.</strong></p>

  <p>Crie figurinhas com ou sem áudio diretamente no WhatsApp Web.</p>

  <p>Editor gratuito, de código aberto, com corte interativo e processamento local.</p>

  ![Chrome e Edge](https://img.shields.io/badge/Chrome%20%26%20Edge-121b18?style=flat-square&logo=googlechrome&logoColor=5ee6a8)
  ![Manifest V3](https://img.shields.io/badge/Manifest-V3-253c33?style=flat-square)
  [![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-39c991?style=flat-square)](LICENSE)
  ![Processamento local](https://img.shields.io/badge/Processamento-local-253c33?style=flat-square)

  [Instalação](#instalação) · [Como usar](#como-usar) · [Comunidade](#comunidade) · [Privacidade](#privacidade)
</div>

![EchoSticker — crie figurinhas com som direto no WhatsApp Web](docs/banner.png)

<sub>Arte de apresentação do projeto. Os elementos da interface são ilustrativos.</sub>

## Sobre o EchoSticker

O EchoSticker é uma extensão de navegador para transformar imagens, GIFs e vídeos em figurinhas para o WhatsApp. Edite a mídia, escolha o trecho de áudio, ajuste a qualidade e envie o resultado pela sessão do WhatsApp Web que você já utiliza.

Tudo em um painel lateral, sem instalar programas adicionais ou conectar outra sessão por QR Code.

## Recursos

| Recurso | O que você pode fazer |
| :--- | :--- |
| **Figurinhas com som** | Combine imagens, GIFs ou vídeos com áudio personalizado. |
| **Figurinhas tradicionais** | Crie figurinhas estáticas e animadas mesmo sem áudio. |
| **Editor interativo** | Recorte vídeo e áudio com alças, miniaturas e forma de onda. |
| **Qualidade ajustável** | Use a compressão automática ou escolha entre fidelidade, fluidez e nitidez. |
| **Painel lateral** | Continue usando o WhatsApp enquanto prepara sua figurinha. |
| **Prévia e exportação** | Confira o resultado e salve os arquivos WebP e Ogg separadamente. |
| **Comunidade** | Compartilhe voluntariamente suas criações com o desenvolvedor. |

<div align="center">
  <img src="docs/showcase.png" alt="Ilustração dos recursos do EchoSticker" width="800">
</div>

<sub>Arte conceitual dos recursos; não é uma captura do aplicativo em execução.</sub>

<details>
<summary>Visualizar a prévia do editor</summary>
<br>
<div align="center">
  <img src="docs/interface.png" alt="Prévia estática da interface do EchoSticker" width="480">
</div>
<sub>Prévia renderizada do HTML e CSS do editor. Alguns controles da interface atual podem ser diferentes.</sub>
</details>

## Instalação

O EchoSticker funciona no **Google Chrome** e no **Microsoft Edge** atualizados. A instalação é manual, a partir do código-fonte.

1. No GitHub, clique em **Code → Download ZIP** e extraia o arquivo. Se a pasta contiver outra pasta, localize aquela que contém `manifest.json`.
2. Abra a página de extensões do seu navegador:

   | Navegador | Endereço |
   | :--- | :--- |
   | Google Chrome | `chrome://extensions` |
   | Microsoft Edge | `edge://extensions` |

3. Ative o **Modo de desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta com `manifest.json`.
5. Abra o [WhatsApp Web](https://web.whatsapp.com/) e clique no ícone do EchoSticker no menu de extensões. Fixe o ícone na barra do navegador para acessar o editor rapidamente.

> Mantenha a pasta da extensão no computador. Ela é necessária para o funcionamento da instalação manual.

## Como usar

1. Abra uma conversa no WhatsApp Web e o painel lateral do EchoSticker.
2. Selecione ou arraste uma imagem, GIF ou vídeo.
3. Se quiser, adicione um áudio personalizado. O som original do vídeo é utilizado quando o navegador consegue decodificá-lo; imagens sem áudio viram figurinhas comuns.
4. Ajuste o trecho pelas linhas do tempo e escolha a qualidade. O modo **Automática** é recomendado.
5. Clique em **Criar figurinha**, confira a prévia e selecione **Enviar para conversa aberta**.
6. Confirme o destinatário para concluir o envio.

## Comunidade

<div align="center">
  <h3>💚 Faça parte da nossa comunidade</h3>

  <p>Descubra novas figurinhas, compartilhe suas criações e acompanhe as novidades do EchoSticker.</p>

  <a href="https://whatsapp.com/channel/0029VbC1SGY5PO127ui8yj0L">
    <img src="https://img.shields.io/badge/Canal%20do%20WhatsApp-128C4C?style=for-the-badge&amp;logo=whatsapp&amp;logoColor=white" alt="Canal do WhatsApp">
  </a>
  <a href="https://www.instagram.com/quemebrayan/">
    <img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&amp;logo=instagram&amp;logoColor=white" alt="Instagram">
  </a>
</div>

<br>

O EchoSticker também é um espaço para compartilhar criatividade. Ajude a expandir nosso acervo de figurinhas usando a opção **Compartilhar com a comunidade** após criar uma figurinha.

O compartilhamento é voluntário: a extensão abre a conversa com o desenvolvedor, e você confirma o envio separadamente. Envie apenas conteúdo que tenha autorização para divulgar. Sua criação poderá ser publicada no acervo público, e seu número ficará visível ao destinatário no WhatsApp.

## Qualidade e compatibilidade

- Imagens estáticas sem som: até 100 KB.
- Animações sem som: até 10 segundos e 500 KB.
- Figurinhas com som: até 30 segundos, com 10 segundos recomendados; áudio de até 1 MB.
- Animações com som podem usar o limite experimental de 1 MB para a imagem, sujeito à aceitação do WhatsApp.
- Resolução de saída de até 512 × 512 e taxa de quadros de até 30 FPS. A compressão adaptativa pode reduzir esses valores; o modo sem perdas preserva os pixels já redimensionados se o resultado couber no limite.
- Arquivos de origem de até 150 MB cada. A compatibilidade dos formatos de mídia depende dos codecs do navegador.

Se a figurinha não couber no limite ou a conversão demorar, experimente um trecho menor e o modo automático. A reprodução do áudio e a fluidez final dependem também do aplicativo receptor. GIFs animados dependem do suporte a `ImageDecoder`.

## Privacidade

A edição e a conversão são feitas localmente no navegador. Não há telemetria, coleta automática de figurinhas, serviços externos de conversão ou armazenamento de credenciais e conversas. O envio utiliza o WhatsApp quando você o solicita e confirma.

A extensão solicita apenas as permissões `scripting`, `sidePanel` e acesso ao domínio `web.whatsapp.com`. O compartilhamento com a comunidade é opcional e não interfere no uso normal.

## Aviso importante

O EchoSticker é um projeto independente e experimental, sem vínculo ou autorização da Meta ou do WhatsApp. Utiliza funções internas não documentadas do WhatsApp Web, que podem mudar sem aviso. O envio pode falhar ou resultar em restrições na conta. Não há garantia de compatibilidade ou de ausência de banimento. Use com responsabilidade e de acordo com os [Termos de Serviço do WhatsApp](https://www.whatsapp.com/legal/terms-of-service).

## Desenvolvimento

Contribuições são bem-vindas. Abra uma issue para sugerir melhorias ou relatar um problema, sem incluir conversas, credenciais, números de telefone ou arquivos privados. Pull requests também são bem-vindos.

A extensão utiliza JavaScript, HTML, CSS e Manifest V3, sem dependências externas de instalação.

## Créditos e licença

Desenvolvimento e identidade do EchoSticker: [@quemebrayan](https://www.instagram.com/quemebrayan/).

Partes do código foram adaptadas de [Sound Sticker Maker](https://github.com/haythamasalama/sound-sticker-maker), de Haytham A. Salama, sob licença MIT. O projeto [whatsapp-figurinhas-com-som](https://github.com/coelhobugado/whatsapp-figurinhas-com-som) serviu como referência conceitual.

Distribuído sob a [licença MIT](LICENSE), preservando os créditos e avisos de licença originais.

---

<div align="center">
  <strong>EchoSticker</strong><br>
  <sub>Criado por · @quemebrayan (insta)</sub>
</div>
