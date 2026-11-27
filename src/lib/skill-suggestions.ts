/** Sugestões de competências por área (o usuário escolhe só o que realmente tem). */
const MAP: Array<[RegExp, string[]]> = [
  [/vend|comercial|sales|representante|consultor/i, ["Negociação", "Prospecção de clientes", "CRM", "Pós-venda", "Metas comerciais", "Atendimento consultivo", "Excel"]],
  [/marketing|social media|conte[uú]do|growth|m[ií]dia/i, ["Marketing digital", "Redes sociais", "SEO", "Google Ads", "Meta Ads", "Google Analytics", "Copywriting", "Canva"]],
  [/desenvolv|program|software|front|back|full ?stack|dev|engenheir[oa] de software/i, ["JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL", "Git", "APIs REST", "Testes automatizados"]],
  [/dados|data|bi\b|analytics|cientista/i, ["SQL", "Power BI", "Excel avançado", "Python", "Estatística", "Dashboards", "ETL"]],
  [/financ|cont[aá]bil|fiscal|controladoria|tesouraria/i, ["Excel avançado", "Conciliação bancária", "Fluxo de caixa", "Contas a pagar e receber", "DRE", "ERP (SAP/TOTVS)"]],
  [/rh|recursos humanos|recrut|people|talent|departamento pessoal/i, ["Recrutamento e seleção", "Onboarding", "Departamento pessoal", "Folha de pagamento", "Indicadores de RH", "eSocial"]],
  [/atendimento|suporte|customer|sac|recep[çc]/i, ["Atendimento ao cliente", "Resolução de problemas", "CRM", "Comunicação", "Pacote Office", "Atendimento omnichannel"]],
  [/administr|assistente|auxiliar|escrit[oó]rio|secret[aá]ri/i, ["Pacote Office", "Excel", "Rotinas administrativas", "Controle de documentos", "Gestão de agenda", "ERP"]],
  [/log[ií]stic|estoque|almoxarif|supply|compras|expedi/i, ["Controle de estoque", "Inventário", "WMS", "Recebimento e expedição", "Negociação com fornecedores", "Excel"]],
  [/enferm|sa[uú]de|cl[ií]nic|hospital|t[ée]cnic[oa] de enfermagem/i, ["Protocolos assistenciais", "Prontuário eletrônico", "Segurança do paciente", "Administração de medicamentos", "Humanização"]],
  [/design|ux|ui|gr[aá]fico/i, ["Figma", "UX Research", "Prototipação", "Design System", "Adobe Photoshop", "Adobe Illustrator"]],
  [/professor|educa|pedagog|ensino/i, ["Planejamento de aulas", "Metodologias ativas", "Avaliação de aprendizagem", "Gestão de sala de aula", "Google Classroom"]],
];

export function skillSuggestions(role: string): string[] {
  for (const [re, list] of MAP) if (re.test(role)) return list;
  return ["Pacote Office", "Comunicação", "Organização", "Excel", "Atendimento ao cliente", "Resolução de problemas"];
}
