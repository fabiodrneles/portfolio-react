/* eslint-disable no-undef */
// ORCID do autor (specs/015): home, rodapé, assinatura dos artigos e JSON-LD.

const baseUrl = Cypress.config("baseUrl") || "https://portfolio-react-nine-red.vercel.app";
const ORCID = "https://orcid.org/0009-0000-4820-5265";
const ARTICLE = "/blog/teorema-do-piso-de-liquidez";
const PREFIXES = ["", "/en", "/fr"];

const parseJsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));

describe("ORCID do autor", () => {
  beforeEach(() => cy.setCookie("lang", "pt"));

  PREFIXES.forEach((prefix) => {
    it(`home e rodapé ligam ao ORCID: ${prefix || "/"}`, () => {
      cy.visit(`${baseUrl}${prefix}/`);
      cy.get(`.hero a[href='${ORCID}']`).should("have.attr", "aria-label", "ORCID iD 0009-0000-4820-5265");
      cy.get(`footer a[href='${ORCID}']`).should("have.length", 1);
    });

    it(`o artigo assina com o endereço ORCID completo: ${prefix || "/"}`, () => {
      cy.visit(`${baseUrl}${prefix}${ARTICLE}`);
      cy.get(".blog-post__byline").should("contain", "Fabio Dorneles");
      cy.get(`.blog-post__byline a[href='${ORCID}']`).should("contain", ORCID).and("be.visible");
    });
  });

  it("o Person publica o ORCID em sameAs e identifier", () => {
    cy.request(`${baseUrl}/`).its("body").then((html) => {
      const person = parseJsonLd(html).find((i) => i["@type"] === "Person");
      expect(person.sameAs).to.include(ORCID);
      expect(person.identifier).to.deep.eq({ "@type": "PropertyValue", propertyID: "ORCID", value: "0009-0000-4820-5265" });
    });
  });
});
