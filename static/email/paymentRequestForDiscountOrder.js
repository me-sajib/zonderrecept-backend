export const paymentRequestForDiscountEmailTemplate = async ({
	name,
	site,
	orderDate,
	order_items = [],
	subtotal = 0,
	shipping = 0,
	originalTotal = 0,
	discountAmount = 0,
	discountPercentage = 0,
	finalTotal = 0,
	discountCode = "",
	order_url,
	support_url,
	payment_url,
}) => {
	const itemsRows = order_items
		.map(
			(item) => `
        <tr>
          <td>${item.name}</td>
          <td>${item.quantity}</td>
          <td>€${item.price}</td>
          <td>€${item.quantity * item.price}</td>
        </tr>
      `
		)
		.join("");

	const currentYear = new Date().getFullYear();

	return `
<!DOCTYPE html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Speciale Korting - ${site}</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f4f4f7;
        margin: 0;
        padding: 0;
        color: #333;
      }
      .email-wrapper {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
        padding: 20px;
        border-radius: 8px;
      }
      h1 {
        color: #2e86de;
      }
      .discount-banner {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 20px;
        border-radius: 8px;
        text-align: center;
        margin: 20px 0;
      }
      .discount-banner h2 {
        margin: 0;
        font-size: 24px;
      }
      .discount-banner p {
        margin: 10px 0 0 0;
        font-size: 16px;
      }
      .discount-code {
        background-color: #f8f9fa;
        border: 2px dashed #10b981;
        padding: 15px;
        text-align: center;
        margin: 20px 0;
        border-radius: 8px;
      }
      .discount-code strong {
        font-size: 18px;
        color: #059669;
        letter-spacing: 2px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 20px;
      }
      th, td {
        border: 1px solid #ddd;
        padding: 12px;
        text-align: left;
      }
      th {
        background-color: #2e86de;
        color: white;
      }
      .total {
        font-weight: bold;
      }
      .discount-row {
        background-color: #dcfce7;
        color: #059669;
        font-weight: bold;
      }
      .original-price {
        text-decoration: line-through;
        color: #999;
      }
      .final-total {
        background-color: #10b981;
        color: white;
        font-size: 16px;
      }
      a.button {
        display: inline-block;
        margin-top: 20px;
        padding: 12px 24px;
        background-color: #10b981;
        color: #ffffff;
        text-decoration: none;
        border-radius: 6px;
        font-weight: bold;
        font-size: 16px;
      }
      a.secondary-button {
        background-color: #2e86de;
        color: #ffffff;
      }
      .savings-highlight {
        background-color: #fef3c7;
        border-left: 4px solid #f59e0b;
        padding: 15px;
        margin: 20px 0;
      }
      .savings-highlight strong {
        color: #d97706;
      }
      .footer {
        margin-top: 30px;
        font-size: 12px;
        color: #777;
        text-align: center;
      }
      .unsubscribe {
        margin-top: 20px;
        text-align: center;
      }
      .unsubscribe a {
        color: #999999;
        font-size: 12px;
        text-decoration: underline;
      }
      @media (max-width: 600px) {
        .email-wrapper {
          padding: 10px;
        }
        table {
          font-size: 14px;
        }
        .discount-banner h2 {
          font-size: 20px;
        }
      }
    </style>
  </head>
  <body>
    <div class="email-wrapper">
      <h1>Geweldig nieuws, ${name}! 🎉</h1>
      
      <div class="discount-banner">
        <h2>${discountPercentage > 0 ? `${discountPercentage}% KORTING` : `€${discountAmount} KORTING`}</h2>
        <p>Speciale aanbieding op uw bestelling!</p>
      </div>

      ${
				discountCode
					? `
      <div class="discount-code">
        <p>Uw kortingscode:</p>
        <strong>${discountCode}</strong>
      </div>
      `
					: ""
			}

      <div class="savings-highlight">
        <strong>🎯 U bespaart €${discountAmount} op deze bestelling!</strong>
      </div>

      <h3>Besteloverzicht met korting:</h3>
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Aantal</th>
            <th>Prijs</th>
            <th>Totaal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
          <tr class="total">
            <td colspan="3">Subtotaal</td>
            <td>€${subtotal}</td>
          </tr>
          <tr class="total">
            <td colspan="3">Verzendkosten</td>
            <td>€${shipping}</td>
          </tr>
          <tr class="total">
            <td colspan="3">Oorspronkelijk totaal</td>
            <td><span class="original-price">€${originalTotal}</span></td>
          </tr>
          <tr class="discount-row">
            <td colspan="3">
              ${discountPercentage > 0 ? `Korting (${discountPercentage}%)` : "Speciale korting"}
            </td>
            <td>-€${discountAmount}</td>
          </tr>
          <tr class="final-total">
            <td colspan="3"><strong>Nieuw totaal</strong></td>
            <td><strong>€${finalTotal}</strong></td>
          </tr>
        </tbody>
      </table>

      <p>Profiteer nu van deze geweldige aanbieding! Uw korting is automatisch toegepast.</p>
      
      <a href="${payment_url}" class="button" target="_blank" rel="noopener noreferrer">Betaal Nu</a>

      <p>Deze korting is geldig voor beperkte tijd. Mis deze kans niet!</p>

      <a href="${order_url}" class="button secondary-button" target="_blank" rel="noopener noreferrer">Bekijk uw bestelling</a>

      <div class="footer">
        <p>© ${currentYear} ${site}. Alle rechten voorbehouden.</p>
        <p>
          Heeft u vragen over uw korting? Neem gerust contact op met onze
          <a href="${support_url}" target="_blank" rel="noopener noreferrer">klantenservice</a>.
        </p>
        <p style="margin-top: 8px;">
          ${site} • Uw vertrouwde webshop met de beste deals
        </p>
      </div>

      <div class="unsubscribe">
        <a href="https://benzobestellen.com/unsubscribe" target="_blank">Uitschrijven</a>
      </div>
    </div>
  </body>
</html>
<!-- Fallback plain-text version -->
<!--
Geweldig nieuws, ${name}!

${discountPercentage > 0 ? `${discountPercentage}% KORTING` : `€${discountAmount} KORTING`} op uw bestelling!

${discountCode ? `Kortingscode: ${discountCode}` : ""}

Uw bestelling van ${orderDate}:
Oorspronkelijk totaal: €${originalTotal}
Korting: -€${discountAmount}
Nieuw totaal: €${finalTotal}

U bespaart €${discountAmount}!

Bekijk uw bestelling: ${order_url}

Vragen? ${support_url}
-->
`;
};
