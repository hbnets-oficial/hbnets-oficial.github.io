# Revisão de streaming solicitada em 4 de novembro de 2026

Fonte da revisão: quatro capturas do email de aprovação PlayHub de 3 de novembro de 2026, fornecidas pelo usuário. As capturas e os arquivos baixados estão preservados localmente em `materiais-oficiais/2026-11-04/`. Essa pasta não integra o pacote público. O manifesto `streaming-assets-20261104.json` registra os arquivos efetivamente usados no Site e suas fontes.

## Atendimento aos pontos do email

| Solicitação | Aplicação |
| --- | --- |
| Aprovação da parceria SKY+ com Amazon Prime pausada | Não criar comunicação da parceria nem acrescentar artes SKY+. Retirado o carrossel Prime de catálogo externo. A observação trata da aprovação de materiais, não confirma suspensão comercial do serviço Prime Video; a opção já contratada no combo foi preservada. |
| KVs não podem servir de fundo escurecido | Removidas as colagens de HBO Max, Disney+, Globoplay, Apple TV, Prime e Watch. As ofertas usam fundo sólido e as artes oficiais ficam ao lado, sem filtros, recortes ou sobreposição de textos do provedor. |
| Dona Beja e A Casa do Dragão precisam das informações completas | Substituídas as capas externas pelos KVs originais de lançamento e continuidade do Box oficial, com título, marca, disponibilidade e linha legal presentes na imagem. |
| Não duplicar a linha legal já existente nas artes HBO | Removido o copyright adicional do carrossel e da página individual. A linha existente em cada arquivo original permanece intacta. |
| Disney+ precisa de fundo sóbrio e KV integral de Grey’s Anatomy | Fundo sólido; KV completo de Grey’s Anatomy da biblioteca Disney indicada pelo usuário. Sem alterar a imagem ou sobrepor a oferta. |
| Capas Disney precisam vir das artes autorizadas | Removidas Moana 2 e Divertida Mente 2 extraídas de catálogo público. Usados Grey’s Anatomy, Tudo É Justo e Percy Jackson, originais da pasta de conteúdos oficiais. |
| Remover colagens de fundo do Globoplay | Fundo sólido; retirada a coleção externa do carrossel. O acervo consultado só disponibilizou modelo com LOGOTIPO, velocidade e preço de exemplo; ele foi salvo para referência, sem publicar seus valores ou recortar a arte. |
| Usar “o Globoplay” | Corrigido o gênero nos textos, inclusive “Explore a Globoplay” deixou de existir. A ressalva de publicidade do plano Premium foi mantida, pois não é a linha legal redundante da HBO. |
| Confirmar origem das imagens de Globoplay e Apple TV | Retiradas as capas externas. Os modelos mensais oficiais desses serviços contêm ofertas genéricas, por isso não foram publicados como KVs finais. As páginas mantêm identidade, orientação de acesso e a oferta real da HBnets. |
| Remover colagens de fundo do Apple TV | Fundo sólido; nenhuma imagem do catálogo público permanece em exibição. |

## Pedidos adicionais do usuário

* **HBO Max:** aplicado o arquivo branco plano da pasta PURE WHITE do manual oficial. Não foi utilizado o arquivo `HBO Max_Logo_Final.png`, que também é metalizado. O SVG branco é exibido sobre preto na interface e substitui as variantes antigas em menus, home, formulário, guia e páginas individuais.
* **Watch TV:** acesso autorizado ao portal de parceiros por HTTP, sem navegador. Os materiais da área Marketing apontam para as pastas oficiais do Google Drive. Substituídos Watch com BR e o antigo lockup Streaming by Watch pelos arquivos oficiais sem BR. Nenhum elemento da marca foi redesenhado; os originais permanecem salvos.
* **Espaço dos logos Watch:** os derivados web preservam os pixels ou caminhos e cores originais. O viewport remove somente canvas transparente excedente, conservando margem livre; os SVGs Streaming by Watch perdem apenas metadados do Illustrator. As fontes e as transformações estão descritas no manifesto.
* **Páginas individuais:** as sete páginas ativas compartilham tipografia, espaçamentos, botões roxos, seções claras de informação e oferta contextualizada no combo. Há navegação para o guia de acesso e para o combo da velocidade anunciada. As galerias mostram artes inteiras, sem mockups, rotações ou sobreposição de informação do provedor.
* **UNIVERSAL+:** nome em maiúsculas, identidade principal completa na comunicação maior e KVs provenientes do banco PlayHub. Acrescentada apresentação na página geral, pois o serviço já faz parte do seletor e possui página individual.
* **Tutoriais:** o HBO exibe a variante metalizada; o Globoplay termina oferecendo Padrão com Anúncios, diferente do Premium anunciado. Retirada a exibição e a entrega desses dois vídeos e posters no pacote. Os passos escritos, opções de ajuda e links das lojas foram preservados, sem referências a um vídeo removido. Os tutoriais existentes de Apple TV, Disney+ e UNIVERSAL+ foram preservados: são instruções de acesso, não novos KVs promocionais. Não foi atribuída a eles uma nova aprovação externa.
* **Hero geral:** a montagem de TV e cenas sem origem confirmada foi retirada da página de streaming. A cena genérica de família da home foi preservada: não contém KV nem marca identificável nos quadros inspecionados.
* **Histórico:** as mídias antigas ficam no repositório para rastreabilidade, mas o build deixa de incluí-las na saída pública. Os originais oficiais e as capturas do email ficam no acervo local.

## Fontes acessadas e salvas

* Drive geral PlayHub fornecido pelo usuário: catálogo de ícones, guias UNIVERSAL+, KVs de séries e filmes, modelos mensais de Apple TV, Globoplay, HBO e UNIVERSAL+.
* HBO Max 2026 no Box: seis KVs completos. Manual de marca no Box: guia de parceiros, linha legal e variantes de logo.
* Biblioteca Disney fornecida pelo usuário: guia rápido e KVs completos, nas versões de disponibilidade.
* Portal Marketing PlayHub: diretórios e orientações. O formulário de solicitação de arte foi consultado, mas não foi preenchido nem enviado.
* Portal de parceiros Watch, em acesso autorizado pelo usuário: coleções Watch TV e Streaming by Watch TV. As pastas de SVG Watch e guia de uso Streaming estavam vazias na consulta; não foram atribuídas regras a um manual inexistente.

Nenhuma senha, token ou cookie de acesso foi gravado no repositório ou no manifesto. Não houve envio de email nem formulário de aprovação.

## Validação e limites

A conferência técnica verifica as páginas geradas, referências de mídia, origem e integridade dos KVs, nomes das marcas, destinos dos combos, identidades antigas excluídas do pacote e regras responsivas. Não foi aberto nem controlado navegador no computador do usuário, conforme sua instrução; esta entrega não inclui uma nova inspeção renderizada das páginas.

Os arquivos oficiais não equivalem à aprovação externa da composição final. O usuário autorizou publicar as correções ao concluir. A avaliação da PlayHub e das programadoras permanece uma etapa externa: este relatório não certifica aprovação comercial ou jurídica.

## Resultado das verificações desta entrega

Build concluído e diff sem erros. A checagem direcionada percorreu 29 páginas geradas, as sete páginas individuais, três carrosséis e 32 aplicações de imagens oficiais. Foram conferidos os hashes dos 18 novos recursos e a igualdade integral dos 13 KVs com os originais baixados. Também foram validados os destinos dos combos e guias, a ausência dos recursos antigos no pacote, a estrutura HTML das sete páginas e a sintaxe dos novos SVGs. Nenhum navegador foi iniciado.

## Ajustes visuais posteriores solicitados pelo usuário

O usuário forneceu novos acervos específicos de Globoplay e Apple TV e pediu a inspeção de todas as imagens antes da seleção. Foram enumeradas recursivamente 721 entradas de imagem do Globoplay e 299 do Apple TV. As 1.017 imagens válidas foram examinadas por prévias visuais, agrupando apenas duplicatas exatas, em 26 painéis e uma imagem complementar. Duas entradas estavam vazias e uma era um arquivo auxiliar do macOS, sem imagem. O inventário completo e os painéis foram preservados na pasta local de materiais; `streaming-image-selection-20261104.json` registra a cobertura da inspeção.

Após essa inspeção, os 12 originais finalistas foram abertos individualmente. Foram selecionadas seis artes completas para cada carrossel. Globoplay: Vermelho Sangue, Emergência 53, Jogada de Risco, Quem Ama Cuida, Coração Acelerado e Voepass 2283. Apple TV: F1 O Filme, Ruptura, Monarch: Legado de Monstros, Ted Lasso, Snoopy Apresenta: Um Musical de Verão e Entre Montanhas. Os dois carrosséis ficam logo abaixo das ofertas, que seguem a apresentação centralizada das seções com carrossel. Prime Video e Watch TV mantêm informações à esquerda e logo grande à direita.

As novas imagens foram preparadas para a web com a composição integral e a proporção original, limitando a largura a 1.920 pixels, sem cortes, filtros, recoloração, sobreposição nem reposicionamento. A codificação WebP é sem perdas em relação à referência redimensionada. Cada arquivo foi reaberto para comparar todos os pixels RGBA e o perfil de cor com a referência. O manifesto registra dimensões, hashes dos originais, hashes publicados e os hashes dos pixels. Os arquivos originais permanecem salvos sem alterações. Os 13 KVs anteriores continuam com seus bytes originais.

Foram consultados o guia rápido e o manual fornecidos no acervo Apple TV. O título “Assista no Apple TV” contextualiza o serviço e as artes ficam em área própria, sem mockups nem informação da oferta sobre as imagens. A comunicação preserva o artigo masculino, os nomes e os logos das peças. A consulta ao material não representa aprovação externa da composição do Site. Não foi enviado email de aprovação nem alegada aprovação das marcas. O movimento contínuo, a preferência por movimento reduzido e a ausência de links nas imagens foram preservados.

Para organizar os aplicativos sem acrescentar artes sem origem validada, o usuário autorizou alternar seções com e sem carrossel. A ordem ficou Prime Video, HBO Max, Globoplay, Disney+, Apple TV, UNIVERSAL+ e Watch TV. Os três carrosséis oficiais foram preservados imediatamente abaixo das ofertas correspondentes. Nas outras quatro seções, as informações ficam à esquerda e o logo existente foi movido para a direita em tamanho maior, sem efeitos nem moldura; em telas pequenas o logo fica acima da oferta. Não foram reaplicados os modelos com preços de exemplo nem artes externas de catálogo.

Na preferência final, o usuário solicitou remover todos os sete visuais laterais e centralizar os elementos das ofertas. Logo, título, descrição, velocidade, preço e botão ficam em uma única coluna centralizada. Os carrosséis oficiais permanecem disponíveis e sem links nas imagens.

O usuário rejeitou a estrutura compacta. O conteúdo das sete ofertas foi restaurado exatamente a partir da versão anterior à reformulação, mantendo logo, headline, descrição, preço e botão na coluna esquerda. Somente a coluna direita recebeu os três KVs oficiais e quatro composições estáticas de TV com os logos já utilizados no projeto. Não há preço, botão adicional nem interface de catálogo simulada nessas composições. As imagens continuam sem links de abertura em nova guia.

Após aprovar a combinação proposta, o usuário solicitou preencher melhor a página geral: HBO Max, Disney+ e UNIVERSAL+ passam a apresentar um KV oficial completo ao lado da oferta. Prime Video, Globoplay, Apple TV e Watch TV usam cards horizontais compactos, com apresentação à esquerda e contratação à direita. Foram reduzidos os espaços verticais e removidos os links das artes nas páginas de streaming, inclusive nos carrosséis, para não abrir novas guias ao clicar nas imagens. As imagens oficiais seguem intactas e o movimento dos carrosséis foi preservado.

Na revisão seguinte, o usuário pediu retirar as quatro fotografias laterais recém adicionadas. Elas foram removidas da apresentação geral e das páginas individuais correspondentes, mantendo os arquivos de origem salvos. Também foram removidas as linhas divisórias das ofertas, preenchidos os cantos transparentes do ícone UNIVERSAL+ com o amarelo da própria arte e padronizadas as linhas dos logos, títulos e descrições nos três cards de canais Watch. O vídeo do hero e os KVs oficiais dos carrosséis foram preservados.

Em 4 de novembro o usuário solicitou restaurar o vídeo original do hero de TV e Streaming, retirar o KV à direita da oferta HBO para receber futuramente outro vídeo, manter o movimento dos carrosséis durante hover e substituir os cards informativos laterais por fotografias originais geradas. Essas preferências posteriores substituem os pontos correspondentes da apresentação acima, sem representar aprovação externa de marca. O vídeo do hero foi restaurado por pedido explícito, não declarado como proveniente dos drives. As quatro cenas geradas são materiais próprios de ambientação, sem marcas, interfaces ou cenas de obras existentes; os carrosséis continuam usando apenas os KVs oficiais. O roteiro detalhado para geração do futuro vídeo está em docs/prompts/video-sala-hbo-gemini.txt. Os três cards Watch foram simplificados em foto superior e conteúdo claro, sem recorte diagonal. O logo Streaming by Watch mantém a proporção e passa a ocupar largura equivalente à do Premiere.


## Atualização de SKY+ com Amazon Prime

Em 4 de novembro, após a revisão anterior, o usuário forneceu três assinaturas conjuntas e determinou que a oferta seja apresentada como SKY+ com Amazon Prime, sempre com as duas marcas juntas. Essa orientação posterior substitui a apresentação anterior de Prime Video isolado. As três imagens fornecidas foram preservadas integralmente: versão compacta em menus, cards e formulário, branca nas seções escuras e colorida na página individual. O nome também foi atualizado na escolha e no resumo do formulário. As instruções de instalação continuam identificando o aplicativo real, Prime Video, dentro do benefício conjunto. URLs e destinos de contratação foram preservados.

Por solicitação expressa de pesquisa, seis artes completas foram obtidas nas páginas oficiais brasileiras do Prime Video: Fallout, The Boys, Reacher, O Senhor dos Anéis: Os Anéis de Poder, Gen V e Cangaço Novo. As fontes e hashes estão em streaming-assets-20261104.json. Os originais estão salvos em materiais-oficiais/2026-11-04/prime-originais. Foram conferidas visualmente as seis artes e preparadas versões WebP proporcionais de 1200 por 900 pixels, sem cortes, filtros, sobreposições ou edição do conteúdo; a codificação é sem perdas em relação à referência redimensionada e os pixels foram comparados.

O carrossel foi inserido abaixo da oferta na página geral e na página individual. Reutiliza o movimento contínuo existente, sem pausa no hover, sem links nas imagens e com suporte a movimento reduzido. A oferta geral segue centralizada, no padrão das outras seções com carrossel. A obtenção em fonte oficial e a orientação do usuário não representam uma nova aprovação externa da composição pelas marcas. Nenhuma mensagem foi enviada para aprovação. A verificação técnica não utiliza navegador, conforme preferência do usuário.
