# Narração brasileira do Selá

O pacote opcional reúne duas vozes masculinas, Alex e Santa. A síntese de voz é executada localmente com WebAssembly em um Worker dedicado, com uma única thread de inferência. O leitor usa um índice fonético preparado para a edição da Bíblia Livre que acompanha o aplicativo. A narração não envia versículos, diário ou notas a nenhum servidor.

O pacote completo contém 68.486.959 bytes de recursos opcionais. Não há chamada a APIs de voz, chave, cobrança por caractere ou assinatura. O download usa a conexão de dados do leitor. A instalação depende de memória e de espaço disponível no dispositivo. A primeira leitura e as trocas de versículo podem levar algum tempo, especialmente em aparelhos com menos recursos.

## Fontes e licenças

- **Kokoro-82M v1.0**, de hexgrad e colaboradores, treinamento por rzvzn. [Ficha original dos pesos](https://huggingface.co/hexgrad/Kokoro-82M) e [perfis do modelo](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) sob [Apache License 2.0](APACHE-LICENSE.txt). Perfis originais [pm_alex](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/voices/pm_alex.pt) e [pm_santa](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/voices/pm_santa.pt).
- **Conversão ONNX**, ONNX Community, [Apache License 2.0](APACHE-LICENSE.txt). [Modelo quantizado de 8 bits](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/onnx/model_quantized.onnx) e perfis [pm_alex.bin](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/pm_alex.bin) e [pm_santa.bin](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/pm_santa.bin). O Selá dividiu o arquivo de rede neural em 28 blocos consecutivos e comprimiu os blocos com gzip. Ao descompactar e concatenar os blocos, o resultado é idêntico ao arquivo ONNX publicado pela ONNX Community. Os dois perfis foram mantidos sem alterações. As vozes são sintéticas e podem errar a pronúncia de palavras, especialmente nomes próprios.
- **Dados de treinamento creditados na ficha do Kokoro**. [Koniwa, conjunto tnc](https://github.com/koniwa/koniwa), gravações da Television Nishinippon Corporation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [SIWIS French Speech Synthesis Database](https://datashare.ed.ac.uk/handle/10283/2353), de Pierre-Edouard Honnet, Alexandros Lazaridis, Philip N. Garner e Junichi Yamagishi, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). As gravações originais não estão neste pacote.
- **ONNX Runtime Web 1.20.1** da Microsoft, [licença MIT](ORT-LICENSE.txt), [avisos de terceiros](ORT-AVISOS.txt). Os módulos JavaScript são cópias dos módulos WASM da distribuição oficial. `engine.bin` é a compressão gzip de `ort-wasm-simd-threaded.wasm`. [Código-fonte](https://github.com/microsoft/onnxruntime/tree/v1.20.1).
- **Fonemas dos 31.102 versículos** em `fonemas.bin`. Dados de pronúncia derivados da Bíblia Livre, edição Textus Receptus de fevereiro de 2018, © Diego Santos, Mario Sérgio e Marco Teles, [CC BY 3.0 BR](https://creativecommons.org/licenses/by/3.0/br/). [Origem da obra](https://sites.google.com/site/biblialivre/) e [edição do Selá](../FONTES.md). Removemos os colchetes da pronúncia, normalizamos algumas maiúsculas e dividimos trechos longos para limitar o uso de memória. O índice foi calculado na preparação da edição com o fonemizador pt-BR de eSpeak NG fornecido por [piper-tts 1.9.2](https://pypi.org/project/piper-tts/1.9.2/) e os tokens de pronúncia do [Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/tokenizer.json). Os programas de preparação e os modelos de voz Piper não são distribuídos neste diretório.

## Integridade

SHA-256 dos arquivos originais publicados no repositório da ONNX Community.

| Arquivo | SHA-256 |
| --- | --- |
| model_quantized.onnx | fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478 |
| pm_alex.bin | 0175c753f59c54e7fd5a995bedef0c5ff2fb67e0043dd3dcb2ae74ec2acbeb2a |
| pm_santa.bin | 8b012db3185778afe2e45a62cbad69db73021774fe68dda634bcc748a982eede |

## Armazenamento no aparelho

As transferências dos arquivos `.bin` partem do próprio site ao carregar o pacote de voz. Cada fragmento é conferido por tamanho e SHA-256 antes de entrar no cache. O navegador pode liberar o espaço ocupado pelo pacote. O leitor poderá optar por carregá-lo novamente.

As cinco dependências JavaScript `narrador.mjs`, `trabalho.mjs`, `arquivos.mjs`, `ort.wasm.min.mjs` e `ort-wasm-simd-threaded.mjs` devem fazer parte da instalação offline do app. O leitor precisa de HTTPS ou localhost, WebAssembly com SIMD, Web Workers de módulos, Cache Storage, DecompressionStream e memória suficiente para carregar o pacote.

## Contrato do módulo

- `await status()` indica se todos os binários esperados estão no armazenamento local. A integridade é conferida novamente em `carregar`.
- `await carregar(progresso, somenteLocal)` prepara o pacote e recebe opcionalmente uma função de progresso que aceita um inteiro de 0 a 100. Passe `true` no segundo parâmetro para impedir transferências de arquivos ausentes ou corrompidos.
- `await sintetizar(livro, capítulo, versículo, velocidade, perfil)` retorna `{samples, sampleRate}`. A onda é Float32 mono a 24 kHz. O primeiro livro usa índice 0. O primeiro capítulo e versículo usam índice 1. Os perfis disponíveis são `pm_alex` e `pm_santa`.
- `cancelarFila()` descarta os pedidos de leitura pendentes. A síntese já iniciada pode terminar. Até seis resultados recentes permanecem em memória, com limite total de 12 MiB.
- `await liberar()` interrompe o Worker e libera recursos sem apagar o cache. `await remover()` interrompe também o Worker e descarta o cache do pacote da versão atual.

A sequência de versículos precisa corresponder a `biblia.js`. Ao mudar a tradução, atualize os dados fonéticos e a versão do cache.
