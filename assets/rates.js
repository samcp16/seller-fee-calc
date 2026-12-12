/* SellerFeeCalc — centralized rates and pure calculator functions.
 * Works as a browser global (SellerFeeCalc) and as a CommonJS module for Node tests.
 * Every rate carries checked: YYYY-MM-DD + an official source URL.
 * Rates marked verified:false are editable on each page via "rate overrides".
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SellerFeeCalc = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var SITE = {
    name: "SellerFeeCalc",
    tagline: "Seller fee and margin calculators for online sellers.",
    checked: "2026-12-10",
    currency: "USD"
  };

  function rate(value, source, note, verified, checked) {
    return {
      value: value,
      checked: checked || SITE.checked,
      source: source,
      note: note || "",
      verified: verified !== false
    };
  }

  var KDP_ROYALTY = "https://kdp.amazon.com/en_US/help/topic/G201834330";
  var KDP_PRINT = "https://kdp.amazon.com/en_US/help/topic/G201834340";
  var ETSY_FEES = "https://help.etsy.com/hc/en-us/articles/115014483627";
  var EBAY_FEES = "https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees";
  var FBA_FEES = "https://sellercentral.amazon.com/help/hub/reference/200336920";
  var PAYONEER = "https://www.payoneer.com/pricing/";
  var IRS_W8BEN = "https://www.irs.gov/forms-pubs/about-form-w-8ben";
  var IRS_TREATIES = "https://www.irs.gov/businesses/international-businesses/united-states-income-tax-treaties-a-to-z";

  var ETSY_UK = "https://www.etsy.com/uk/legal/fees/";
  var ETSY_PAYMENTS = "https://www.etsy.com/uk/legal/etsy-payments/";
  var ETSY_REGULATORY = "https://help.etsy.com/hc/en-gb/articles/1500011073202";
  var EBAY_US = "https://www.ebay.com/help/selling/fees/selling-fees?id=4822";
  var EBAY_UK = "https://www.ebay.co.uk/help/selling/selling-fees/store-fees?id=4809";
  var EBAY_PRIVATE = "https://www.ebay.co.uk/sellercentre/selling/start-selling/fees?targetgroup=C2C";
  var AMAZON = "https://sell.amazon.com/pricing/";
  var POLAR = "https://polar.sh/resources/pricing";
  var STRIPE = "https://stripe.com/payments/pricing";
  var GUMROAD = "https://gumroad.com/help/article/66-gumroads-fees";
  var KDP_TAX = "https://kdp.amazon.com/en_US/help/topic/G201274690";

  function current(value, source, note, verified) {
    return rate(value, source, note, verified, "2026-12-12");
  }

  var RATES = {
    etsyUk: {
      payment: current(0.04, ETSY_PAYMENTS, "UK bank account processing rate."),
      paymentFixed: current(0.20, ETSY_PAYMENTS, "UK processing fee in GBP."),
      regulatory: current(0.0048, ETSY_REGULATORY, "UK regulatory operating fee."),
      listingGbp: current(0.15, ETSY_UK, "Example GBP equivalent of the US$0.20 listing fee. Use your statement amount.", false),
      adsCapGbp: current(75, ETSY_UK, "Illustrative GBP equivalent of the US$100 Offsite Ads cap. Use your exchange rate.", false)
    },
    etsyComparison: {
      adsCap: current(100, ETSY_UK, "US dollar cap per attributed order.")
    },
    ebayUs: {
      tier: current(7500, EBAY_US, "Most categories, no Store, first fee band per item."),
      aboveTier: current(0.0235, EBAY_US, "Rate on the portion above $7,500.")
    },
    ebayOrder: {
      cutoff: current(10, EBAY_UK, "Small-order cutoff in local currency for US and UK business defaults."),
      small: current(0.30, EBAY_UK, "Standard small-order fee in local currency."),
      large: current(0.40, EBAY_UK, "Standard fee above the cutoff, in local currency.")
    },
    ebayUk: {
      privateFee: current(0, EBAY_PRIVATE, "Eligible domestic UK private sales outside vehicle categories."),
      category: current(0.099, EBAY_UK, "Books, Comics & Magazines business example."),
      regulatory: current(0.0035, EBAY_UK, "Business regulatory operating fee."),
      listing: current(0.30, EBAY_UK, "No Shop, standard fixed-price listing fee before any VAT added on billing.")
    },
    fbaComparison: {
      individual: current(0.99, AMAZON, "Individual plan per item."),
      professional: current(39.99, AMAZON, "Monthly Professional subscription."),
      minimum: current(0.30, AMAZON, "Common minimum referral fee. Confirm your category.", false)
    },
    kdpComparison: {
      low: current(7.99, KDP_ROYALTY, "Lower example price, in the Amazon.com 50% tier."),
      minimumPages: current(24, KDP_PRINT, "Minimum for black ink, white paper."),
      maximumPages: current(828, KDP_PRINT, "Maximum for the modeled 8.5 × 8.5 inch trim."),
      maxWithholding: current(0.30, KDP_TAX, "Maximum US withholding modeled.")
    },
    digital: {
      polar: current(0.05, POLAR, "Starter, one-time checkout."),
      polarFixed: current(0.50, POLAR, "Starter fixed fee."),
      polarEarly: current(0.04, POLAR, "Eligible Early Member organizations."),
      polarEarlyFixed: current(0.40, POLAR, "Early Member fixed fee."),
      polarInternational: current(0.015, POLAR, "Non-US card surcharge."),
      stripe: current(0.029, STRIPE, "Standard US online card processing."),
      stripeFixed: current(0.30, STRIPE, "Fixed fee per payment."),
      stripeInternational: current(0.015, STRIPE, "Non-US card surcharge."),
      gumroad: current(0.10, GUMROAD, "Standard direct platform fee."),
      gumroadDiscount: current(0.05, GUMROAD, "Eligible direct sales after the monthly threshold."),
      gumroadFixed: current(0.50, GUMROAD, "Fixed direct platform fee."),
      gumroadCard: current(0.029, GUMROAD, "Direct credit card percentage."),
      gumroadCardFixed: current(0.30, GUMROAD, "Direct credit card fixed fee."),
      gumroadDiscover: current(0.30, GUMROAD, "Discover includes payment processing.")
    },
    kdp: {
      threshold: rate(9.99, KDP_ROYALTY, "Amazon.com: $9.99 and above = 60%; $9.98 and below = 50%.", true),
      royalty60: rate(0.60, KDP_ROYALTY, "60% royalty tier, Amazon.com.", true),
      royalty50: rate(0.50, KDP_ROYALTY, "50% royalty tier, Amazon.com.", true),
      flatPageLimit: rate(110, KDP_PRINT, "Flat printing cost applies up to this page count in this model.", true, "2026-12-12"),
      printLargeFlat: rate(2.84, KDP_PRINT, "Black ink, large trim, flat tier.", true),
      printRegularFlat: rate(2.30, KDP_PRINT, "Black ink, regular trim, flat tier.", true),
      printBase: rate(1.00, KDP_PRINT, "Fixed component above the flat tier.", true),
      printLargePerPage: rate(0.017, KDP_PRINT, "Black ink, large trim, per-page component.", true),
      printRegularPerPage: rate(0.012, KDP_PRINT, "Black ink, regular trim, per-page component.", true),
      defaultTax: rate(0.30, IRS_W8BEN, "No US tax treaty: 30% withholding on royalties.", true)
    },
    kdpTax: {
      options: [
        { code: "none", label: "No treaty (e.g. Macau, Hong Kong) - 30%", value: 0.30, source: IRS_W8BEN },
        { code: "ca", label: "Canada - 0%", value: 0, source: IRS_TREATIES },
        { code: "au", label: "Australia - 5%", value: 0.05, source: IRS_TREATIES },
        { code: "uk", label: "United Kingdom - 0%", value: 0, source: IRS_TREATIES },
        { code: "de", label: "Germany - 0%", value: 0, source: IRS_TREATIES },
        { code: "custom", label: "Custom rate", value: 0.15, source: IRS_TREATIES }
      ]
    },
    etsy: {
      listingFee: current(0.20, ETSY_FEES, "Per listing, charged whether or not it sells."),
      transactionRate: current(0.065, ETSY_FEES, "6.5% of total order amount including shipping."),
      paymentRate: current(0.03, ETSY_PAYMENTS, "US Etsy Payments base rate (3%); varies by bank country."),
      paymentFixed: current(0.25, ETSY_PAYMENTS, "US Etsy Payments fixed component ($0.25); varies by bank country."),
      offsiteRate: rate(0.15, ETSY_FEES, "Offsite Ads 15% under $10k trailing 12-month sales.", true),
      offsiteDiscountedRate: rate(0.12, ETSY_FEES, "12% at or above $10k trailing sales.", true)
    },
    ebay: {
      fvRateGeneral: current(0.136, EBAY_US, "Standard category final value fee (13.6% up to $7,500, no Store)."),
      perOrderFee: rate(0.40, EBAY_FEES, "$0.40 per order over $10 ($0.30 for orders $10 or less).", true),
      insertFee: current(0.35, EBAY_US, "Insertion fee after monthly zero-insertion quota."),
      internationalRate: rate(0.0165, EBAY_FEES, "Typical international fee; check live seller region table.", false)
    },
    fba: {
      referralRate: rate(0.15, FBA_FEES, "Typical general-category referral fee (15%); category dependent.", false),
      fulfillment: {
        small4oz: rate(3.22, FBA_FEES, "Small standard, up to 4 oz.", false),
        small8oz: rate(3.33, FBA_FEES, "Small standard, 4-8 oz.", false),
        large1lb: rate(4.75, FBA_FEES, "Large standard, up to 1 lb.", false)
      },
      storagePerCubicFoot: rate(0.78, FBA_FEES, "Illustrative monthly storage rate.", false)
    },
    payoneer: {
      withdrawRate: rate(0.00, PAYONEER, "0% on same-currency USD withdrawals under $50k/mo (flat fee applies).", true),
      fixedFee: rate(1.50, PAYONEER, "$1.50 USD-to-USD withdrawal ($4.00 for transfers under $400).", true),
      fxSpread: rate(0.02, PAYONEER, "Up to 2.0% above mid-market rate for cross-currency local bank withdrawal.", true)
    },
    pod: {
      platformRate: rate(0.00, "https://www.printful.com/pricing", "Marketplace/platform take rate; 0 if selling direct.", false),
      singlePrint: rate(12.00, "https://www.printful.com/pricing", "Single-item print cost example.", false),
      bulkPrint: rate(8.50, "https://www.printful.com/pricing", "Bulk print cost example.", false),
      baseCost: rate(0.00, "https://www.printful.com/pricing", "Blank product cost.", false)
    },
    pricing: {
      variableFeeRate: rate(0.03, ETSY_FEES, "Illustrative payment processing percentage.", false),
      fixedFee: rate(0.30, ETSY_FEES, "Illustrative per-order fixed fee.", false)
    },
    ads: {},
    tax: {
      defaultRate: rate(0.08, "https://www.irs.gov/businesses/small-businesses-self-employed/sales-tax", "Illustrative US sales tax rate; confirm your state.", false)
    }
  };

  var TOOLS = [
    {"slug":"etsy-vs-ebay-fee-calculator","title":"Compare Etsy and eBay fees","short":"Compare Etsy and eBay fees"},
    {"slug":"amazon-fba-vs-etsy-fee-calculator","title":"Compare Amazon FBA and Etsy profit","short":"Compare Amazon FBA and Etsy profit"},
    {"slug":"kdp-999-vs-799-royalty-calculator","title":"Compare $9.99 and $7.99 KDP royalties","short":"Compare $9.99 and $7.99 KDP royalties"},
    {"slug":"polar-vs-stripe-vs-gumroad-fee-calculator","title":"Compare Polar, Stripe and Gumroad fees","short":"Compare Polar, Stripe and Gumroad fees"},
    {"slug":"etsy-uk-seller-fee-calculator","title":"Calculate Etsy UK seller fees","short":"Calculate Etsy UK seller fees"},
    {"slug":"ebay-uk-seller-fee-calculator","title":"Calculate eBay UK seller fees","short":"Calculate eBay UK seller fees"},
    { slug: "kdp-royalty", title: "Amazon KDP Royalty Calculator", short: "Paperback royalty after printing cost." },
    { slug: "kdp-tax-withholding", title: "KDP Tax Withholding Calculator", short: "Non-US author net after W-8BEN withholding." },
    { slug: "etsy-fee", title: "Etsy Fee Calculator", short: "Net after listing, transaction and payment fees." },
    { slug: "ebay-fee", title: "eBay Final Value Fee Calculator", short: "Separate percentage fees from per-order fees." },
    { slug: "amazon-fba-fee", title: "Amazon FBA Fee Calculator", short: "Referral, fulfillment, storage and COGS." },
    { slug: "payoneer-fx", title: "Payoneer FX Calculator", short: "Split withdrawal fee from FX spread." },
    { slug: "pod-margin", title: "Print on Demand Margin Calculator", short: "Single vs bulk print cost modes." },
    { slug: "pricing-margin", title: "Product Pricing Calculator", short: "Reverse price from a target margin." },
    { slug: "break-even-ads", title: "Break-even ROAS Calculator", short: "Use margin, not revenue, to break even." },
    { slug: "sales-tax-vat", title: "Sales Tax / VAT Calculator", short: "Tax-inclusive and tax-exclusive pricing." }
  ];

  function num(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  function money(value) {
    if (!Number.isFinite(value)) return "n/a";
    return "$" + value.toFixed(2);
  }

  function fail(message) {
    return { ok: false, error: message };
  }

  function rateValue(path, overrides) {
    var supplied = overrides || {};
    if (Object.prototype.hasOwnProperty.call(supplied, path)) {
      var custom = num(supplied[path]);
      if (!Number.isFinite(custom)) return NaN;
      return custom;
    }
    var node = RATES;
    var parts = path.split(".");
    for (var i = 0; i < parts.length; i += 1) {
      node = node && node[parts[i]];
    }
    return node && typeof node === "object" ? num(node.value) : num(node);
  }

  function kdpRoyalty(inputs, overrides) {
    var price = num(inputs.price);
    var pages = num(inputs.pages);
    var taxRate = num(inputs.taxRate);
    if (!Number.isFinite(price) || !Number.isFinite(pages) || price <= 0 || pages <= 0) {
      return fail("Enter a list price and page count greater than zero.");
    }
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      return fail("Tax rate must be between 0% and 100%.");
    }
    var large = inputs.trim !== "regular";
    var rate = price >= rateValue("kdp.threshold", overrides)
      ? rateValue("kdp.royalty60", overrides)
      : rateValue("kdp.royalty50", overrides);
    var printCost;
    if (pages <= rateValue("kdp.flatPageLimit", overrides)) {
      printCost = large
        ? rateValue("kdp.printLargeFlat", overrides)
        : rateValue("kdp.printRegularFlat", overrides);
    } else {
      printCost = rateValue("kdp.printBase", overrides) +
        pages * (large ? rateValue("kdp.printLargePerPage", overrides)
                       : rateValue("kdp.printRegularPerPage", overrides));
    }
    var royalty = rate * price - printCost;
    var net = royalty * (1 - taxRate);
    var target = num(inputs.targetMonthly);
    var units = Number.isFinite(target) && target > 0 && net > 0
      ? Math.ceil(target / net)
      : null;
    return {
      ok: true,
      rows: [
        { label: "Royalty rate", value: (rate * 100).toFixed(0) + "%" },
        { label: "Printing cost", value: money(printCost) },
        { label: "Royalty before tax", value: money(royalty) },
        { label: "Withholding tax", value: (taxRate * 100).toFixed(0) + "%" },
        { label: "Net per copy", value: money(net), primary: true }
      ].concat(units === null ? [] : [
        { label: "Copies for target monthly income", value: String(units) }
      ]),
      raw: { rate: rate, printCost: printCost, royalty: royalty, net: net }
    };
  }

  function kdpTaxWithholding(inputs, overrides) {
    var royalty = num(inputs.royalty);
    var taxRate = num(inputs.taxRate);
    if (!Number.isFinite(royalty) || !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      return fail("Enter a royalty and a tax rate between 0% and 100%.");
    }
    var tax = royalty * taxRate;
    return {
      ok: true,
      rows: [
        { label: "Royalty before withholding", value: money(royalty) },
        { label: "Withheld", value: money(tax) },
        { label: "Net received", value: money(royalty - tax), primary: true }
      ],
      raw: { tax: tax, net: royalty - tax }
    };
  }

  function etsyFee(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid list price.");
    var listing = rateValue("etsy.listingFee", overrides);
    var transaction = price * rateValue("etsy.transactionRate", overrides);
    var payment = price * rateValue("etsy.paymentRate", overrides) + rateValue("etsy.paymentFixed", overrides);
    var offsite = inputs.offsite === true || inputs.offsite === "yes"
      ? price * rateValue(inputs.discounted === true ? "etsy.offsiteDiscountedRate" : "etsy.offsiteRate", overrides)
      : 0;
    var net = price - shipping - listing - transaction - payment - offsite;
    return {
      ok: true,
      rows: [
        { label: "Listing fee", value: money(listing) },
        { label: "Transaction fee", value: money(transaction) },
        { label: "Payment processing", value: money(payment) },
        { label: "Offsite Ads", value: money(offsite) },
        { label: "Net per sale", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function ebayFee(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid sale price.");
    var fv = price * rateValue("ebay.fvRateGeneral", overrides);
    var perOrder = rateValue("ebay.perOrderFee", overrides);
    var insertion = rateValue("ebay.insertFee", overrides);
    var international = inputs.international === true || inputs.international === "yes"
      ? price * rateValue("ebay.internationalRate", overrides) : 0;
    var totalFees = fv + perOrder + insertion + international;
    var net = price - shipping - totalFees;
    return {
      ok: true,
      rows: [
        { label: "Final value fee", value: money(fv) },
        { label: "Per-order fee", value: money(perOrder) },
        { label: "Insertion fee", value: money(insertion) },
        { label: "International fee", value: money(international) },
        { label: "Net per sale", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function fbaFee(inputs, overrides) {
    var price = num(inputs.price);
    var cogs = num(inputs.cogs) || 0;
    var storage = num(inputs.storage) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid sale price.");
    var referral = price * rateValue("fba.referralRate", overrides);
    var tier = inputs.tier || "small4oz";
    var fulfillment = rateValue("fba.fulfillment." + tier, overrides);
    if (!Number.isFinite(fulfillment)) return fail("Unknown size tier.");
    var net = price - referral - fulfillment - storage - cogs;
    return {
      ok: true,
      rows: [
        { label: "Referral fee", value: money(referral) },
        { label: "Fulfillment fee", value: money(fulfillment) },
        { label: "Storage", value: money(storage) },
        { label: "Cost of goods", value: money(cogs) },
        { label: "Net per unit", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function payoneerFx(inputs, overrides) {
    var amount = num(inputs.amount);
    if (!Number.isFinite(amount) || amount <= 0) return fail("Enter an amount greater than zero.");
    var withdrawRate = rateValue("payoneer.withdrawRate", overrides);
    var fixedFee = rateValue("payoneer.fixedFee", overrides);
    var spread = rateValue("payoneer.fxSpread", overrides);
    var received = amount * (1 - withdrawRate) - fixedFee - amount * spread;
    var effective = received / amount;
    return {
      ok: true,
      rows: [
        { label: "Withdrawal percentage fee", value: money(amount * withdrawRate) },
        { label: "Fixed fee", value: money(fixedFee) },
        { label: "FX spread", value: money(amount * spread) },
        { label: "Received", value: money(received), primary: true },
        { label: "Effective rate", value: effective.toFixed(4) }
      ],
      raw: { received: received, effectiveRate: effective }
    };
  }

  function podMargin(inputs, overrides) {
    var price = num(inputs.price);
    var shipping = num(inputs.shipping) || 0;
    if (!Number.isFinite(price) || price < 0) return fail("Enter a valid selling price.");
    var base = rateValue("pod.baseCost", overrides);
    var printKey = inputs.mode === "bulk" ? "pod.bulkPrint" : "pod.singlePrint";
    var printCost = rateValue(printKey, overrides);
    var platform = price * rateValue("pod.platformRate", overrides);
    var net = price - base - printCost - shipping - platform;
    return {
      ok: true,
      rows: [
        { label: "Base product cost", value: money(base) },
        { label: "Print cost (" + (inputs.mode === "bulk" ? "bulk" : "single") + ")", value: money(printCost) },
        { label: "Shipping", value: money(shipping) },
        { label: "Platform fee", value: money(platform) },
        { label: "Net margin", value: money(net), primary: true }
      ],
      raw: { net: net }
    };
  }

  function pricingMargin(inputs, overrides) {
    var cogs = num(inputs.cogs);
    var fixedFee = num(inputs.fixedFee);
    var targetMargin = num(inputs.targetMargin);
    var variableRate = num(inputs.variableRate);
    if (!Number.isFinite(cogs) || !Number.isFinite(fixedFee) ||
        !Number.isFinite(targetMargin) || !Number.isFinite(variableRate)) {
      return fail("All fields must be numbers.");
    }
    var denominator = 1 - targetMargin - variableRate;
    if (denominator <= 0) {
      return fail("Target margin plus variable fee rate must be below 100%. The denominator is " +
                  denominator.toFixed(4) + ".");
    }
    var price = (cogs + fixedFee) / denominator;
    return {
      ok: true,
      rows: [
        { label: "Denominator", value: denominator.toFixed(4) },
        { label: "Required selling price", value: money(price), primary: true },
        { label: "Gross profit per unit", value: money(price - cogs - fixedFee - price * variableRate) }
      ],
      raw: { price: price, denominator: denominator }
    };
  }

  function breakEvenAds(inputs, overrides) {
    var margin = num(inputs.margin);
    var orderValue = num(inputs.orderValue);
    var conversion = num(inputs.conversion);
    if (!Number.isFinite(margin) || !Number.isFinite(orderValue) || !Number.isFinite(conversion)) {
      return fail("Enter margin, order value and conversion rate.");
    }
    if (margin <= 0) return fail("Margin must be greater than zero.");
    if (conversion <= 0 || conversion > 1) return fail("Conversion rate must be between 0 and 1.");
    var roas = 1 / margin;
    var maxCpc = orderValue * margin * conversion;
    return {
      ok: true,
      rows: [
        { label: "Break-even ROAS", value: roas.toFixed(2), primary: true },
        { label: "Max CPC", value: money(maxCpc), primary: true }
      ],
      raw: { roas: roas, maxCpc: maxCpc }
    };
  }

  function salesTaxVat(inputs, overrides) {
    var rate = num(inputs.rate);
    var amount = num(inputs.amount);
    if (!Number.isFinite(rate) || !Number.isFinite(amount) || rate < 0 || amount < 0) {
      return fail("Enter a non-negative rate and amount.");
    }
    if (inputs.mode === "inclusive") {
      var net = amount / (1 + rate);
      return {
        ok: true,
        rows: [
          { label: "Tax-inclusive amount", value: money(amount) },
          { label: "Net revenue", value: money(net), primary: true },
          { label: "Tax portion", value: money(amount - net) }
        ],
        raw: { net: net, gross: amount }
      };
    }
    var gross = amount * (1 + rate);
    return {
      ok: true,
      rows: [
        { label: "Net amount", value: money(amount) },
        { label: "Tax", value: money(gross - amount) },
        { label: "Gross charged", value: money(gross), primary: true }
      ],
      raw: { net: amount, gross: gross }
    };
  }


  function cents(value) {
    var scaled = value * 100;
    return Math.round(scaled + Math.abs(scaled) * Number.EPSILON) / 100;
  }

  function settlement(entries, raw, symbol) {
    if (Object.values(raw).some(function (value) { return value !== null && !Number.isFinite(value); })) {
      return fail("Enter valid amounts and fee rates.");
    }
    return {
      ok: true,
      raw: raw,
      rows: entries.map(function (entry) {
        return { label: entry[0], value: typeof entry[1] === "string" ? entry[1] :
          (entry[1] < 0 ? "-" : "") + (symbol || "$") + Math.abs(entry[1]).toFixed(2), primary: !!entry[2] };
      })
    };
  }

  function charges(inputs) {
    var values = {};
    ["price", "shipping", "postage", "cogs", "buyerTax"].forEach(function (key) {
      values[key] = inputs[key] === undefined ? 0 : num(inputs[key]);
    });
    values.gross = values.price + values.shipping;
    values.cost = values.postage + values.cogs;
    values.valid = inputs.price !== "" && Number.isFinite(values.gross + values.cost + values.buyerTax) &&
      Object.values(values).every(function (value) { return value >= 0; });
    return values;
  }

  function etsyOrder(gross, buyerTax, ad, uk, overrides) {
    var listing = rateValue(uk ? "etsyUk.listingGbp" : "etsy.listingFee", overrides);
    var transaction = cents(gross * rateValue("etsy.transactionRate", overrides));
    var payment = cents((gross + buyerTax) * rateValue(uk ? "etsyUk.payment" : "etsy.paymentRate", overrides) +
      rateValue(uk ? "etsyUk.paymentFixed" : "etsy.paymentFixed", overrides));
    var regulatory = uk ? cents(gross * rateValue("etsyUk.regulatory", overrides)) : 0;
    var ads = ad === "standard" || ad === "discounted"
      ? cents(Math.min(gross * rateValue(ad === "standard" ? "etsy.offsiteRate" : "etsy.offsiteDiscountedRate", overrides),
          rateValue(uk ? "etsyUk.adsCapGbp" : "etsyComparison.adsCap", overrides))) : 0;
    return { listing: listing, transaction: transaction, payment: payment, regulatory: regulatory, ads: ads,
      total: listing + transaction + payment + regulatory + ads };
  }

  function orderFixed(total, overrides) {
    return rateValue(total <= rateValue("ebayOrder.cutoff", overrides) ? "ebayOrder.small" : "ebayOrder.large", overrides);
  }

  function etsyVsEbay(inputs, overrides) {
    var order = charges(inputs);
    if (!order.valid) return fail("Enter a valid price and non-negative costs.");
    var etsy = etsyOrder(order.gross, order.buyerTax, inputs.ads, false, overrides);
    var feeBase = order.gross + order.buyerTax;
    var tier = rateValue("ebayUs.tier", overrides);
    var ebay = cents(Math.min(feeBase, tier) * rateValue("ebay.fvRateGeneral", overrides) +
      Math.max(0, feeBase - tier) * rateValue("ebayUs.aboveTier", overrides)) +
      orderFixed(feeBase, overrides) + (inputs.insertion ? rateValue("ebay.insertFee", overrides) : 0);
    var etsyNet = cents(order.gross - order.cost - etsy.total);
    var ebayNet = cents(order.gross - order.cost - ebay);
    return settlement([["Etsy fees", etsy.total], ["eBay fees", ebay], ["Etsy profit", etsyNet, true],
      ["eBay profit", ebayNet, true], ["Etsy minus eBay", etsyNet - ebayNet]], { etsyNet, ebayNet });
  }

  function fbaVsEtsy(inputs, overrides) {
    var order = charges(inputs);
    var units = num(inputs.units);
    var fulfillment = num(inputs.fulfillment);
    var storage = num(inputs.storage);
    if (!order.valid || ![fulfillment, storage].every(function (value) { return Number.isFinite(value) && value >= 0; }) ||
        !Number.isInteger(units) || units < 1) return fail("Enter non-negative costs and a positive whole monthly unit count.");
    var etsy = etsyOrder(order.gross, 0, inputs.ads, false, overrides);
    var referral = cents(Math.max(order.price * rateValue("fba.referralRate", overrides), rateValue("fbaComparison.minimum", overrides)));
    var plan = inputs.plan === "professional" ? rateValue("fbaComparison.professional", overrides) / units :
      rateValue("fbaComparison.individual", overrides);
    var fbaNet = cents(order.price - order.cogs - referral - fulfillment - storage - plan);
    var etsyNet = cents(order.gross - order.cost - etsy.total);
    return settlement([["Amazon referral fee", referral], ["Amazon plan cost per unit", plan], ["Etsy fees", etsy.total],
      ["Amazon FBA profit", fbaNet, true], ["Etsy profit", etsyNet, true], ["FBA minus Etsy", fbaNet - etsyNet]],
      { fbaNet, etsyNet });
  }

  function compareKdp(inputs) {
    var pages = num(inputs.pages);
    var taxRate = num(inputs.withholding) / 100;
    if (!Number.isInteger(pages) || pages < rateValue("kdpComparison.minimumPages") ||
        pages > rateValue("kdpComparison.maximumPages") || !Number.isFinite(taxRate) || taxRate < 0 ||
        taxRate > rateValue("kdpComparison.maxWithholding")) return fail("Enter 24 to 828 whole pages and withholding from 0% to 30%.");
    var high = kdpRoyalty({ price: rateValue("kdp.threshold"), pages: pages, trim: "large", taxRate: taxRate }).raw;
    var low = kdpRoyalty({ price: rateValue("kdpComparison.low"), pages: pages, trim: "large", taxRate: taxRate }).raw;
    function proceeds(result) {
      return result.royalty >= 0 ? result.net : "Below KDP minimum price";
    }
    var difference = low.royalty >= 0 && high.royalty >= 0 ? high.net - low.net : "Both prices must qualify";
    return settlement([["Print cost per copy", high.printCost], ["$9.99 tier", (high.rate * 100) + "%"],
      ["$7.99 tier", (low.rate * 100) + "%"], ["$9.99 net per copy", proceeds(high), true],
      ["$7.99 net per copy", proceeds(low), true], ["Net gain at $9.99", difference]],
      { highNet: high.royalty >= 0 ? high.net : null, lowNet: low.royalty >= 0 ? low.net : null });
  }

  function compareDigital(inputs, overrides) {
    var price = num(inputs.price);
    if (!Number.isFinite(price) || price <= 0) return fail("Enter a sale price above zero.");
    function get(key) { return rateValue("digital." + key, overrides); }
    var early = inputs.polar === "early";
    var polar = cents(price * get(early ? "polarEarly" : "polar") + get(early ? "polarEarlyFixed" : "polarFixed")) +
      (inputs.international ? cents(price * get("polarInternational")) : 0);
    var stripe = cents(price * (get("stripe") + (inputs.international ? get("stripeInternational") : 0)) + get("stripeFixed"));
    var gumroad = inputs.gumroad === "discover" ? cents(price * get("gumroadDiscover")) :
      cents(price * get(inputs.gumroad === "discount" ? "gumroadDiscount" : "gumroad") + get("gumroadFixed")) +
      cents(price * get("gumroadCard") + get("gumroadCardFixed"));
    var polarNet = cents(price - polar);
    var stripeNet = cents(price - stripe);
    var gumroadNet = cents(price - gumroad);
    return settlement([["Polar fee", polar], ["Stripe fee", stripe], ["Gumroad fee", gumroad],
      ["Polar net", polarNet, true], ["Stripe net", stripeNet, true], ["Gumroad net", gumroadNet, true]],
      { polarNet, stripeNet, gumroadNet });
  }

  function etsyUk(inputs, overrides) {
    var order = charges(inputs);
    var vatRate = num(inputs.vat);
    if (!order.valid || !Number.isFinite(vatRate) || vatRate < 0 || vatRate > 100) return fail("Enter valid amounts and a VAT percentage.");
    var fees = etsyOrder(order.gross, order.buyerTax, inputs.ads, true, overrides);
    var vat = cents(fees.total * vatRate / 100);
    var net = cents(order.gross - order.cost - fees.total - vat);
    return settlement([["Listing fee", fees.listing], ["Transaction fee", fees.transaction],
      ["Etsy Payments", fees.payment], ["Regulatory operating fee", fees.regulatory], ["Offsite Ads", fees.ads],
      ["VAT on fees", vat], ["Profit per sale", net, true]], { net }, "\u00a3");
  }

  function ebayUk(inputs, overrides) {
    var order = charges(inputs);
    var vatRate = num(inputs.vat);
    if (!order.valid || !Number.isFinite(vatRate) || vatRate < 0 || vatRate > 100) return fail("Enter valid amounts and a VAT percentage.");
    var business = inputs.seller === "business";
    var feeBase = order.gross + order.buyerTax;
    var finalValue = business ? cents(feeBase * rateValue("ebayUk.category", overrides)) + orderFixed(feeBase, overrides)
      : rateValue("ebayUk.privateFee", overrides);
    var regulatory = business ? cents(feeBase * rateValue("ebayUk.regulatory", overrides)) : 0;
    var listing = business && inputs.insertion ? rateValue("ebayUk.listing", overrides) : 0;
    var vat = business ? cents((finalValue + regulatory + listing) * vatRate / 100) : 0;
    var net = cents(order.gross - order.cost - finalValue - regulatory - listing - vat);
    return settlement([["Final value and per-order fee", finalValue], ["Regulatory operating fee", regulatory],
      ["Listing fee", listing], ["VAT on fees", vat], ["Profit per sale", net, true]], { net }, "\u00a3");
  }

  var CALCULATORS = {
    "etsy-vs-ebay-fee-calculator": etsyVsEbay,
    "amazon-fba-vs-etsy-fee-calculator": fbaVsEtsy,
    "kdp-999-vs-799-royalty-calculator": compareKdp,
    "polar-vs-stripe-vs-gumroad-fee-calculator": compareDigital,
    "etsy-uk-seller-fee-calculator": etsyUk,
    "ebay-uk-seller-fee-calculator": ebayUk,
    "kdp-royalty": kdpRoyalty,
    "kdp-tax-withholding": kdpTaxWithholding,
    "etsy-fee": etsyFee,
    "ebay-fee": ebayFee,
    "amazon-fba-fee": fbaFee,
    "payoneer-fx": payoneerFx,
    "pod-margin": podMargin,
    "pricing-margin": pricingMargin,
    "break-even-ads": breakEvenAds,
    "sales-tax-vat": salesTaxVat
  };

  return {
    SITE: SITE,
    RATES: RATES,
    TOOLS: TOOLS,
    CALCULATORS: CALCULATORS,
    rateValue: rateValue,
    num: num,
    money: money,
    kdpRoyalty: kdpRoyalty,
    kdpTaxWithholding: kdpTaxWithholding,
    etsyFee: etsyFee,
    ebayFee: ebayFee,
    fbaFee: fbaFee,
    payoneerFx: payoneerFx,
    podMargin: podMargin,
    pricingMargin: pricingMargin,
    breakEvenAds: breakEvenAds,
    salesTaxVat: salesTaxVat
  };
});
