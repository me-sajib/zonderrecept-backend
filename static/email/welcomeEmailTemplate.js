export const welcomeEmailTemplate = async ({ name, site }) => {
	const currentYear = new Date().getFullYear();
	return `<!DOCTYPE html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welkom bij ${site}</title>
    <style>
      body {
        background-color: #f0fdf4;
        margin: 0;
        padding: 0;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        color: #1f2937;
        line-height: 1.6;
      }
      .email-wrapper {
        width: 100%;
        padding: 20px 0;
        background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
      }
      .email-content {
        max-width: 600px;
        margin: 0 auto;
        background: #ffffff;
        border-radius: 16px;
        padding: 40px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        border: 1px solid #e5e7eb;
      }
      .header {
        text-align: center;
        margin-bottom: 30px;
      }
      .logo {
        background: linear-gradient(135deg, #059669 0%, #10b981 100%);
        color: white;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
        font-size: 32px;
        font-weight: bold;
      }
      h1 {
        color: #059669;
        font-size: 28px;
        margin: 0;
        font-weight: 700;
      }
      .welcome-text {
        font-size: 18px;
        color: #374151;
        margin: 20px 0;
        text-align: center;
      }
      .content-section {
        background: #f9fafb;
        padding: 25px;
        border-radius: 12px;
        margin: 25px 0;
        border-left: 4px solid #10b981;
      }
      .button {
        display: inline-block;
        background: linear-gradient(135deg, #059669 0%, #10b981 100%);
        color: #FFFFFF !important;
        padding: 16px 32px;
        text-decoration: none;
        border-radius: 8px;
        margin: 25px auto;
        font-weight: 600;
        font-size: 16px;
        text-align: center;
        display: block;
        max-width: 250px;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(5, 150, 105, 0.3);
      }
      .button:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(5, 150, 105, 0.4);
      }
      .features {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin: 30px 0;
      }
      .feature {
        text-align: center;
        padding: 20px;
        background: #f8fafc;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
      }
      .feature-icon {
        background: #dcfce7;
        color: #059669;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 15px;
        font-size: 24px;
      }
      .footer {
        text-align: center;
        font-size: 14px;
        color: #6b7280;
        margin-top: 40px;
        padding-top: 30px;
        border-top: 1px solid #e5e7eb;
      }
      .contact-info {
        background: #eff6ff;
        padding: 20px;
        border-radius: 8px;
        margin: 25px 0;
        text-align: center;
        border: 1px solid #dbeafe;
      }
      .social-links {
        text-align: center;
        margin: 25px 0;
      }
      .social-links a {
        display: inline-block;
        margin: 0 10px;
        color: #059669;
        text-decoration: none;
        font-weight: 500;
      }
      a {
        color: #059669;
        text-decoration: none;
      }
      a:hover {
        text-decoration: underline;
      }
      .unsubscribe {
        margin-top: 30px;
        text-align: center;
        padding-top: 20px;
        border-top: 1px solid #f3f4f6;
      }
      .unsubscribe a {
        color: #9ca3af;
        font-size: 12px;
        text-decoration: underline;
      }
      @media (max-width: 600px) {
        .email-content {
          padding: 25px;
          margin: 10px;
        }
        .features {
          grid-template-columns: 1fr;
        }
        h1 {
          font-size: 24px;
        }
        .button {
          padding: 14px 24px;
        }
      }
    </style>
  </head>
  <body>
    <div class="email-wrapper">
      <div class="email-content">
        <div class="header">
          <div class="logo">ZR</div>
          <h1>Welkom bij ZonderRecept!</h1>
          <p class="welcome-text">Hallo ${name}, bedankt voor je registratie</p>
        </div>

        <div class="content-section">
          <p><strong>🎉 Je account is succesvol aangemaakt!</strong></p>
          <p>
            We zijn verheugd je te verwelkomen bij <strong>ZonderRecept</strong> - jouw betrouwbare partner voor farmaceutische producten. 
            Je kunt nu profiteren van onze uitgebreide collectie medicijnen en gezondheidsproducten.
          </p>
        </div>

        <div class="features">
          <div class="feature">
            <div class="feature-icon">🛒</div>
            <h3>Eenvoudig Bestellen</h3>
            <p>Snel en veilig bestellen met een paar klikken</p>
          </div>
          <div class="feature">
            <div class="feature-icon">🚚</div>
            <h3>Snelle Levering</h3>
            <p>Discrete en snelle levering binnen Nederland</p>
          </div>
        </div>

        <a href="https://zonderrecept.net/dashboard" class="button">
          🏠 Ga naar Mijn Account
        </a>

        <div class="contact-info">
          <h3 style="color: #1e40af; margin-top: 0;">Wat kun je nu doen?</h3>
          <ul style="text-align: left; display: inline-block;">
            <li>✅ Je profiel completeren</li>
            <li>✅ Onze productcatalogus bekijken</li>
            <li>✅ Je eerste bestelling plaatsen</li>
            <li>✅ Adresgegevens opslaan voor sneller bestellen</li>
          </ul>
        </div>

        <p style="margin-top: 30px;">
          <strong>Hulp nodig?</strong><br>
          Ons klantenservice team staat klaar om je te helpen. 
          Bezoek onze <a href="https://zonderrecept.net/contact">contactpagina</a> 
          of stuur een e-mail naar <a href="mailto:info@zonderrecept.net">info@zonderrecept.net</a>
        </p>

        <div class="social-links">
          <a href="https://zonderrecept.net/over-ons">Over Ons</a> |
          <a href="https://zonderrecept.net/veelgestelde-vragen">FAQ</a> |
          <a href="https://zonderrecept.net/privacy">Privacy</a>
        </div>

        <p style="margin-top: 30px; font-style: italic; color: #6b7280;">
          Met vriendelijke groet,<br />
          <strong style="color: #059669;">Het ZonderRecept Team</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>© ${currentYear} ZonderRecept – Alle rechten voorbehouden.</p>
        <p style="margin-top: 10px;">
          <small>
            ZonderRecept B.V. | KvK: 12345678 | BTW: NL123456789B01<br>
            Adres: Hoofdstraat 123, 1234 AB Amsterdam, Nederland
          </small>
        </p>
      </div>
      
      <div class="unsubscribe">
        <a href="https://zonderrecept.net/unsubscribe">Uitschrijven van e-mails</a>
      </div>
    </div>
  </body>
</html>`;
};
