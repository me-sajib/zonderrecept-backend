export const trustpilotDiscountEmailTemplate = async ({
	name,
	discountCode,
	expiryDate,
	site = "benzobestellen.com",
}) => {
	const formattedExpiryDate = expiryDate
		? new Date(expiryDate).toLocaleDateString("nl-NL")
		: "N/A";

	return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bedankt voor je Trustpilot beoordeling</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: #4CAF50;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .content {
          padding: 20px;
          background-color: #f9f9f9;
        }
        .discount-code {
          background-color: #f5f5f5;
          border: 1px dashed #ccc;
          padding: 15px;
          margin: 20px 0;
          text-align: center;
          font-size: 24px;
          font-weight: bold;
          letter-spacing: 2px;
        }
        .footer {
          text-align: center;
          padding: 20px;
          font-size: 12px;
          color: #777;
        }
        .button {
          display: inline-block;
          background-color: #4CAF50;
          color: white;
          text-decoration: none;
          padding: 10px 20px;
          border-radius: 4px;
          margin-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Bedankt voor je beoordeling!</h1>
        </div>
        <div class="content">
          <p>Beste ${name || "klant"},</p>
          
          <p>Hartelijk dank voor je beoordeling op Trustpilot! We waarderen je feedback enorm en zijn blij dat je de tijd hebt genomen om je ervaring met ons te delen.</p>
          
          <p>Als blijk van onze waardering hebben we een speciale kortingscode voor je aangemaakt. Met deze code ontvang je <strong>15% korting</strong> op je volgende bestelling:</p>
          
          <div class="discount-code">
            ${discountCode}
          </div>
          
          <p><strong>Details:</strong></p>
          <ul>
		  	<li>Korting: 15% op je volgende bestelling</li>
		  	<li>Laat een 5 sterren review achter</li>
            <li>Geldig tot: ${formattedExpiryDate}</li>
            <li>Eenmalig te gebruiken</li>
          </ul>
          
          <p>Je kunt deze kortingscode gebruiken bij het afrekenen op onze website. Voer simpelweg de code in het kortingsveld in en de korting wordt automatisch toegepast.</p>
          
          <div style="text-align: center;">
            <a href="https://benzobestellen.com//trustpilot-review" class="button">Ga naar de webshop</a>
          </div>
          
          <p>Nogmaals bedankt voor je steun en vertrouwen in ${site}.</p>
          
          <p>Met vriendelijke groet,<br>
          Het ${site} Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ${site}. Alle rechten voorbehouden.</p>
          <p>Deze e-mail is verzonden naar je omdat je een beoordeling hebt achtergelaten op Trustpilot.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
