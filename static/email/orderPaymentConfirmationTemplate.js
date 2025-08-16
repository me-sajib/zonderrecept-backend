export const orderPaymentConfirmationTemplate = async ({
	customerName,
	orderId,
	paymentMethod,
	paymentAmount,
	totalAmount,
	orderDate,
	orderUrl,
}) => {
	return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Betaling Bevestigd - zonderrecept</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f5f5f5;
      color: #333333;
      line-height: 1.6;
    }
    
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    
    .header {
      background-color: #ffffff;
      padding: 30px 20px;
      text-align: center;
      border-bottom: 2px solid #0066cc;
    }
    
    .logo {
      font-size: 24px;
      font-weight: bold;
      color: #0066cc;
      margin-bottom: 10px;
    }
    
    .header-title {
      font-size: 20px;
      color: #333333;
      margin: 0;
    }
    
    .content {
      padding: 30px 20px;
    }
    
    .greeting {
      font-size: 16px;
      margin-bottom: 20px;
    }
    
    .message {
      font-size: 16px;
      margin-bottom: 25px;
      color: #555555;
    }
    
    .confirmation-box {
      background-color: #e8f4fd;
      border: 1px solid #0066cc;
      padding: 20px;
      margin: 25px 0;
      text-align: center;
    }
    
    .confirmation-title {
      font-size: 18px;
      font-weight: bold;
      color: #0066cc;
      margin-bottom: 10px;
    }
    
    .confirmation-text {
      font-size: 14px;
      color: #666666;
    }
    
    .details-table {
      width: 100%;
      border-collapse: collapse;
      margin: 25px 0;
    }
    
    .details-table th {
      background-color: #f8f9fa;
      padding: 12px;
      text-align: left;
      font-weight: bold;
      border-bottom: 1px solid #dddddd;
    }
    
    .details-table td {
      padding: 12px;
      border-bottom: 1px solid #eeeeee;
    }
    
    .amount-box {
      background-color: #f0f8ff;
      border: 2px solid #0066cc;
      padding: 20px;
      text-align: center;
      margin: 25px 0;
    }
    
    .amount-label {
      font-size: 14px;
      color: #666666;
      margin-bottom: 5px;
    }
    
    .amount-value {
      font-size: 24px;
      font-weight: bold;
      color: #0066cc;
    }
    
    .steps-section {
      margin: 30px 0;
      background-color: #f8f9fa;
      padding: 20px;
    }
    
    .steps-title {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 15px;
      color: #333333;
    }
    
    .step {
      margin-bottom: 10px;
      padding-left: 25px;
      position: relative;
    }
    
    .step-number {
      position: absolute;
      left: 0;
      top: 0;
      width: 20px;
      height: 20px;
      background-color: #0066cc;
      color: white;
      border-radius: 50%;
      text-align: center;
      font-size: 12px;
      line-height: 20px;
      font-weight: bold;
    }
    
    .button-container {
      text-align: center;
      margin: 30px 0;
    }
    
    .button {
      display: inline-block;
      background-color: #0066cc;
      color: white;
      text-decoration: none;
      padding: 12px 25px;
      font-size: 16px;
      font-weight: bold;
    }
    
    .support-box {
      background-color: #f8f9fa;
      padding: 20px;
      text-align: center;
      margin: 25px 0;
    }
    
    .support-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .support-email {
      color: #0066cc;
      text-decoration: none;
      font-weight: bold;
    }
    
    .closing {
      margin: 30px 0;
    }
    
    .footer {
      background-color: #f8f9fa;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666666;
      border-top: 1px solid #dddddd;
    }
    
    .footer-links {
      margin-bottom: 10px;
    }
    
    .footer-link {
      color: #666666;
      text-decoration: none;
      margin: 0 10px;
    }
    
    @media (max-width: 600px) {
      .content {
        padding: 20px 15px;
      }
      
      .header {
        padding: 20px 15px;
      }
      
      .amount-value {
        font-size: 20px;
      }
      
      .details-table th,
      .details-table td {
        padding: 8px;
        font-size: 14px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    
    <div class="header">
      <div class="logo">zonderrecept</div>
      <h1 class="header-title">Betaling Bevestigd</h1>
    </div>
    
    <div class="content">
      <div class="greeting">
        Beste ${customerName || "klant"},
      </div>
      
      <div class="message">
        Hartelijk dank voor uw betaling. Wij hebben uw betaling succesvol ontvangen en verwerkt. 
        Uw bestelling wordt nu voorbereid voor verzending.
      </div>
      
      <div class="confirmation-box">
        <div class="confirmation-title">Betaling Ontvangen</div>
        <div class="confirmation-text">
          Uw betaling is verwerkt op ${new Date().toLocaleDateString("nl-NL")}
        </div>
      </div>
      
      <table class="details-table">
        <tr>
          <th>Bestelnummer:</th>
          <td>${orderId}</td>
        </tr>
        <tr>
          <th>Besteldatum:</th>
          <td>${orderDate ? new Date(orderDate).toLocaleDateString("nl-NL") : new Date().toLocaleDateString("nl-NL")}</td>
        </tr>
        <tr>
          <th>Betaalmethode:</th>
          <td>${paymentMethod || "Bankoverschrijving"}</td>
        </tr>
        <tr>
          <th>Betaald bedrag:</th>
          <td>€${Number.parseFloat(paymentAmount || totalAmount).toFixed(2)}</td>
        </tr>
      </table>
      
      <div class="amount-box">
        <div class="amount-label">Totaalbedrag</div>
        <div class="amount-value">€${Number.parseFloat(totalAmount).toFixed(2)}</div>
      </div>
      
      <div class="steps-section">
        <div class="steps-title">Wat gebeurt er nu?</div>
        
        <div class="step">
          <div class="step-number">1</div>
          Uw bestelling wordt gecontroleerd en ingepakt
        </div>
        
        <div class="step">
          <div class="step-number">2</div>
          Het pakket wordt discreet verpakt en verzonden
        </div>
        
        <div class="step">
          <div class="step-number">3</div>
          U ontvangt een verzendbevestiging met trackingcode
        </div>
      </div>
      
      <div class="button-container">
        <a href="${orderUrl}" class="button">Bestelling Bekijken</a>
      </div>
      
      <div class="support-box">
        <div class="support-title">Hulp nodig?</div>
        <div>
          Neem contact op via: 
          <a href="mailto:info@zonderrecept.net" class="support-email">info@zonderrecept.net</a>
        </div>
      </div>
      
      <div class="closing">
        <p>Bedankt voor uw vertrouwen in zonderrecept.</p>
        <p><strong>Het zonderrecept Team</strong></p>
      </div>
    </div>
    
    <div class="footer">
      <div class="footer-links">
        <a href="https://zonderrecept.net" class="footer-link">Website</a>
        <a href="https://zonderrecept.net/contact" class="footer-link">Contact</a>
        <a href="https://zonderrecept.net/privacy" class="footer-link">Privacy</a>
      </div>
      
      <div>
        © ${new Date().getFullYear()} zonderrecept. Alle rechten voorbehouden.
      </div>
      
      <div style="margin-top: 10px;">
        <a href="https://zonderrecept.net/unsubscribe?order=${orderId}" style="color: #666666; font-size: 11px;">
          Uitschrijven
        </a>
      </div>
    </div>
  </div>
</body>
</html>`;
};
