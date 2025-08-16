export const bankPaymentDetailsTemplate = async ({
	customerName,
	orderId,
	totalAmount,
}) => {
	return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Betaalinstructies - Bestelling ${orderId}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; line-height: 1.6; color: #333333; background-color: #f4f4f4;">
  
  <!-- Main Container -->
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f4f4;">
    <tr>
      <td style="padding: 20px 0;">
        
        <!-- Email Container -->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #1e40af; padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center;">
                    <div style="width: 60px; height: 60px; background-color: #ffffff; border-radius: 8px; display: inline-block; line-height: 60px; font-size: 24px; font-weight: bold; color: #1e40af; margin-bottom: 20px;">ZR</div>
                    <h1 style="margin: 0; font-size: 28px; font-weight: bold; color: #ffffff;">zonderrecept</h1>
                    <p style="margin: 10px 0 0 0; font-size: 16px; color: #bfdbfe;">Betaalinstructies</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              
              <!-- Payment Required Message -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border: 2px solid #f59e0b; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 25px; text-align: center;">
                    <div style="width: 50px; height: 50px; background-color: #f59e0b; border-radius: 50%; display: inline-block; line-height: 50px; font-size: 24px; color: #ffffff; margin-bottom: 15px;">€</div>
                    <h2 style="margin: 0 0 10px 0; font-size: 22px; font-weight: bold; color: #92400e;">Betaling Vereist</h2>
                    <p style="margin: 0; font-size: 16px; color: #92400e;">Voltooi uw betaling om uw bestelling te verwerken.</p>
                  </td>
                </tr>
              </table>
              
              <!-- Greeting -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td>
                    <h3 style="margin: 0 0 10px 0; font-size: 20px; font-weight: bold; color: #1f2937;">Geachte ${customerName || "klant"},</h3>
                    <p style="margin: 0 0 30px 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
                      Om uw bestelling te verwerken, hebben wij uw betaling nodig. Hieronder vindt u de betaalinstructies.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- Order Summary -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 25px;">
                    <h4 style="margin: 0 0 15px 0; font-size: 18px; font-weight: bold; color: #1f2937;">Bestelling Overzicht</h4>
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                      <tr>
                        <td style="padding: 8px 0; font-size: 14px; color: #6b7280; width: 40%;">Bestelnummer:</td>
                        <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #1f2937;">#${orderId}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Besteldatum:</td>
                        <td style="padding: 8px 0; font-size: 14px; color: #1f2937;">${new Date().toLocaleDateString("nl-NL")}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Te betalen bedrag:</td>
                        <td style="padding: 8px 0; font-size: 18px; font-weight: bold; color: #1e40af;">€${Number.parseFloat(totalAmount).toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Bank Details -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #1f2937; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 30px;">
                    <h4 style="margin: 0 0 20px 0; font-size: 18px; font-weight: bold; color: #ffffff; text-align: center;">Bankgegevens</h4>
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                      <tr>
                        <td style="padding: 10px 0; font-size: 14px; color: #d1d5db; width: 35%;">Rekeninghouder:</td>
                        <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #ffffff; font-family: 'Courier New', monospace;">Kovac Afbouw</td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 0; font-size: 14px; color: #d1d5db;">IBAN:</td>
                        <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #ffffff; font-family: 'Courier New', monospace;">NL23 REVO 0325 3873 54</td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 0; font-size: 14px; color: #d1d5db;">Betalingskenmerk:</td>
                        <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #fbbf24; font-family: 'Courier New', monospace;">${orderId}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Payment Instructions -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 25px;">
                    <h4 style="margin: 0 0 15px 0; font-size: 16px; font-weight: bold; color: #1e40af;">Betaalinstructies</h4>
                    <ol style="margin: 0; padding-left: 20px; color: #1f2937;">
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.5;">Log in op uw internetbankieren</li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.5;">Maak een nieuwe betaling aan naar bovenstaande bankrekening</li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.5;">Vul het exacte bedrag in: <strong>€${Number.parseFloat(totalAmount).toFixed(2)}</strong></li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.5;">Gebruik als betalingskenmerk: <strong>${orderId}</strong></li>
                      <li style="margin-bottom: 0; font-size: 14px; line-height: 1.5;">Verstuur de betaling</li>
                    </ol>
                  </td>
                </tr>
              </table>
              
              <!-- Important Notice -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 20px;">
                    <h4 style="margin: 0 0 10px 0; font-size: 16px; font-weight: bold; color: #dc2626;">Belangrijk</h4>
                    <ul style="margin: 0; padding-left: 20px; color: #7f1d1d;">
                      <li style="margin-bottom: 8px; font-size: 14px; line-height: 1.5;">Gebruik altijd het juiste betalingskenmerk: <strong>${orderId}</strong></li>
                      <li style="margin-bottom: 8px; font-size: 14px; line-height: 1.5;">Betaal het exacte bedrag van €${Number.parseFloat(totalAmount).toFixed(2)}</li>
                      <li style="margin-bottom: 8px; font-size: 14px; line-height: 1.5;">Uw bestelling wordt pas verwerkt na ontvangst van de betaling</li>
                      <li style="margin-bottom: 0; font-size: 14px; line-height: 1.5;">Betalingen worden binnen 1-2 werkdagen verwerkt</li>
                    </ul>
                  </td>
                </tr>
              </table>
              
              <!-- Support Section -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 20px; text-align: center;">
                    <p style="margin: 0 0 10px 0; font-size: 16px; font-weight: bold; color: #92400e;">Hulp bij betalen?</p>
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #92400e;">Heeft u vragen over de betaling of problemen met overmaken?</p>
                    <a href="mailto:info@zonderrecept.net" style="color: #92400e; font-weight: bold; text-decoration: none;">info@zonderrecept.net</a>
                  </td>
                </tr>
              </table>
              
              <!-- Closing -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td>
                    <p style="margin: 0 0 15px 0; font-size: 16px; color: #4b5563; line-height: 1.6;">
                      Na ontvangst van uw betaling verwerken wij uw bestelling zo spoedig mogelijk. U ontvangt een bevestiging zodra uw betaling is ontvangen.
                    </p>
                    <p style="margin: 0; font-size: 16px; font-weight: bold; color: #1f2937;">
                      Met vriendelijke groet,<br>
                      Het zonderrecept Team
                    </p>
                  </td>
                </tr>
              </table>
              
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #1f2937; padding: 40px 30px; text-align: center; border-radius: 0 0 8px 8px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="text-align: center;">
                    <h3 style="margin: 0 0 10px 0; font-size: 20px; font-weight: bold; color: #ffffff;">zonderrecept</h3>
                    <p style="margin: 0 0 20px 0; font-size: 14px; color: #d1d5db;">Betrouwbare medicijnen, discrete levering</p>
                    
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto 20px auto;">
                      <tr>
                        <td style="padding: 0 10px;">
                          <a href="https://zonderrecept.net" style="color: #d1d5db; text-decoration: none; font-size: 14px;">Website</a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="https://zonderrecept.net/contact" style="color: #d1d5db; text-decoration: none; font-size: 14px;">Contact</a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="https://zonderrecept.net/privacy" style="color: #d1d5db; text-decoration: none; font-size: 14px;">Privacy</a>
                        </td>
                      </tr>
                    </table>
                    
                    <p style="margin: 0 0 15px 0; font-size: 14px; color: #9ca3af;">
                      info@zonderrecept.net | zonderrecept.net
                    </p>
                    <p style="margin: 0 0 20px 0; font-size: 12px; color: #6b7280;">
                      © ${new Date().getFullYear()} zonderrecept. Alle rechten voorbehouden.
                    </p>
                    
                    <!-- Unsubscribe -->
                    <div style="border-top: 1px solid #374151; padding-top: 20px;">
                      <p style="margin: 0 0 5px 0; font-size: 12px; color: #6b7280;">
                        Deze e-mail bevat belangrijke betaalinformatie voor uw bestelling.
                      </p>
                      <p style="margin: 0; font-size: 12px;">
                        <a href="https://zonderrecept.net/unsubscribe?order=${orderId}" style="color: #9ca3af; text-decoration: underline;">
                          Uitschrijven van order e-mails
                        </a>
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
        </table>
        
      </td>
    </tr>
  </table>
  
</body>
</html>`;
};
