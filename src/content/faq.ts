import { formatPrice, site } from "@/lib/site";

export const homeFaq = [
  {
    q: "A análise do currículo é mesmo gratuita?",
    a: `Sim. O diagnóstico — com seu score de contratação, a nota em cada dimensão e os problemas que estão prejudicando suas chances — é gratuito e não exige cadastro. Você só paga (${formatPrice()}, pagamento único) se quiser desbloquear o currículo reconstruído.`,
  },
  {
    q: "Como a IA sabe o que os recrutadores querem ler?",
    a: `O currículo é analisado com base em múltiplos estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam gostam de ler, conduzidos por uma equipe de cerca de ${site.research.researchers} pesquisadores da área. Esses estudos viraram uma metodologia com critérios objetivos, e a IA avalia cada linha do seu currículo com base neles.`,
  },
  {
    q: "A IA inventa experiências ou informações?",
    a: "Nunca. A IA reescreve, organiza e valoriza o que você realmente fez. Quando um número deixaria um resultado mais forte e você não informou, ela deixa um marcador como [X%] para você completar com o dado real.",
  },
  {
    q: "O currículo passa nos sistemas de triagem (ATS)?",
    a: "O currículo reconstruído usa estrutura de coluna única, títulos de seção padrão, datas consistentes e as palavras-chave da sua área — o formato que sistemas de recrutamento conseguem ler e classificar corretamente.",
  },
  {
    q: "Quais formatos de arquivo posso enviar?",
    a: "PDF, Word (DOCX), TXT ou até uma foto/print do currículo (PNG, JPG ou WEBP). Se preferir, é só colar o texto.",
  },
  {
    q: "Não tenho currículo. Consigo criar do zero?",
    a: "Sim. Você responde perguntas guiadas sobre sua trajetória — no seu jeito de falar — e a IA faz perguntas de aprofundamento para extrair conquistas e números. No fim, ela monta um currículo profissional completo.",
  },
  {
    q: "Quanto tempo leva?",
    a: "O diagnóstico costuma ficar pronto em cerca de um minuto. Depois do pagamento, o currículo reconstruído é gerado na hora, em poucos minutos, e você acompanha tudo sendo escrito em tempo real.",
  },
  {
    q: "Posso editar o currículo depois?",
    a: "Sim. Você pode ajustar qualquer texto direto na tela, baixar em PDF ou Word (.docx) quantas vezes quiser e copiar o conteúdo para formulários de vagas.",
  },
  {
    q: "Quais são as formas de pagamento?",
    a: "Pix e cartão de crédito, em ambiente seguro do Stripe. É um pagamento único — sem assinatura e sem cobrança recorrente.",
  },
  {
    q: "Meus dados ficam seguros?",
    a: `Seus dados são usados apenas para gerar sua análise e seu currículo, conforme a LGPD. Você pode excluir tudo com um clique, e análises não pagas são apagadas automaticamente em ${site.retention.unpaidDays} dias.`,
  },
] as const;
