---
title: Terms of Service
description: The terms that apply when you use monoscope Cloud, the monoscope website and related services from Past 3 technologies UG.
date: 2022-08-21
updatedDate: 2026-12-04
---

```=html
<section class="mt-8 sm:mt-32 px-3">
  <div class="max-w-8xl w-full space-y-6">
    <span class="inline-block text-textWeak uppercase tracking-wide text-xs font-semibold">Legal</span>
    <h1 class="text-[2.5rem] font-normal leading-tight">Terms of Service</h1>
    <p class="text-lg text-textWeak">
      Last Updated: December 4, 2026
    </p>
  </div>
</section>

<section class="py-12 px-3">
  <div class="max-w-8xl w-full prose prose-lg">
```

These Terms of Service ("Terms") are an agreement between you and Past 3 technologies UG, Grüntaler Str. 18, 13357 Berlin, Germany ("monoscope", "we", "us" or "our"). They apply when you use the hosted monoscope platform at [app.monoscope.tech](https://app.monoscope.tech), our APIs, SDKs, CLI and agents when connected to it, and the website [monoscope.tech](https://monoscope.tech) (together, the "Service").

If you accept these Terms for a company or other organization, you confirm that you can bind it, and "you" means that organization. If you do not agree to these Terms, do not use the Service.

---

**Table of Contents**

1. [Your Account](#your-account)
2. [Plans, Usage and Billing](#plans-usage-and-billing)
3. [Your Data](#your-data)
4. [Acceptable Use](#acceptable-use)
5. [AI Features](#ai-features)
6. [Third-Party Services and Integrations](#third-party-services-and-integrations)
7. [Open Source and Self-Hosting](#open-source-and-self-hosting)
8. [Our Intellectual Property](#our-intellectual-property)
9. [Availability, Support and Changes](#availability-support-and-changes)
10. [Confidentiality](#confidentiality)
11. [Suspension and Termination](#suspension-and-termination)
12. [Warranties and Disclaimers](#warranties-and-disclaimers)
13. [Limitation of Liability](#limitation-of-liability)
14. [Indemnification](#indemnification)
15. [Governing Law and Disputes](#governing-law-and-disputes)
16. [Changes to These Terms](#changes-to-these-terms)
17. [General](#general)
18. [Contact Us](#contact-us)

---

## Your Account

- You must be at least 16 years old and able to enter a binding contract to use the Service.
- The Service is built for businesses and developers. If you use it as a consumer, mandatory consumer protection laws in your country still apply.
- Give accurate account information and keep it current.
- You are responsible for everything that happens under your account and your API keys. Keep credentials secret, rotate keys you think are exposed, and tell us at [hello@monoscope.tech](mailto:hello@monoscope.tech) if you suspect unauthorized access.
- You decide who joins your projects and what they can do. Team members you invite must follow these Terms.

---

## Plans, Usage and Billing

**Free plan.** The free plan includes up to 10,000 events a day. Past that limit, monoscope keeps a sample for the rest of the day instead of every event. We may change free plan limits with notice.

**Paid plans.** Paid plans are billed monthly in advance for the base price, and in arrears for usage above the included amounts, at the prices on our [pricing page](/pricing/) or in your order form. Some features, such as AI usage, are billed separately at the prices shown in the app.

**Payments.** Payments are processed by our payment provider, Lemon Squeezy, which may act as the reseller of record and charge applicable taxes (such as VAT or sales tax) on our behalf. We do not store full card numbers.

**Renewal and cancellation.** Paid plans renew automatically each billing period until you cancel. You can cancel or downgrade at any time in the app; the change takes effect at the end of the current billing period.

**Refunds.** Our [refund policy](/refund-policy/) applies. A refund moves your account to the free plan.

**Price changes.** We will give you at least 30 days' notice by email before a price increase applies to your plan.

**Late payment.** If a payment fails and is not fixed within 14 days of our notice, we may downgrade your account to the free plan or suspend it.

---

## Your Data

**Ownership.** You own the logs, traces, metrics, request and response data, session replays and other data you or your applications send to the Service ("Customer Data"). We claim no ownership of it.

**Our use.** You give us a limited licence to host, process, transmit and display Customer Data only to provide, secure and support the Service for you, and as described in our [Privacy Policy](/privacy-policy/). We do not sell Customer Data or use it for advertising.

**Your responsibilities.** You are responsible for Customer Data and for having the rights, notices and consents needed to send it to us. Use the redaction and filtering controls to keep data you do not want stored, such as passwords, payment card data or health data, out of the Service. Do not send us data that requires special certification we do not hold, such as PCI DSS cardholder data or HIPAA protected health information, unless we agree to it in writing.

**Personal data.** For personal data in Customer Data, you are the controller and we are your processor. Our Data Processing Agreement (DPA) applies to that processing; email us to sign one.

**Retention and export.** Customer Data is kept for the retention period of your plan. You can export it during your subscription. With your own S3 bucket, data written to that bucket stays in your account and under your control.

**Aggregated data.** We may use aggregated, de-identified usage metrics, such as event volumes and feature usage, to run and improve the Service. These never identify you, your end users or the content of your Customer Data.

**Feedback.** If you send us ideas or feedback, we may use them without any obligation to you.

---

## Acceptable Use

You must not:

- Use the Service for anything illegal, or to store or transmit malware or content that infringes someone else's rights.
- Probe, scan or test the vulnerability of the Service without our written permission. To report a security issue, email [hello@monoscope.tech](mailto:hello@monoscope.tech).
- Interfere with the Service or other customers, or try to get around usage limits, billing or access controls.
- Access the Service through automated means other than our APIs, SDKs, CLI and documented integrations.
- Resell or offer the hosted Service to third parties as your own service without a written agreement with us.
- Use the Service to build a competing product by copying its features, design or non-public parts.

---

## AI Features

The Service includes optional AI features, such as investigating incidents, summarizing issues, writing queries and proposing code changes or pull requests.

- AI output can be wrong or incomplete. Review it before you rely on it, merge it or act on it in production. You are responsible for changes you accept.
- To produce output, the Service sends the relevant Customer Data and context to the AI model providers we use as sub-processors.
- We do not use your Customer Data to train AI models.
- When you connect a repository or other tool, the AI features act only with the permissions you grant, and you can revoke them at any time.

---

## Third-Party Services and Integrations

The Service can connect to third-party services such as GitHub, Slack, email providers, cloud storage and on-call tools. Your use of them is governed by their own terms. We are not responsible for third-party services, and when you enable an integration you allow us to exchange data with it as needed to make it work.

---

## Open Source and Self-Hosting

The monoscope Community Edition and our SDKs are open source. Their use, copying and modification are governed by their own licences (for the Community Edition, AGPL-3.0), not by these Terms. These Terms apply to the hosted Service and to paid support or enterprise features we provide for self-hosted installations, unless a separate written agreement says otherwise.

---

## Our Intellectual Property

Apart from open-source components under their own licences, we own the Service, including its software, design and documentation. We give you a non-exclusive, non-transferable right to use the Service during your subscription, under these Terms. The monoscope name and logo are our trademarks; do not use them in a way that suggests we endorse you.

---

## Availability, Support and Changes

We work to keep the Service available and fast, and we announce planned maintenance in advance where we can. Unless you have a written service level agreement (SLA) with us, we do not guarantee a specific uptime.

We improve the Service continuously and may add, change or remove features. If we remove a material feature of a paid plan, we will tell you at least 30 days in advance; if this harms you, you can cancel and get a pro-rata refund of prepaid fees for the remaining period.

Support is available by email at [hello@monoscope.tech](mailto:hello@monoscope.tech). Priority support and SLAs are available on Enterprise plans.

---

## Confidentiality

Each party will protect the other's non-public business, technical and product information with reasonable care, use it only for purposes of this agreement, and share it only with people who need it and are bound by similar duties. This does not cover information that is public, was already known, was independently developed, or must be disclosed by law (in which case the disclosing party will give notice where allowed).

---

## Suspension and Termination

**By you.** You can stop using the Service and delete your account at any time.

**By us.** We may suspend access immediately, to the extent needed, if your use breaks these Terms, threatens the security or stability of the Service, or is required by law. Where possible, we will tell you first and give you a chance to fix the issue. We may terminate your account for a material breach that you do not fix within 14 days of our notice, or with 30 days' notice for any other reason.

**After termination.** You can export your Customer Data for 30 days after termination, unless we terminated for a serious breach or are prohibited by law. After that we delete it from our systems as described in our Privacy Policy. Sections that by their nature should survive termination (including Your Data, Confidentiality, Limitation of Liability, Indemnification and Governing Law) survive. If we terminate without cause, we refund prepaid fees for the remaining period.

---

## Warranties and Disclaimers

We will provide the Service with reasonable skill and care, substantially as described in our documentation.

Otherwise, to the extent permitted by law, the Service is provided "as is" and "as available". We do not warrant that it will be uninterrupted or error-free, that it will catch every error or incident, or that AI output will be accurate. monoscope helps you monitor and debug your systems; it does not replace your own testing, backups or incident response.

---

## Limitation of Liability

We are liable without limitation for damage caused by intent or gross negligence, for injury to life, body or health, under the German Product Liability Act (Produkthaftungsgesetz), and where we have given a guarantee.

For slightly negligent breaches of essential contractual obligations (obligations whose fulfilment makes proper performance of the contract possible and on which you may regularly rely), our liability is limited to damage that was foreseeable and typical for this type of contract. In that case, our total liability per contract year is limited to the fees you paid us in the 12 months before the event giving rise to the claim, and for free plans to EUR 100.

In all other cases, we are not liable for slight negligence.

These limitations also apply to the personal liability of our employees, representatives and agents.

---

## Indemnification

You will defend and indemnify us against third-party claims, and the resulting costs and damages including reasonable legal fees, arising from Customer Data you send to the Service, or from your use of the Service in breach of these Terms or the law. We will notify you promptly of any such claim and let you control its defence.

---

## Governing Law and Disputes

These Terms are governed by the laws of the Federal Republic of Germany, excluding the UN Convention on Contracts for the International Sale of Goods (CISG). If you are a merchant (Kaufmann), a legal entity under public law, or have no general place of jurisdiction in Germany, the courts of Berlin, Germany have exclusive jurisdiction. If you are a consumer, the mandatory laws of the country where you live still apply.

---

## Changes to These Terms

We may update these Terms as the Service changes. For material changes, we will email the account owner at least 30 days before they take effect. If you keep using the Service after that date, the updated Terms apply; if you don't agree, you can cancel before then. The "Last Updated" date above shows the latest revision.

---

## General

- These Terms, together with our [Privacy Policy](/privacy-policy/), [refund policy](/refund-policy/), any DPA and any order form you sign with us, are the entire agreement between you and us about the Service. If they conflict, a signed order form or DPA takes priority over these Terms.
- If a provision of these Terms is invalid, the rest remain in effect, and the invalid provision is replaced by a valid one that comes closest to its purpose.
- If we don't enforce a right, we don't waive it.
- You may not transfer these Terms without our written consent. We may transfer them to an affiliate or to a successor in a merger, acquisition or sale of assets, and will tell you if we do.
- Neither party is liable for delays caused by events beyond its reasonable control, such as natural disasters, wider internet or infrastructure outages, or government action.
- We can send you notices by email to your account owner's address or inside the app. Send notices to us at [hello@monoscope.tech](mailto:hello@monoscope.tech).

---

## Contact Us

**Past 3 technologies UG**
Grüntaler Str. 18
13357 Berlin
Germany

Email: [hello@monoscope.tech](mailto:hello@monoscope.tech)

```=html
  </div>
</section>
<div class="max-w-8xl mx-auto px-3 pt-16">
  <div class="border-t border-strokeWeak"></div>
</div>
```
