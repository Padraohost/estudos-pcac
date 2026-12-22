# -*- coding: utf-8 -*-
"""Gera data/questoes.json. Questoes no estilo IDECAN (A-E), baseadas na apostila OI e em leis estaveis.
Para acrescentar questoes, edite as chamadas q(...) abaixo e rode: python tools/gerar_banco.py"""
import json, pathlib
Q = []
def q(tema, topico, enun, alts, gab, expl, fonte=""):
    Q.append(dict(tema=tema, topico=topico, enunciado=enun, alts=dict(zip("ABCDE", alts)), gab=gab, explicacao=expl, fonte=fonte))

LI="Legislação Institucional"
q(LI,"Lei 14.735/2023 — chefia","A Lei nº 14.735/2023 (Lei Orgânica Nacional das Polícias Civis) estabelece normas gerais aplicáveis a todas as polícias civis do país. Durante a elaboração da lei orgânica de determinado estado, um grupo de servidores discutiu quem pode dirigir a instituição e como se dá a escolha do dirigente.\n\nDe acordo com a referida lei, a polícia civil é dirigida por:",
 ["delegado de polícia aposentado, escolhido pelo Secretário de Segurança Pública.","delegado de polícia em atividade e da classe mais elevada, nomeado pelo governador.","qualquer integrante da carreira policial, eleito pelos pares.","oficial investigador de polícia com mais de dez anos de carreira, indicado pelo Ministério Público.","delegado de polícia de qualquer classe, nomeado pelo Secretário de Segurança Pública."],"B",
 "A polícia civil é dirigida por delegado de polícia em atividade e da classe mais elevada, nomeado pelo governador. Pegadinha clássica: delegado aposentado, qualquer classe ou nomeação pelo Secretário estão errados.","Lei 14.735/2023 (apostila OI, cap. 15.1).")
q(LI,"Lei 14.735/2023 — ingresso","Em edital de concurso para polícia civil estadual, constou, para o cargo de oficial investigador de polícia, a exigência de diploma de graduação em qualquer área. Um candidato, bacharel em Administração, questionou se poderia se inscrever.\n\nSegundo a Lei nº 14.735/2023, para o cargo de oficial investigador de polícia é exigido:",
 ["bacharelado em Direito e três anos de atividade jurídica ou policial.","diploma de ensino médio completo e curso de formação.","diploma de ensino superior completo, em nível de graduação, em qualquer área, reconhecido pelo MEC.","diploma de graduação em Segurança Pública, reconhecido pelo MEC.","pós-graduação em área criminal, reconhecida pelo MEC."],"C",
 "Para oficial investigador exige-se graduação em qualquer área reconhecida pelo MEC. A exigência de bacharelado em Direito e 3 anos de atividade jurídica ou policial é do delegado.","Lei 14.735/2023, art. 20, § 1º.")
q(LI,"Lei 14.735/2023 — cargos","A lei orgânica nacional lista os cargos que integram o quadro de servidores da polícia civil, todos com atribuições de nível superior. Considere as afirmativas a seguir.\n\nI. Delegado de polícia e oficial investigador de polícia integram o quadro.\nII. O perito oficial criminal integra o quadro se o órgão central de perícia oficial de natureza criminal estiver integrado na estrutura da polícia civil.\nIII. A lei nacional exige carteira nacional de habilitação como requisito geral de ingresso.\n\nEstá(ão) correta(s):",
 ["apenas I.","apenas III.","apenas I e II.","apenas II e III.","I, II e III."],"C",
 "I e II reproduzem o art. 19. A III é falsa: a lei nacional não exige CNH como requisito geral; a exigência, no Acre, vem de lei estadual e do edital.","Lei 14.735/2023, arts. 19 e 20.")
q(LI,"Lei 14.735/2023 — custódia","Após a lavratura de um auto de prisão em flagrante em delegacia da polícia civil, o preso permaneceu por dois dias nas dependências da unidade, sem qualquer fundamentação por parte da autoridade.\n\nA conduta está em desacordo com a Lei nº 14.735/2023, que:",
 ["autoriza a custódia provisória em prédios das polícias civis sempre que não houver vaga no sistema prisional.","veda a custódia de preso e de adolescente infrator, ainda que provisória, em prédios das polícias civis, salvo interesse fundamentado na investigação.","veda a custódia de presos apenas quando maiores de 70 anos.","permite a custódia por até trinta dias, independentemente de motivação.","veda a custódia apenas de adolescentes infratores, sendo livre a de adultos."],"B",
 "O art. 40 veda a custódia, ainda que provisória, em prédios das polícias civis, salvo interesse fundamentado na investigação. A delegacia não é carceragem.","Lei 14.735/2023, art. 40.")
q(LI,"LC 496/2025 — carreira","Em 2025, a Lei Complementar estadual nº 496 alterou a organização da carreira da Polícia Civil do Acre.\n\nSobre essa alteração, é correto afirmar que:",
 ["extinguiu o cargo de papiloscopista policial.","unificou os cargos de escrivão de polícia e de agente de polícia sob a denominação de oficial investigador de polícia.","criou o cargo de delegado-geral adjunto.","transferiu a perícia criminal para a Secretaria de Segurança.","revogou integralmente a LC 129/2004."],"B",
 "A LC 496/2025 unificou escrivão e agente sob o nome oficial investigador de polícia, mantendo direitos, deveres e regime disciplinar da LC 129/2004. A carreira passou a ter seis categorias, entre elas o papiloscopista policial.","Apostila OI, cap. 15.2 (LC 129/2004 com alterações da LC 496/2025).")
q(LI,"LC 129/2004 — estrutura","A Lei Orgânica da Polícia Civil do Acre (LC nº 129/2004) divide-se em duas grandes partes.\n\nCorresponde à segunda parte, o Livro II:",
 ["à organização e ao funcionamento da instituição, com seus órgãos superiores e de execução.","às funções institucionais básicas da Polícia Civil.","ao Estatuto dos Policiais Civis, com carreira, cargos, ingresso, direitos, deveres e regime disciplinar.","à estrutura das delegacias e dos núcleos regionais.","aos símbolos da instituição e ao Conselho Superior."],"C",
 "O Livro I trata da instituição (funções básicas e organização); o Livro II é o Estatuto dos Policiais Civis.","Apostila OI, cap. 15.2.")

CF="Direito Constitucional"
q(CF,"Art. 144 — órgãos","A Constituição Federal de 1988 dedica um capítulo à segurança pública, definida como dever do Estado, direito e responsabilidade de todos, exercida para a preservação da ordem pública e da incolumidade das pessoas e do patrimônio.\n\nNos termos do art. 144 da CF, a segurança pública é exercida por meio dos seguintes órgãos:",
 ["Polícia Federal, Polícia Rodoviária Federal, Polícia Ferroviária Federal, polícias civis, polícias militares e corpos de bombeiros militares, polícias penais federal, estaduais e distrital.","apenas Polícia Federal, polícias civis e polícias militares.","Forças Armadas, Polícia Federal e polícias civis.","Ministério Público, polícias civis e Defensoria Pública.","Polícia Federal, guardas municipais e Forças Armadas."],"A",
 "O art. 144 lista PF, PRF, PFF, polícias civis, polícias militares e corpos de bombeiros militares e polícias penais. As Forças Armadas têm capítulo próprio (art. 142).","CF, art. 144, I a VI.")
q(CF,"Art. 144, § 4º","Um policial civil foi questionado, durante palestra, sobre quem exerce as funções de polícia judiciária e a apuração de infrações penais nos estados.\n\nSegundo o art. 144, § 4º, da CF, às polícias civis, dirigidas por delegados de polícia de carreira, incumbem:",
 ["as funções de polícia judiciária e a apuração de infrações penais, exceto as militares, ressalvada a competência da União.","o policiamento ostensivo e a preservação da ordem pública.","a execução de atividades de defesa civil.","o patrulhamento ostensivo das rodovias estaduais.","a apuração das infrações penais militares."],"A",
 "Polícia civil: polícia judiciária e apuração de infrações penais, exceto as militares, ressalvada a competência da União. Policiamento ostensivo é da PM.","CF, art. 144, § 4º.")
q(CF,"Art. 37 — princípios","A Administração Pública direta e indireta de qualquer dos Poderes da União, dos estados, do Distrito Federal e dos municípios obedecerá a princípios expressos no caput do art. 37 da Constituição Federal.\n\nSão princípios expressos no caput do art. 37:",
 ["legalidade, impessoalidade, moralidade, publicidade e eficiência.","legalidade, razoabilidade, moralidade, publicidade e eficiência.","legalidade, supremacia do interesse público, moralidade, publicidade e eficiência.","legalidade, impessoalidade, motivação, publicidade e eficiência.","legalidade, finalidade, moralidade, publicidade e economicidade."],"A",
 "Memorize LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência. Razoabilidade, motivação e supremacia do interesse público são princípios implícitos ou legais.","CF, art. 37, caput.")
q(CF,"Art. 37 — acesso a cargos","Sobre o acesso a cargos, empregos e funções públicas, previsto no art. 37 da Constituição Federal, assinale a alternativa correta.",
 ["Os cargos, empregos e funções públicas são acessíveis apenas aos brasileiros natos.","A investidura em cargo ou emprego público depende de aprovação prévia em concurso público de provas ou de provas e títulos, ressalvadas as nomeações para cargo em comissão declarado em lei de livre nomeação e exoneração.","O prazo de validade do concurso público é de até cinco anos, não admitindo prorrogação.","As funções de confiança são exercidas por qualquer pessoa, independentemente de vínculo efetivo.","Os cargos em comissão destinam-se a funções de execução, não de direção, chefia e assessoramento."],"B",
 "Art. 37, II: concurso de provas ou provas e títulos, ressalvadas as nomeações para cargo em comissão. A validade é de até 2 anos, prorrogável uma vez por igual período (III). As funções de confiança são exclusivas de servidores efetivos (V).","CF, art. 37, I, II, III e V.")
q(CF,"Art. 5º — remédios","Um cidadão teve negado, sem fundamentação, o acesso a informações sobre sua própria pessoa constantes de registros de órgão público.\n\nO instrumento constitucional adequado para assegurar o conhecimento dessas informações é:",
 ["mandado de segurança coletivo.","habeas corpus.","habeas data.","ação popular.","mandado de injunção."],"C",
 "Habeas data (art. 5º, LXXII): conhecimento ou retificação de informações da própria pessoa constantes de registros de entidades governamentais ou de caráter público. Habeas corpus protege a liberdade de locomoção.","CF, art. 5º, LXXII.")
q(CF,"Art. 5º — prisão","Em uma abordagem policial, um suspeito foi preso em flagrante delito. A respeito das garantias constitucionais do preso, é correto afirmar que:",
 ["a prisão de qualquer pessoa e o local onde se encontre serão comunicados imediatamente ao juiz competente e à família do preso ou à pessoa por ele indicada.","o preso não tem direito de permanecer calado, devendo colaborar com a investigação.","ninguém será preso senão por ordem escrita e fundamentada de autoridade judiciária competente, sem nenhuma exceção.","o preso será informado de seus direitos, mas a assistência da família é facultativa e desnecessária.","a identificação do responsável pela prisão é dispensada em caso de flagrante."],"A",
 "Art. 5º, LXII: a prisão e o local serão comunicados imediatamente ao juiz e à família. O preso tem direito ao silêncio (LXIII). A ordem escrita tem exceção: flagrante delito e transgressão militar ou crime propriamente militar (LXI). O preso tem direito à identificação dos responsáveis pela prisão (LXIV).","CF, art. 5º, LXI a LXIV.")

AD="Direito Administrativo"
q(AD,"Atributos do ato","Determinado servidor público praticou ato administrativo que produziu efeitos imediatos. Considere os atributos do ato administrativo.\n\nA presunção de legitimidade, que faz o ato valer até prova em contrário, é atributo que:",
 ["impede que o ato seja questionado judicialmente.","é absoluta, não admitindo prova em contrário.","é relativa (juris tantum), admitindo prova em contrário por quem o contesta.","só existe nos atos vinculados.","só existe nos atos praticados pelo chefe do Poder Executivo."],"C",
 "A presunção de legitimidade é relativa: vale até prova em contrário, e o ônus de provar a ilegalidade é de quem contesta.","Doutrina — atributos do ato administrativo.")
q(AD,"Poderes administrativos","O poder administrativo que permite à Administração distribuir e escalonar funções de seus órgãos, ordenar e rever a atuação de seus agentes, estabelecendo relação de subordinação, é o poder:",
 ["de polícia.","regulamentar.","hierárquico.","disciplinar.","discricionário."],"C",
 "Poder hierárquico: organizar, ordenar, coordenar, controlar e corrigir a atividade dos agentes. O poder disciplinar apura infrações e aplica sanções a quem está sujeito à disciplina do órgão.","Doutrina — poderes administrativos.")
q(AD,"Acumulação de cargos","A Constituição Federal veda a acumulação remunerada de cargos públicos, ressalvados, quando houver compatibilidade de horários, os casos taxativamente previstos. Assinale a alternativa que apresenta casos de acumulação permitida.",
 ["três cargos de professor.","um cargo de professor com outro técnico ou científico, dois cargos de professor, ou dois cargos ou empregos privativos de profissionais de saúde com profissões regulamentadas.","dois cargos de natureza policial.","um cargo de delegado com um de juiz.","qualquer combinação de dois cargos, desde que haja compatibilidade de horários."],"B",
 "Art. 37, XVI: as exceções são (a) dois cargos de professor; (b) um de professor com outro técnico ou científico; (c) dois cargos ou empregos privativos de profissionais de saúde com profissões regulamentadas.","CF, art. 37, XVI.")

PE="Direito Penal"
q(PE,"Princípio da legalidade","O art. 1º do Código Penal dispõe: “Não há crime sem lei anterior que o defina. Não há pena sem prévia cominação legal.”\n\nO dispositivo consagra o princípio:",
 ["da insignificância.","da legalidade ou da reserva legal.","da lesividade.","da proporcionalidade.","da culpabilidade."],"B",
 "Nullum crimen, nulla poena sine lege: princípio da legalidade (reserva legal). Também está no art. 5º, XXXIX, da CF.","CP, art. 1º; CF, art. 5º, XXXIX.")
q(PE,"Legítima defesa","Para que se configure a legítima defesa, nos termos do art. 25 do Código Penal, é necessário que o agente, usando moderadamente dos meios necessários, repila injusta agressão, atual ou iminente, a direito seu ou de outrem.\n\nNão configura requisito da legítima defesa:",
 ["agressão injusta.","agressão atual ou iminente.","uso moderado dos meios necessários.","agressão futura e incerta.","proteção de direito próprio ou de terceiro."],"D",
 "A agressão deve ser atual ou iminente. Agressão futura e incerta não autoriza legítima defesa.","CP, art. 25.")
q(PE,"Tempo do crime","Um agente efetuou disparos em 10/03, e a vítima morreu em 20/03. Segundo a teoria adotada pelo Código Penal quanto ao tempo do crime (art. 4º), considera-se praticado o crime no momento:",
 ["do resultado, ou seja, 20/03.","da ação ou omissão, ainda que outro seja o momento do resultado, ou seja, 10/03.","da média entre a ação e o resultado.","da data em que a autoridade tomou conhecimento.","da data da denúncia."],"B",
 "O CP adota a teoria da atividade (art. 4º): considera-se praticado o crime no momento da ação ou omissão, ainda que outro seja o do resultado. Para o lugar do crime (art. 6º), adota-se a teoria da ubiquidade.","CP, art. 4º.")
q(PE,"Concurso de crimes","No concurso material de crimes, previsto no art. 69 do Código Penal, o agente, mediante mais de uma ação ou omissão, pratica dois ou mais crimes. Nesse caso, aplicam-se:",
 ["somente a pena do crime mais grave.","a pena do crime mais grave aumentada de um sexto até a metade.","cumulativamente as penas privativas de liberdade em que haja incorrido.","a pena do crime mais leve, diminuída de um terço.","apenas a pena de multa."],"C",
 "Concurso material: soma das penas (cúmulo material). No concurso formal próprio e na continuidade delitiva, aplica-se a exasperação.","CP, art. 69.")

PP="Direito Processual Penal"
q(PP,"Inquérito policial","O inquérito policial é procedimento administrativo destinado à apuração de infração penal e de sua autoria. A respeito de suas características, é correto afirmar que o inquérito policial:",
 ["é peça indispensável ao oferecimento da denúncia.","é regido pelo contraditório e pela ampla defesa plenos.","é procedimento escrito, de caráter inquisitivo e dispensável.","pode ser arquivado pela autoridade policial.","é presidido pelo Ministério Público."],"C",
 "O IP é escrito, inquisitivo e dispensável (o MP pode denunciar com outros elementos); o sigilo é relativo. A autoridade policial não pode mandar arquivar o inquérito (CPP, art. 17).","CPP, arts. 4º a 23.")
q(PP,"Prazo do inquérito","Segundo o Código de Processo Penal, estando o indiciado preso, o inquérito policial deverá terminar no prazo de:",
 ["5 dias.","10 dias, contados do dia em que se executar a ordem de prisão.","30 dias.","15 dias, prorrogáveis por mais 15.","60 dias."],"B",
 "CPP, art. 10: preso, 10 dias contados do dia da execução da ordem de prisão; solto, 30 dias, prorrogáveis. Leis especiais têm prazos próprios (confira o texto vigente antes de cobrar este tema em simulados mais avançados).","CPP, art. 10.")

TE="Legislação Penal Especial"
q(TE,"Tortura — Lei 9.455/1997","A Lei nº 9.455/1997 define os crimes de tortura. Segundo seu art. 1º, I, constitui crime de tortura constranger alguém com emprego de violência ou grave ameaça, causando-lhe sofrimento físico ou mental, com o fim de:",
 ["apenas obter informação, declaração ou confissão da vítima.","obter informação, declaração ou confissão; provocar ação ou omissão de natureza criminosa; ou em razão de discriminação racial ou religiosa.","exclusivamente aplicar castigo pessoal.","somente impedir fuga de preso.","fins estritamente políticos."],"B",
 "Art. 1º, I: (a) obter informação, declaração ou confissão; (b) provocar ação ou omissão de natureza criminosa; (c) em razão de discriminação racial ou religiosa. Há ainda a tortura-castigo (II) e as formas equiparadas.","Lei 9.455/1997, art. 1º.")
q(TE,"Tortura — efeitos da condenação","De acordo com a Lei nº 9.455/1997, a condenação por crime de tortura acarreta:",
 ["a perda do cargo, função ou emprego público e a interdição para seu exercício pelo dobro do prazo da pena aplicada.","apenas multa.","a perda do cargo apenas se a pena for superior a 8 anos.","nenhum efeito sobre o cargo público.","a suspensão do cargo por seis meses."],"A",
 "Art. 1º, § 5º: a condenação acarretará a perda do cargo, função ou emprego público e a interdição para seu exercício pelo dobro do prazo da pena aplicada.","Lei 9.455/1997, art. 1º, § 5º.")
q(TE,"Abuso de autoridade — Lei 13.869/2019","Nos termos da Lei nº 13.869/2019, os crimes de abuso de autoridade só se configuram quando o agente age com a finalidade específica de:",
 ["prejudicar outrem ou beneficiar a si mesmo ou a terceiro, ou ainda por mero capricho ou satisfação pessoal.","apenas obter vantagem econômica.","qualquer finalidade, incluindo a divergência na interpretação de lei.","somente promover perseguição política.","apenas cumprir ordem superior ilegal."],"A",
 "O art. 1º, § 1º, exige a finalidade específica: prejudicar outrem, beneficiar a si ou a terceiro, ou agir por mero capricho ou satisfação pessoal. O § 2º afasta o crime em caso de mera divergência na interpretação de lei ou na avaliação de fatos e provas.","Lei 13.869/2019, art. 1º, §§ 1º e 2º.")
q(TE,"Identificação criminal — Lei 12.037/2009","Segundo a Lei nº 12.037/2009, o civilmente identificado:",
 ["não será submetido a identificação criminal em nenhuma hipótese.","não será submetido a identificação criminal, salvo nas hipóteses previstas na lei.","será sempre submetido a identificação criminal.","somente será identificado criminalmente se for estrangeiro.","somente será identificado se maior de 60 anos."],"B",
 "Art. 1º: o civilmente identificado não será submetido a identificação criminal, salvo nos casos previstos na lei (por exemplo, documento com rasuras, indícios de falsificação, ou quando essencial às investigações, por despacho da autoridade judiciária).","Lei 12.037/2009, arts. 1º a 3º.")

PT="Língua Portuguesa"
q(PT,"Concordância verbal","Assinale a alternativa em que a concordância verbal está de acordo com a norma-padrão.",
 ["Fazem dois anos que o investigador assumiu o caso.","Houveram muitas ocorrências na madrugada.","Devem haver novas provas no processo.","Faz dois anos que o investigador assumiu o caso.","Existe muitas evidências contra o suspeito."],"D",
 "Verbos que indicam tempo decorrido (fazer) e o verbo haver no sentido de existir são impessoais: ficam na 3ª pessoa do singular (e o auxiliar de haver também: “Deve haver”). O verbo existir concorda com o sujeito: Existem muitas evidências.","Gramática normativa.")
q(PT,"Crase","Assinale a alternativa em que o uso do acento indicativo de crase é obrigatório.",
 ["O delegado referiu-se a Maria.","Vou a pé até a delegacia.","O oficial entregou o relatório à chefia.","Ele começou a falar.","Fiz referência a todas as testemunhas."],"C",
 "Entregou (a) + a chefia: preposição + artigo = à chefia. Em A, nome próprio sem artigo dispensa crase; em B, “a pé” é locução; em D, “a” antes de verbo; em E, antes de “todas” não há artigo.","Gramática normativa — crase.")
q(PT,"Pontuação","Em qual alternativa a vírgula está empregada de forma INCORRETA, segundo a norma-padrão?",
 ["O inquérito, que foi instaurado ontem, será concluído em breve.","Os policiais chegaram ao local, e isolaram a área.","Quando o delegado chegou, a perícia já havia começado.","A testemunha, segundo o relato, viu o suspeito fugir.","Maria, venha até aqui."],"B",
 "Em B, não se separa por vírgula orações coordenadas aditivas com o mesmo sujeito introduzidas por “e” (os policiais chegaram e isolaram). As demais usam a vírgula corretamente (adjetiva explicativa, adverbial anteposta, intercalação, vocativo).","Gramática normativa — pontuação.")

RL="Raciocínio Lógico"
q(RL,"Proposições","Considere a proposição composta: “Se o suspeito foi preso, então o inquérito foi instaurado.” Sabendo que essa proposição é verdadeira e que o inquérito NÃO foi instaurado, conclui-se que:",
 ["o suspeito foi preso.","o suspeito não foi preso.","o suspeito foi preso e o inquérito foi arquivado.","nada se pode concluir sobre a prisão.","o inquérito foi instaurado depois da prisão."],"B",
 "Condicional p→q verdadeira com q falso só é possível se p for falso (modus tollens): o suspeito não foi preso. O contrapositivo é equivalente: ~q → ~p.","Lógica proposicional.")
q(RL,"Negação","A negação lógica da proposição “Todos os investigadores da equipe são pós-graduados” é:",
 ["Nenhum investigador da equipe é pós-graduado.","Existe pelo menos um investigador da equipe que não é pós-graduado.","Todos os investigadores da equipe não são pós-graduados.","Alguns investigadores da equipe são pós-graduados.","Existe pelo menos um investigador da equipe que é pós-graduado."],"B",
 "A negação de “todo A é B” é “algum A não é B”. Não confunda com “nenhum A é B”, que é o contrário (e não a negação).","Lógica — quantificadores.")
q(RL,"Porcentagem","Em um órgão, 40% dos servidores são mulheres. Se 25% das mulheres e 50% dos homens possuem curso superior, qual o percentual do total de servidores que possui curso superior?",
 ["35%","37,5%","40%","42,5%","45%"],"C",
 "Mulheres com curso superior: 0,40 × 0,25 = 0,10. Homens: 0,60 × 0,50 = 0,30. Total: 0,10 + 0,30 = 0,40 = 40%.","Porcentagem.")

IN="Informática"
q(IN,"Segurança — phishing","Um servidor recebeu um e-mail que simulava ser de seu banco, solicitando a atualização de dados cadastrais por meio de um link, o qual direcionava para página falsa que capturava suas senhas. Essa técnica é conhecida como:",
 ["phishing.","sniffing.","ransomware.","backdoor.","keylogger."],"A",
 "Phishing: engenharia social para obter dados pessoais por mensagens e páginas falsas. Ransomware sequestra dados mediante resgate; sniffing intercepta tráfego; backdoor é acesso não autorizado deixado em um sistema.","Segurança da informação.")
q(IN,"Segurança — princípios","Os pilares clássicos da segurança da informação são:",
 ["confidencialidade, integridade e disponibilidade.","confidencialidade, integridade e velocidade.","autenticação, criptografia e backup.","privacidade, acessibilidade e portabilidade.","integridade, redundância e escalabilidade."],"A",
 "CID (CIA em inglês): confidencialidade, integridade e disponibilidade. Autenticidade e não repúdio costumam ser acrescentados.","Segurança da informação.")

AQ="Arquivologia"
q(AQ,"Lei 8.159/1991","Nos termos da Lei nº 8.159/1991, que dispõe sobre a política nacional de arquivos públicos e privados, consideram-se arquivos:",
 ["apenas os documentos produzidos por órgãos públicos.","os conjuntos de documentos produzidos e recebidos por órgãos públicos, instituições de caráter público e entidades privadas, em decorrência do exercício de atividades específicas, bem como por pessoa física, qualquer que seja o suporte da informação ou a natureza dos documentos.","somente documentos em papel.","apenas documentos históricos com mais de 30 anos.","apenas as coleções de documentos colecionados por pessoa física."],"B",
 "O art. 2º define arquivos como conjuntos de documentos produzidos e recebidos, em decorrência do exercício de atividades específicas, qualquer que seja o suporte. A natureza orgânica é o que os distingue de coleções.","Lei 8.159/1991, art. 2º.")
q(AQ,"Teoria das três idades","Na teoria das três idades dos arquivos, o arquivo corrente, o intermediário e o permanente se distinguem pelo valor e pela frequência de uso dos documentos. Os documentos que já cumpriram sua finalidade imediata, aguardam o cumprimento de prazos de guarda e são pouco consultados pertencem ao arquivo:",
 ["corrente.","intermediário.","permanente.","histórico exclusivamente.","setorial exclusivamente."],"B",
 "Arquivo intermediário: documentos de uso pouco frequente, aguardando eliminação ou recolhimento. Corrente: uso frequente. Permanente: valor secundário (probatório, informativo).","Arquivologia — ciclo vital.")

ES="Estatística"
q(ES,"Medidas de posição","Considere o conjunto de dados: 3, 5, 5, 7, 10. A média aritmética, a mediana e a moda desse conjunto são, respectivamente:",
 ["6, 5 e 5.","6, 7 e 5.","5, 5 e 6.","7, 5 e 6.","6, 5 e 7."],"A",
 "Média: (3+5+5+7+10)/5 = 30/5 = 6. Mediana (valor central, dados ordenados): 5. Moda (mais frequente): 5.","Estatística descritiva.")
q(ES,"Desvio padrão","Sobre a relação entre variância e desvio padrão de um conjunto de dados, é correto afirmar que o desvio padrão é:",
 ["o quadrado da variância.","a raiz quadrada da variância.","o dobro da variância.","a média dos desvios.","igual à amplitude dividida por dois."],"B",
 "Desvio padrão = √variância. A variância é expressa na unidade ao quadrado; o desvio padrão volta à unidade original dos dados.","Estatística descritiva.")

CT="Contabilidade Geral"
q(CT,"Equação patrimonial","A equação fundamental do patrimônio, na contabilidade, é expressa por:",
 ["Ativo = Passivo − Patrimônio Líquido.","Ativo = Passivo + Patrimônio Líquido.","Patrimônio Líquido = Ativo + Passivo.","Passivo = Ativo + Patrimônio Líquido.","Ativo + Passivo = Patrimônio Líquido."],"B",
 "Ativo (bens e direitos) = Passivo (obrigações) + Patrimônio Líquido (capital próprio). O PL é o residual: Ativo − Passivo.","Contabilidade geral.")
q(CT,"Regime de competência","Pelo regime de competência, as receitas e despesas são reconhecidas:",
 ["no momento do recebimento ou do pagamento em dinheiro.","no período a que se referem, independentemente do recebimento ou pagamento.","apenas no encerramento do exercício.","no momento da assinatura do contrato, em qualquer hipótese.","somente quando há emissão de nota fiscal."],"B",
 "Competência: o fato gerador define o período, não o caixa. Regime de caixa é o de recebimento e pagamento.","Contabilidade geral — princípios.")

AC="Realidade do Acre"
q(AC,"Capital do Acre","A capital do estado do Acre é:",
 ["Cruzeiro do Sul.","Rio Branco.","Sena Madureira.","Tarauacá.","Feijó."],"B",
 "A capital é Rio Branco. Cruzeiro do Sul é o segundo maior município e polo da região do Juruá.","Realidade do Acre.")

NA="Noções de Administração"
q(NA,"Funções administrativas","As quatro funções clássicas do processo administrativo são:",
 ["planejamento, organização, direção e controle.","produção, finanças, marketing e pessoal.","previsão, comando, finanças e vendas.","estratégia, tática, operação e custo.","orçamento, contabilidade, tributação e auditoria."],"A",
 "Planejar, organizar, dirigir e controlar (PODC). Fayol falava em prever, organizar, comandar, coordenar e controlar.","Teoria geral da administração.")

def ids(tema, *tops): return [i for i,x in enumerate(Q) if x["tema"]==tema and any(t in x["topico"] for t in tops)]
CARDS_RAW = [
 (LI,"Lei 14.735/2023: natureza e chefia",["Polícias civis: instituições permanentes, funções exclusivas e típicas de Estado, essenciais à justiça criminal.","Dirigidas por delegado em atividade e da classe mais elevada, nomeado pelo governador.","Integram operacionalmente o Susp (art. 2º).","Lei orgânica de cada polícia: iniciativa do governador (art. 3º)."],("chefia",)),
 (LI,"Lei 14.735/2023: cargos e ingresso",["Cargos de nível superior: delegado, oficial investigador, perito oficial criminal (se a perícia estiver na estrutura).","Oficial investigador: graduação em qualquer área reconhecida pelo MEC.","Delegado: Direito + 3 anos de atividade jurídica ou policial.","Requisitos gerais (art. 20): brasileiro, 18 anos, quite eleitoral e militar, capacidade física e mental. CNH não é requisito nacional."],("ingresso","cargos")),
 (LI,"Lei 14.735/2023: custódia e sigilo",["Art. 40: vedada custódia de preso e de adolescente infrator em prédios das polícias civis, salvo interesse fundamentado na investigação.","Art. 34: vedada a divulgação, fora da esfera policial, das técnicas de investigação e dados de cautelares judiciais."],("custódia",)),
 (LI,"LC 129/2004 e LC 496/2025",["Livro I: instituição (arts. 1º a 37). Livro II: Estatuto dos Policiais Civis.","LC 496/2025: escrivão e agente viram oficial investigador de polícia.","Carreira com seis categorias: delegado, perito criminal, perito médico-legista, oficial investigador, papiloscopista policial e auxiliar de necropsia."],("LC 129","LC 496")),
 (CF,"CF art. 144 — segurança pública",["Órgãos: PF, PRF, PFF, polícias civis, PMs e bombeiros, polícias penais.","Polícia civil: polícia judiciária e apuração de infrações penais, exceto as militares (§ 4º).","Dirigida por delegado de carreira."],("Art. 144",)),
 (CF,"CF art. 37 — administração pública",["LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência.","Concurso de provas ou provas e títulos; validade de até 2 anos, prorrogável uma vez.","Funções de confiança: só servidores efetivos. Cargo em comissão: livre nomeação e exoneração."],("Art. 37",)),
 (CF,"Remédios e prisão (art. 5º)",["Habeas corpus: liberdade de locomoção. Habeas data: informações da própria pessoa. Mandado de segurança: direito líquido e certo.","Prisão: ordem escrita e fundamentada ou flagrante.","Direito ao silêncio; comunicação imediata ao juiz e à família."],("Art. 5º",)),
 (AD,"Direito Administrativo: atributos, poderes e acumulação",["Presunção de legitimidade: relativa.","Poder hierárquico: ordenar, rever e escalonar funções.","Acumulação: dois cargos de professor; professor + técnico/científico; dois da saúde (profissões regulamentadas)."],("Atributos","Poderes","Acumulação")),
 (PE,"Direito Penal: legalidade e tempo do crime",["Art. 1º CP: não há crime sem lei anterior que o defina.","Tempo do crime: teoria da atividade (art. 4º).","Lugar do crime: teoria da ubiquidade (art. 6º)."],("legalidade","Tempo")),
 (PE,"Legítima defesa e concurso material",["Legítima defesa: agressão injusta, atual ou iminente, meios necessários, uso moderado.","Concurso material: soma das penas (art. 69)."],("Legítima","Concurso")),
 (PP,"Inquérito policial",["Escrito, inquisitivo, dispensável.","Preso: 10 dias. Solto: 30 dias (CPP, art. 10); leis especiais têm prazos próprios.","Autoridade policial não arquiva inquérito."],("Inquérito","Prazo")),
 (TE,"Tortura, abuso de autoridade e identificação criminal",["Tortura (9.455/97): constranger com violência ou grave ameaça causando sofrimento físico ou mental.","Efeito da condenação: perda do cargo e interdição pelo dobro da pena.","Abuso de autoridade (13.869/19): finalidade específica; divergência de interpretação não é crime.","Identificação criminal (12.037/09): o civilmente identificado só é identificado criminalmente nas hipóteses legais."],("Tortura","Abuso","Identificação")),
 (PT,"Português: concordância, crase e pontuação",["Fazer (tempo) e haver (existir) são impessoais.","Crase = preposição a + artigo a (ou pronomes demonstrativos).","Não se separa por vírgula orações coordenadas com “e” de mesmo sujeito."],("Concordância","Crase","Pontuação")),
 (RL,"Lógica: condicional, negações e porcentagem",["p→q é falsa só quando p é V e q é F.","Equivalência: p→q ≡ ~q→~p.","Negação de “todo A é B”: algum A não é B.","Porcentagem do total: some as partes ponderadas."],("Proposições","Negação","Porcentagem")),
 (IN,"Segurança da informação",["CID: confidencialidade, integridade, disponibilidade.","Phishing: engenharia social com páginas e mensagens falsas.","Ransomware: sequestro de dados mediante resgate."],("Segurança",)),
 (AQ,"Arquivologia: leis e idades",["Lei 8.159/1991: política nacional de arquivos públicos e privados.","Corrente (uso frequente), intermediário (aguarda destinação), permanente (valor secundário)."],("8.159","três idades")),
 (ES,"Estatística: média, mediana, moda",["Média: soma/n. Mediana: valor central. Moda: mais frequente.","Desvio padrão = √variância."],("posição","padrão")),
 (CT,"Contabilidade: patrimônio e competência",["Ativo = Passivo + PL.","Competência: reconhece pelo fato gerador, não pelo caixa."],("patrimonial","competência")),
 (AC,"Realidade do Acre e Administração",["Capital: Rio Branco; Cruzeiro do Sul é polo do Juruá.","Funções administrativas: planejar, organizar, dirigir, controlar."],("Capital","Funções")),
]
exec(open(pathlib.Path(__file__).resolve().parent/'banco_pap.py',encoding='utf-8').read())
cards=[]
for n,(tema,tit,pts,tops) in enumerate(CARDS_RAW):
    qi=ids(tema,*tops)
    if tema==AC: qi=qi+ids(NA,"Funções")
    cards.append(dict(id=f"c{n+1}", tema=tema, titulo=tit, pontos=pts, qids=[f"q{i+1:03d}" for i in qi]))
import random, re
_r = random.Random(2027)
for x in Q:
    vals = list(x["alts"].values())
    if any(re.match(r"(apenas|I,|I e|II e|somente)", v) for v in vals):
        continue  # alternativas dependem da ordem (I, II, III): nao embaralhar
    certa = x["alts"][x["gab"]]
    _r.shuffle(vals)
    x["alts"] = dict(zip("ABCDE", vals))
    x["gab"] = "ABCDE"[vals.index(certa)]
for i,x in enumerate(Q): x["id"]=f"q{i+1:03d}"
red=[
 dict(tema="O papel da investigação policial no combate à violência no Acre", comando="Redija um texto dissertativo, de 20 a 30 linhas, sobre a importância da investigação policial para a segurança pública. Aborde: (1) a função da polícia civil; (2) os desafios regionais; (3) uma proposta de melhoria."),
 dict(tema="Uso de tecnologia e proteção de dados na atividade policial", comando="Redija texto dissertativo-argumentativo, de 20 a 30 linhas, sobre os benefícios e os riscos do uso de câmeras, bancos de dados e inteligência artificial na atividade policial. Apresente proposta de equilíbrio entre eficiência e direitos fundamentais."),
 dict(tema="Crimes ambientais e a Amazônia: o papel da polícia civil", comando="Redija texto dissertativo-argumentativo, de 20 a 30 linhas, sobre o enfrentamento de crimes ambientais na região amazônica, considerando a atuação integrada dos órgãos de segurança."),
 dict(tema="Violência contra a mulher e o atendimento policial", comando="Redija texto dissertativo-argumentativo, de 20 a 30 linhas, sobre o atendimento policial a mulheres em situação de violência, destacando o acolhimento, a celeridade e a prevenção."),
 dict(tema="Sistema prisional, facções e segurança pública", comando="Redija texto dissertativo-argumentativo, de 20 a 30 linhas, sobre o impacto das facções criminosas na segurança pública e proponha ações do Estado para enfrentá-las, respeitando os direitos humanos."),
 dict(tema="Ética e probidade no serviço público policial", comando="Redija texto dissertativo-argumentativo, de 20 a 30 linhas, sobre a importância da ética, da probidade e do controle da atividade policial para a confiança da sociedade."),
]
out=dict(questoes=Q, cards=cards, redacoes=red)
p=pathlib.Path(__file__).resolve().parent.parent/"data"/"questoes.json"
p.write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding="utf-8")
print(len(Q),"questoes",len(cards),"cards", sum(1 for c in cards if not c["qids"]),"cards sem questao")
