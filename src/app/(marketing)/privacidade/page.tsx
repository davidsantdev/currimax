import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: `Como o ${site.name} coleta, usa, protege e exclui seus dados pessoais, em conformidade com a LGPD.`,
  alternates: { canonical: "/privacidade" },
};

export default function PrivacyPage() {
  const c = site.company;
  return (
    <section className="pb-24 pt-32 md:pt-40">
      <Container className="max-w-3xl">
        <h1 className="text-4xl font-semibold md:text-5xl">Política de privacidade</h1>
        <p className="mt-4 text-sm text-slate-500">Última atualização: 27 de novembro de 2026</p>
        <div className="prose-prime mt-10">
          <p>
            Esta política explica como o {site.name} (“nós”), operado por {c.legalName}, inscrita no CNPJ {c.cnpj}, trata os dados
            pessoais de quem usa o site, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
          </p>

          <h2>1. Quais dados coletamos</h2>
          <ul>
            <li>
              <strong>Conteúdo do currículo ou do perfil</strong> que você envia ou preenche: nome, contatos, experiências, formação,
              habilidades e demais informações que você decidir incluir.
            </li>
            <li>
              <strong>Informações opcionais</strong>, como o cargo desejado e a descrição de uma vaga.
            </li>
            <li>
              <strong>Dados de pagamento</strong>: processados diretamente pelo Stripe. Não recebemos nem armazenamos o número do seu
              cartão; guardamos apenas a confirmação do pagamento, o valor e o e-mail informado no checkout.
            </li>
            <li>
              <strong>Dados técnicos</strong> mínimos, como endereço IP, usados para segurança e prevenção de abuso.
            </li>
          </ul>

          <h2>2. Para que usamos</h2>
          <ul>
            <li>Gerar o diagnóstico e o currículo reconstruído que você solicitou (execução do serviço).</li>
            <li>Processar o pagamento e liberar o acesso ao conteúdo comprado.</li>
            <li>Prevenir fraudes e abusos e manter a segurança do serviço (legítimo interesse).</li>
            <li>Cumprir obrigações legais e fiscais.</li>
          </ul>
          <p>Não vendemos seus dados e não os usamos para publicidade.</p>

          <h2>3. Inteligência artificial</h2>
          <p>
            O conteúdo enviado é processado por um provedor de inteligência artificial contratado por nós, exclusivamente para produzir a
            sua análise e o seu currículo. Utilizamos o serviço sob termos comerciais que restringem o uso dos dados enviados por nós ao
            processamento da solicitação.
          </p>

          <h2>4. Com quem compartilhamos</h2>
          <ul>
            <li>
              <strong>Provedor de IA</strong>, para processar a análise e a reescrita.
            </li>
            <li>
              <strong>Stripe</strong>, para processar pagamentos (Pix e cartão).
            </li>
            <li>
              <strong>Provedores de infraestrutura</strong> (hospedagem e banco de dados).
            </li>
          </ul>
          <p>
            Alguns desses fornecedores podem processar dados fora do Brasil. Nesses casos, a transferência ocorre com as salvaguardas
            previstas na LGPD.
          </p>

          <h2>5. Por quanto tempo guardamos</h2>
          <ul>
            <li>Análises não pagas: excluídas automaticamente em até {site.retention.unpaidDays} dias.</li>
            <li>Análises pagas (currículo desbloqueado): mantidas por até {site.retention.paidDays} dias, para que você possa acessar e baixar seu currículo.</li>
            <li>Registros de pagamento: pelo prazo exigido pela legislação fiscal.</li>
          </ul>

          <h2>6. Seus direitos</h2>
          <p>
            Você pode, a qualquer momento, solicitar acesso, correção, portabilidade ou exclusão dos seus dados, além de informações sobre
            o compartilhamento. Na própria página do seu resultado existe o botão <strong>“Excluir meus dados”</strong>, que apaga a análise
            de forma definitiva. Para outros pedidos, escreva para <a href={`mailto:${c.dpoEmail}`}>{c.dpoEmail}</a>.
          </p>

          <h2>7. Acesso ao seu resultado</h2>
          <p>
            O link do seu diagnóstico é único e difícil de adivinhar — ele funciona como a chave de acesso. Não compartilhe esse link com
            quem não deve ver seu currículo. Para facilitar, guardamos no seu próprio navegador (armazenamento local) a lista das suas
            análises recentes e o rascunho do formulário “criar do zero”; você pode apagá-los limpando os dados do site no navegador.
          </p>

          <h2>8. Cookies</h2>
          <p>Não usamos cookies de publicidade ou rastreamento de terceiros.</p>

          <h2>9. Segurança</h2>
          <p>
            Adotamos medidas técnicas e organizacionais para proteger seus dados, como conexão criptografada (HTTPS), controle de acesso e
            retenção mínima.
          </p>

          <h2>10. Contato do encarregado (DPO)</h2>
          <p>
            Dúvidas ou solicitações sobre privacidade: <a href={`mailto:${c.dpoEmail}`}>{c.dpoEmail}</a>.
          </p>
        </div>
      </Container>
    </section>
  );
}
