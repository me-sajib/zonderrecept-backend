export const newOrderEmailTemplate = async ({
	name,
	site,
	support_url,
	orderId,
}) => {
	return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bestelling Ontvangen - zonderrecept.net</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', Arial, sans-serif;
      line-height: 1.6;
      color: #333333;
      background-color: #f8f9fa;
    }
    
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    
    .header {
      background-color: #2563eb;
      color: #ffffff;
      padding: 40px 30px;
      text-align: center;
    }
    
    .logo {
      width: 60px;
      height: 60px;
      background-color: #ffffff;
      color: #2563eb;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 20px;
    }
    
    .header h1 {
      font-size: 28px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    
    .header p {
      font-size: 16px;
      opacity: 0.9;
    }
    
    .content {
      padding: 40px 30px;
    }
    
    .welcome-section {
      background-color: #f1f5f9;
      padding: 30px;
      border-radius: 12px;
      margin-bottom: 30px;
      border-left: 4px solid #2563eb;
    }
    
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 15px;
    }
    
    .welcome-text {
      font-size: 16px;
      color: #475569;
      line-height: 1.6;
    }
    
    .order-details {
      background-color: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 30px;
      margin: 30px 0;
      text-align: center;
    }
    
    .order-title {
      font-size: 20px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 20px;
    }
    
    .order-number {
      font-size: 24px;
      font-weight: 700;
      color: #059669;
      margin-bottom: 10px;
    }
    
    .order-date {
      font-size: 14px;
      color: #64748b;
      margin-bottom: 20px;
    }
    
    .status-badge {
      background-color: #059669;
      color: #ffffff;
      padding: 8px 20px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      display: inline-block;
    }
    
    .process-section {
      margin: 40px 0;
    }
    
    .process-title {
      font-size: 20px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 25px;
      text-align: center;
    }
    
    .process-steps {
      display: table;
      width: 100%;
      border-collapse: collapse;
    }
    
    .process-step {
      display: table-row;
    }
    
    .step-number {
      display: table-cell;
      width: 40px;
      padding: 15px 0;
      vertical-align: top;
    }
    
    .step-circle {
      width: 30px;
      height: 30px;
      background-color: #2563eb;
      color: #ffffff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
    }
    
    .step-content {
      display: table-cell;
      padding: 15px 0 15px 20px;
      vertical-align: top;
      border-bottom: 1px solid #e2e8f0;
    }
    
    .step-title {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 5px;
    }
    
    .step-description {
      font-size: 14px;
      color: #64748b;
      line-height: 1.5;
    }
    
    .warning-section {
      background-color: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 20px;
      margin: 30px 0;
    }
    
    .warning-title {
      font-size: 16px;
      font-weight: 600;
      color: #92400e;
      margin-bottom: 10px;
    }
    
    .warning-text {
      font-size: 14px;
      color: #92400e;
      line-height: 1.5;
    }
    
    .support-section {
      background-color: #f1f5f9;
      border-radius: 12px;
      padding: 30px;
      text-align: center;
      margin: 30px 0;
    }
    
    .support-title {
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 10px;
    }
    
    .support-text {
      font-size: 14px;
      color: #64748b;
      margin-bottom: 15px;
    }
    
    .support-email {
      color: #2563eb;
      text-decoration: none;
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 20px;
      display: block;
    }
    
    .support-button {
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      padding: 12px 24px;
      font-size: 14px;
      font-weight: 500;
      border-radius: 6px;
    }
    
    .closing-section {
      margin: 40px 0;
      padding: 25px;
      background-color: #f8fafc;
      border-radius: 8px;
    }
    
    .closing-text {
      font-size: 16px;
      color: #475569;
      margin-bottom: 15px;
      line-height: 1.6;
    }
    
    .signature {
      font-size: 16px;
      color: #1e293b;
      font-weight: 500;
    }
    
    .footer {
      background-color: #1e293b;
      color: #ffffff;
      padding: 40px 30px;
      text-align: center;
    }
    
    .footer-brand {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 10px;
    }
    
    .footer-tagline {
      font-size: 14px;
      opacity: 0.8;
      margin-bottom: 20px;
    }
    
    .footer-links {
      margin-bottom: 20px;
    }
    
    .footer-link {
      color: #ffffff;
      text-decoration: none;
      font-size: 14px;
      margin: 0 15px;
      opacity: 0.8;
    }
    
    .footer-contact {
      font-size: 14px;
      opacity: 0.7;
      margin-bottom: 15px;
    }
    
    .footer-copyright {
      font-size: 12px;
      opacity: 0.6;
      margin-bottom: 20px;
    }
    
    .footer-unsubscribe {
      border-top: 1px solid #334155;
      padding-top: 20px;
    }
    
    .unsubscribe-text {
      font-size: 12px;
      opacity: 0.6;
      margin-bottom: 8px;
    }
    
    .unsubscribe-link {
      color: #ffffff;
      opacity: 0.7;
      text-decoration: underline;
      font-size: 12px;
    }
    
    /* Mobile Responsive */
    @media (max-width: 600px) {
      .content {
        padding: 30px 20px;
      }
      
      .header {
        padding: 30px 20px;
      }
      
      .welcome-section,
      .order-details,
      .support-section,
      .closing-section {
        padding: 20px;
      }
      
      .warning-section {
        padding: 15px;
      }
      
      .footer {
        padding: 30px 20px;
      }
      
      .footer-link {
        display: block;
        margin: 8px 0;
      }
      
      .process-steps {
        display: block;
      }
      
      .process-step {
        display: block;
        margin-bottom: 20px;
      }
      
      .step-number,
      .step-content {
        display: block;
        padding: 0;
      }
      
      .step-content {
        padding-top: 10px;
        border-bottom: 1px solid #e2e8f0;
        padding-bottom: 20px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <div class="logo">Z</div>
      <h1>zonderrecept.net</h1>
      <p>Bestelling Bevestiging</p>
    </div>
    
    <!-- Content -->
    <div class="content">
      <!-- Welcome Section -->
      <div class="welcome-section">
        <div class="greeting">Geachte ${name},</div>
        <div class="welcome-text">
          Hartelijk dank voor uw bestelling bij zonderrecept.net. Uw bestelling is succesvol ontvangen en wordt momenteel verwerkt. 
          Wij zorgen ervoor dat uw medicijnen snel en discreet bij u worden bezorgd.
        </div>
      </div>
      
      <!-- Order Details -->
      <div class="order-details">
        <div class="order-title">Uw Bestelling</div>
        <div class="order-number">Bestelnummer: #${orderId}</div>
        <div class="order-date">
          Besteldatum: ${new Date().toLocaleDateString("nl-NL", {
						weekday: "long",
						year: "numeric",
						month: "long",
						day: "numeric",
					})}
        </div>
        <div class="status-badge">In behandeling</div>
      </div>
      
      <!-- Process Steps -->
      <div class="process-section">
        <div class="process-title">Vervolgstappen</div>
        
        <div class="process-steps">
          <div class="process-step">
            <div class="step-number">
              <div class="step-circle">1</div>
            </div>
            <div class="step-content">
              <div class="step-title">Betaling verwerken</div>
              <div class="step-description">
                Zodra uw betaling is ontvangen, gaan we direct aan de slag met uw bestelling
              </div>
            </div>
          </div>
          
          <div class="process-step">
            <div class="step-number">
              <div class="step-circle">2</div>
            </div>
            <div class="step-content">
              <div class="step-title">Discrete verpakking</div>
              <div class="step-description">
                Uw medicijnen worden professioneel en volledig discreet verpakt
              </div>
            </div>
          </div>
          
          <div class="process-step">
            <div class="step-number">
              <div class="step-circle">3</div>
            </div>
            <div class="step-content">
              <div class="step-title">Snelle verzending</div>
              <div class="step-description">
                Binnen 1-2 werkdagen is uw pakket onderweg naar uw adres
              </div>
            </div>
          </div>
          
          <div class="process-step">
            <div class="step-number">
              <div class="step-circle">4</div>
            </div>
            <div class="step-content">
              <div class="step-title">Track en trace</div>
              <div class="step-description">
                U ontvangt een trackingcode om uw pakket realtime te volgen
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Warning Section -->
      <div class="warning-section">
        <div class="warning-title">Belangrijk</div>
        <div class="warning-text">
          Controleer regelmatig uw spam/ongewenste e-mail map voor updates over uw bestelling. 
          Voeg info@zonderrecept.net toe aan uw contacten om ervoor te zorgen 
          dat u al onze berichten ontvangt.
        </div>
      </div>
      
      <!-- Support Section -->
      <div class="support-section">
        <div class="support-title">Klantenservice</div>
        <div class="support-text">
          Heeft u vragen over uw bestelling?
        </div>
        <a href="mailto:info@zonderrecept.net" class="support-email">
          info@zonderrecept.net
        </a>
        <a href="${support_url}" class="support-button">
          Contact opnemen
        </a>
      </div>
      
      <!-- Closing -->
      <div class="closing-section">
        <div class="closing-text">
          Hartelijk dank voor het kiezen van zonderrecept.net. Uw gezondheid en tevredenheid staan bij ons voorop. 
          We doen er alles aan om uw bestelling zo snel en veilig mogelijk bij u te bezorgen.
        </div>
        <div class="signature">Het Zonderrecept Team</div>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <div class="footer-brand"></div>
      <div class="footer-tagline">
        Betrouwbare medicijnen - Discrete levering - Professionele service
      </div>
      
      <div class="footer-links">
        <a href="https://zonderrecept.net" class="footer-link">Website</a>
        <a href="https://zonderrecept.net/contact" class="footer-link">Klantenservice</a>
        <a href="https://zonderrecept.net/privacy" class="footer-link">Privacy</a>
        <a href="https://zonderrecept.net/terms" class="footer-link">Voorwaarden</a>
      </div>
      
      <div class="footer-contact">
        info@zonderrecept.net
      </div>
      
      <div class="footer-copyright">
        © 2025 zonderrecept.net. Alle rechten voorbehouden.
      </div>
      
      <div class="footer-unsubscribe">
        <p class="unsubscribe-text">
          U ontvangt deze e-mail omdat u een bestelling heeft geplaatst bij zonderrecept.net
        </p>
        <a href="https://zonderrecept.net/unsubscribe?email=${name}" class="unsubscribe-link">
          Uitschrijven van marketing e-mails
        </a>
      </div>
    </div>
  </div>
</body>
</html>`;
};
