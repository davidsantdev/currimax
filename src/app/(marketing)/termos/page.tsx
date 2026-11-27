import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: `Condições de uso do ${site.name}: diagnóstico gratuito, compra do currículo reconstruído, responsabilidades e direitos.`,
  alternates: { canonical: "/termos" },
};

export default function TermsPage() {
  const c = site.company;
  return (
    <section className="pb-24 pt-32 md:pt-40">
      <Container className="max-w-3xl">
        <h1 className="text-4xl font-semibold md:text-5xl">Termos de uso</h1>
        <p className="mt-4 text-sm text-slate-500">Última atualização: 27 de novembro de 2026</p>
        <div className="prose-prime mt-10">
          <p>
            Estes termos regulam o uso do {site.name}, operado por {c.legalName} (CNPJ {c.cnpj}), com sede em {c.city}. Ao usar o site,
            você concorda com estas condições.
          </p>

          <h2>1. O serviço</h2>
          <p>
            O {site.name} analisa currículos e perfis profissionais com inteligência artificial, com base em uma metodologia construída a
            partir de estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam gostam de ler. O serviço oferece:
          </p>
          <ul>
            <li>
              <strong>Diagnóstico gratuito</strong>: score de contratação, notas por dimensão e lista de problemas encontrados.
            </li>
            <li>
              <strong>Currículo reconstruído (pago)</strong>: currículo reescrito, relatório de melhorias, PDF e textos para o LinkedIn,
              liberados após a confirmação do pagamento de {formatPrice()} (pagamento único).
            </li>
          </ul>

          <h2>2. Suas responsabilidades</h2>
          <ul>
            <li>Enviar apenas informações verdadeiras e que você tem o direito de usar.</li>
            <li>Revisar o currículo gerado antes de usá-lo e completar os campos marcados com colchetes, como [X%], com dados reais.</li>
            <li>Não usar o serviço para fins ilegais, para enviar conteúdo de terceiros sem autorização ou para tentar burlar o sistema.</li>
          </ul>

          <h2>3. Sobre o conteúdo gerado</h2>
          <p>
            A IA é instruída a nunca inventar informações e a reescrever apenas o que você forneceu. Ainda assim, você é responsável pela
            veracidade do currículo que enviar a empresas. O score e as recomendações são estimativas baseadas na nossa metodologia e não
            garantem entrevistas ou contratação, que dependem de fatores fora do nosso controle.
          </p>

          <h2>4. Pagamento e acesso</h2>
          <p>
            O pagamento é processado pelo Stripe, por Pix ou cartão. O acesso ao currículo é liberado assim que o pagamento é confirmado e
            fica disponível pelo link da sua análise durante o prazo de retenção informado na Política de privacidade.
          </p>

          <h2>5. Direito de arrependimento e reembolso</h2>
          <p>
            Nos termos do Código de Defesa do Consumidor, você pode solicitar o cancelamento em até 7 dias após a compra pelo e-mail{" "}
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>. Se houver falha técnica que impeça a entrega do currículo,
            o valor será integralmente reembolsado.
          </p>

          <h2>6. Propriedade intelectual</h2>
          <p>
            O currículo gerado a partir das suas informações é seu e pode ser usado livremente. A marca, o site, a metodologia e os
            materiais do {site.name} são protegidos e não podem ser copiados sem autorização.
          </p>

          <h2>7. Disponibilidade</h2>
          <p>
            Trabalhamos para manter o serviço disponível, mas podem ocorrer interrupções para manutenção ou por falhas de fornecedores.
          </p>

          <h2>8. Privacidade</h2>
          <p>
            O tratamento dos seus dados segue a nossa <Link href="/privacidade">Política de privacidade</Link>.
          </p>

          <h2>9. Alterações e foro</h2>
          <p>
            Podemos atualizar estes termos; a versão vigente estará sempre nesta página. Fica eleito o foro do domicílio do consumidor
            para dirimir eventuais controvérsias.
          </p>

          <h2>10. Contato</h2>
          <p>
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          </p>
        </div>
      </Container>
    </section>
  );
}
