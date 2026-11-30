import { beforeEach, describe, expect, it } from "vitest";
import {
  isCertificateStandalone,
  leaveCertificateStandalone,
  parseCertificateUrl,
  resetCertificateUrlKey,
  writeCertificateUrl,
  type CertificateUrlState,
} from "./certificateUrl";

const base: CertificateUrlState = {
  phase: "pick",
  certificateId: "cert-1",
  count: 1,
  recipientName: "Анна",
  promoCode: "",
  lastName: "",
  firstName: "",
  phone: "",
  email: "",
  messenger: "",
  termsAccepted: false,
  format: null,
};

beforeEach(() => {
  resetCertificateUrlKey();
  window.history.replaceState({}, "", "/?bk_step=category");
});

describe("parseCertificateUrl", () => {
  it("restores the buyer step and entered fields", () => {
    expect(
      parseCertificateUrl(
        "?bk_step=category&bk_cert=buyer&bk_cid=cert-1&bk_ccount=2&bk_cto=Анна&bk_cpromo=LES&bk_clast=Иванов&bk_cfirst=Иван&bk_cphone=%2B7%20(900)%20123-45-67&bk_cemail=ivan%40mail.ru&bk_cmsg=telegram&bk_cterms=1"
      )
    ).toMatchObject({
      phase: "buyer",
      certificateId: "cert-1",
      count: 2,
      recipientName: "Анна",
      promoCode: "LES",
      lastName: "Иванов",
      firstName: "Иван",
      phone: "+7 (900) 123-45-67",
      email: "ivan@mail.ru",
      messenger: "telegram",
      termsAccepted: true,
    });
  });

  it("opens the certificate step from the standalone link", () => {
    expect(isCertificateStandalone("?cert_only")).toBe(true);
    expect(parseCertificateUrl("?cert_only")).toMatchObject({
      phase: "pick",
      certificateId: null,
      format: "electronic",
    });
  });

  it("opens the pick step when the buyer link has no certificate", () => {
    expect(parseCertificateUrl("?bk_cert=buyer")).toMatchObject({
      phase: "pick",
      certificateId: null,
      format: "electronic",
    });
  });
});

describe("writeCertificateUrl", () => {
  it("keeps the standalone flag without an equals sign", () => {
    window.history.replaceState({}, "", "/?cert_only");
    writeCertificateUrl({
      ...base,
      phase: "pick",
      certificateId: null,
      recipientName: "",
      format: "electronic",
    });

    expect(window.location.search).toContain("cert_only");
    expect(window.location.search).not.toContain("cert_only=");
    expect(isCertificateStandalone()).toBe(true);
  });

  it("drops the standalone flag when leaving for the widget home step", () => {
    window.history.replaceState(
      {},
      "",
      "/?cert_only&bk_cert=pick&bk_cformat=electronic"
    );

    leaveCertificateStandalone();

    expect(window.location.search).not.toContain("cert_only");
    expect(window.location.search).not.toContain("bk_cert");
    expect(isCertificateStandalone()).toBe(false);
    expect(parseCertificateUrl()).toMatchObject({ phase: null });
  });

  it("pushes a new entry when the certificate screen changes and keeps booking params", () => {
    writeCertificateUrl(base);

    const push = window.history.pushState.bind(window.history);
    let pushed = 0;
    window.history.pushState = ((...args: Parameters<History["pushState"]>) => {
      pushed += 1;
      return push(...args);
    }) as History["pushState"];

    writeCertificateUrl({
      ...base,
      phase: "buyer",
      count: 2,
      promoCode: "LES",
      lastName: "Иванов",
      firstName: "Иван",
      phone: "+7 (900) 123-45-67",
      email: "ivan@mail.ru",
      messenger: "max",
      termsAccepted: true,
    });

    expect(pushed).toBe(1);
    expect(window.location.search).toContain("bk_step=category");
    expect(window.location.search).toContain("bk_cert=buyer");
    expect(window.location.search).toContain("bk_cid=cert-1");
    expect(window.location.search).toContain("bk_ccount=2");
    expect(window.location.search).toContain("bk_cmsg=max");
    expect(window.location.search).toContain("bk_cterms=1");
    expect(parseCertificateUrl().recipientName).toBe("Анна");
    expect(parseCertificateUrl().email).toBe("ivan@mail.ru");
  });
});
